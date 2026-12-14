import { readSave, writeSave } from "./codec.mjs";
import { makeGuide, showAtlas } from "./atlas.mjs";
import { canEdit, categories, completionBreakdown, inspect, overview, prepareEdit } from "./model.mjs";

const byId = id => document.getElementById(id);
const fileInput = byId("file");
const feedback = byId("feedback");
const drop = byId("drop");
const dialog = byId("preview");
const keep = byId("keep-rewards");
const selected = new Map();
const history = [];
const defaultStatuses = { owned: "已收集", missing: "未收集", unknown: "待确认", pending: "已加入改动" };
const menuGroupStarts = new Map([
  ["overview", ""],
  ["sea", "DLC"],
  ["abilities", "技能与装备"],
  ["mask-shard", "收集与强化"],
  ["mementos", "收藏与记录"],
]);

let source;
let rows = [];
let guide = new Map();
let category = "overview";
let importRevision = 0;

function message(text, isError = false) {
  feedback.textContent = text;
  feedback.dataset.error = String(isError);
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function visibleCategories() {
  return categories.filter(([id]) => !["sea", "reelbugs", "voyage"].includes(id)
    || source?.json.playerData.version === "1.1.33339");
}

function inCategory(row, id) {
  return id === "sea" ? row.operation?.seaPoint : row.category === id;
}

function categoryCount(id) {
  const counts = ({ maps: "area-map", crests: "crest" })[id];
  const items = rows.filter(row => inCategory(row, id) && (!counts || row.operation?.type === counts));
  return [items.filter(row => row.state === "owned").length, items.length];
}

function navigation() {
  const container = byId("categories");
  const { scrollLeft, scrollTop } = container;
  const focusedCategory = document.activeElement?.dataset.category;
  const fragment = document.createDocumentFragment();
  let group;
  let focusedButton;
  for (const [id, label] of visibleCategories()) {
    if (menuGroupStarts.has(id)) {
      group = element("div", "", "nav-group");
      const heading = menuGroupStarts.get(id);
      if (heading) group.append(element("p", heading, "nav-group-title"));
      fragment.append(group);
    }
    const button = element("button");
    button.type = "button";
    button.dataset.category = id;
    button.disabled = !source;
    button.append(element("span", label));
    if (source && category === id) button.setAttribute("aria-current", "page");
    if (source && id !== "overview" && id !== "inventory") {
      const [done, total] = categoryCount(id);
      button.append(element("small", done + "/" + total));
    }
    button.addEventListener("click", () => selectCategory(id));
    if (id === focusedCategory) focusedButton = button;
    group.append(button);
  }
  container.replaceChildren(fragment);
  container.scrollLeft = scrollLeft;
  container.scrollTop = scrollTop;
  focusedButton?.focus({ preventScroll: true });
}

function selectCategory(id) {
  category = id;
  byId("search").value = "";
  byId("missing").checked = false;
  render();
  window.scrollTo(0, 0);
}

function scoreDetails() {
  const panel = byId("score");
  const current = source.score;
  panel.hidden = !current;
  if (!current) return;
  const after = selected.size ? completionBreakdown(prepareEdit(source.json, selected, keep.checked).save) : current;
  const summary = ["实算 " + current.score + "% / " + current.max + "%"];
  if (current.sea !== null) summary.push("本体 " + current.base + "/100", "悲恸之海 " + current.sea + "/7");
  if (selected.size) summary.push("预计 " + after.score + "%");
  byId("score-total").textContent = summary.join("　");
  const body = byId("score-body");
  body.replaceChildren();
  if (current.score !== source.json.playerData.completionPercentage) {
    body.append(element("p", "存档记录与实算值不同。编辑器不改写完成度数字，最终以游戏重新计算为准。", "score-warning"));
  }
  body.append(element("p", "每项计 1%。展开分类查看当前缺项。预计值只计入将写入的改动，保留领取的奖励暂不计入。"));
  current.groups.forEach((group, i) => {
    const next = after.groups[i];
    const detail = element("details");
    const head = element("summary");
    const bar = element("progress", "", "collection-progress");
    bar.max = group.total;
    bar.value = group.earned;
    bar.setAttribute("aria-label", group.label + "完成度");
    const gain = next.earned - group.earned;
    head.append(element("span", group.label), bar, element("strong", group.earned + "/" + group.total
      + (gain ? "　预计 " + next.earned : "")));
    detail.append(head);
    if (group.hint) detail.append(element("p", group.hint));
    detail.append(element("p", group.missing.length ? "还缺 " + group.missing.join("、") : "全部达成"));
    if (gain) detail.append(element("p", next.missing.length ? "修改后还缺 " + next.missing.join("、") : "修改后全部达成"));
    detail.open = group.missing.length > 0 && group.missing.length <= 3;
    body.append(detail);
  });
}

function stats() {
  scoreDetails();
  const data = overview(source.json, rows);
  const values = [
    ["游戏内完成度", data.completion],
    ["游玩时间", data.time],
    ["章节", "第 " + data.chapter + " 幕"],
    ["最高生命", data.masks ? data.masks + " 格" : "未知"],
  ];
  byId("stats").replaceChildren(...values.map(([label, amount], index) => {
    const card = element("div", "", "stat");
    const heading = element("div", "", "stat-label");
    const mark = element("span", "", "stat-icon");
    mark.dataset.icon = ["progress", "time", "chapter", "health"][index];
    mark.setAttribute("aria-hidden", "true");
    heading.append(mark, element("span", label));
    card.append(heading, element("strong", amount));
    return card;
  }));
  byId("file-summary").textContent = source.name;
  byId("save-version").textContent = data.version;
  byId("save-mode").textContent = data.mode;
}

function editable(row) {
  return canEdit(source.json) && Boolean(row.operation)
    && (row.state === "missing" || row.operation.type === "silkshot");
}

function rowNode(row, preview = false) {
  const tr = byId("row").content.firstElementChild.cloneNode(true);
  tr.querySelector("strong").textContent = row.title;
  tr.querySelector("p").textContent = row.detail;
  const status = tr.querySelector(".status");
  const pending = selected.has(row.id);
  status.dataset.state = pending ? "pending" : row.state;
  status.textContent = pending ? defaultStatuses.pending : row.statusText ?? defaultStatuses[row.state];
  const button = tr.querySelector("button");
  if (preview) {
    tr.querySelector(".action-cell").remove();
  } else if (editable(row) && row.operation.type === "silkshot") {
    const dropdown = element("select", "", "tool-variant");
    dropdown.setAttribute("aria-label", "丝弹修复版本");
    dropdown.dataset.item = row.id;
    const placeholder = element("option", "选择修复版本");
    placeholder.value = "";
    dropdown.append(placeholder);
    for (const { key, label, location } of row.operation.options) {
      const option = element("option", label + " · " + location);
      option.value = key;
      dropdown.append(option);
    }
    dropdown.value = selected.get(row.id) ?? "";
    dropdown.addEventListener("change", () => queue([row.id], dropdown.value));
    tr.querySelector(".item-copy").append(dropdown);
    if (pending) {
      button.textContent = "移除";
      button.setAttribute("aria-label", "移除 丝弹");
      button.addEventListener("click", () => queue([row.id], false));
    } else {
      button.remove();
    }
  } else if (editable(row)) {
    button.dataset.item = row.id;
    const action = { station: "开通", lift: "解锁", reelbug: "放入背包" }[row.operation.type];
    button.textContent = pending ? "移除" : action ?? "补齐";
    button.setAttribute("aria-label", button.textContent + " " + row.title);
    button.addEventListener("click", () => queue([row.id], !pending));
  } else {
    button.remove();
  }
  const entry = guide.get(row.id);
  if (entry && !preview) {
    const link = element("button", entry.fish ? "查看钓点" : "地图定位", "atlas-link");
    link.type = "button";
    link.setAttribute("aria-label", link.textContent + " " + row.title);
    link.onclick = () => showAtlas(guide, visibleCategories(), row.category, row.id);
    const cell = tr.querySelector(".item-copy");
    if (entry.fish) cell.append(element("p", entry.summary, "fish-note"));
    cell.append(link);
  }
  return tr;
}

function overviewItems() {
  return visibleCategories().slice(1).map(([id, label]) => {
    const [done, total] = categoryCount(id);
    const tr = byId("row").content.firstElementChild.cloneNode(true);
    tr.querySelector("strong").textContent = label;
    const pending = rows.filter(row => inCategory(row, id) && selected.has(row.id)).length;
    tr.querySelector("p").textContent = pending ? pending + " 项待导出" : "";
    const status = tr.querySelector(".status");
    if (id !== "inventory") {
      const progress = element("progress", "", "collection-progress");
      progress.value = done;
      progress.max = total || 1;
      progress.setAttribute("aria-label", label + "收集进度");
      const summary = element("div", "", "progress-cell");
      summary.append(progress, element("span", done + " / " + total));
      status.replaceWith(summary);
    }
    const button = tr.querySelector("button");
    button.textContent = "查看";
    button.setAttribute("aria-label", "查看 " + label);
    button.addEventListener("click", () => selectCategory(id));
    return tr;
  });
}

function updateList() {
  if (!source) return;
  const search = byId("search").value.trim().toLowerCase();
  const onlyMissing = byId("missing").checked;
  const batch = byId("batch");
  const areaButton = byId("area-maps");
  const items = byId("items");
  const focusedItem = document.activeElement?.dataset.item;
  const allCategory = rows.filter(row => inCategory(row, category) && row.operation?.type !== "equip-crest");
  const atlas = byId("show-atlas");
  atlas.hidden = category !== "overview" && !allCategory.some(row => guide.has(row.id));
  atlas.textContent = category === "reelbugs" ? "钓点地图" : "收集地图";
  atlas.onclick = () => showAtlas(guide, visibleCategories(), category, null, search, onlyMissing);
  byId("category-title").textContent = categories.find(([id]) => id === category)[1];
  byId("category-note").textContent = sectionDetails(category);
  document.querySelector(".filters").hidden = category === "overview";
  byId("item-heading").textContent = category === "overview" ? "分类" : "项目";
  byId("state-heading").textContent = category === "overview" ? "收集进度" : "状态";
  updateCrestSetting();
  const available = allCategory.filter(row => editable(row)
    && row.operation.type !== "silkshot" && !selected.has(row.id));
  const missingMaps = available.filter(row => row.operation.type === "area-map");
  areaButton.hidden = category !== "maps" || !canEdit(source.json);
  areaButton.disabled = missingMaps.length === 0;
  areaButton.onclick = () => queue(missingMaps.map(row => row.id), true);
  batch.hidden = ["overview", "inventory", "voyage"].includes(category) || !canEdit(source.json);
  batch.disabled = !available.length;
  batch.textContent = ({
    sea: "补齐 DLC 完成度项目",
    reelbugs: "一键补齐水生虫",
    mementos: "一键收集忆痕",
    journal: "一键补全图鉴",
    maps: "一键补全地图",
    bellways: "一键开通钟道站",
    ventrica: "一键开通管道站",
    lifts: "一键解锁可用电梯",
  })[category] ?? "补齐本类";
  batch.onclick = () => queue(available.map(row => row.id), true);
  if (category === "overview") {
    items.replaceChildren(...overviewItems());
    return;
  }
  const filtered = allCategory.filter(row => (!onlyMissing || row.state !== "owned")
    && (!search || (guide.get(row.id)?.search ?? (row.title + " " + row.detail).toLowerCase()).includes(search)));
  items.replaceChildren(...filtered.map(row => rowNode(row)));
  if (!filtered.length) {
    const cell = element("td", "没有符合筛选条件的记录。", "empty");
    cell.colSpan = 3;
    items.insertRow().append(cell);
  }
  if (focusedItem) {
    const target = Array.from(items.querySelectorAll("[data-item]")).find(control => control.dataset.item === focusedItem);
    target?.focus({ preventScroll: true });
  }
}

function updateCrestSetting() {
  const setting = byId("crest-setting");
  setting.hidden = category !== "crests";
  if (setting.hidden) return;
  const row = rows.find(item => item.id === "crest:equipped");
  const { current, options } = row.operation;
  const choice = byId("crest-choice");
  const currentLabel = options.find(option => option.key === current)?.label;
  const pending = options.find(option => option.key === selected.get(row.id));
  byId("crest-current").textContent = currentLabel
    ? "当前装备 " + currentLabel + (pending ? " · 待装备 " + pending.label : "")
    : row.detail;
  choice.disabled = !canEdit(source.json) || !options.length;
  choice.replaceChildren(...options.map(({ key, label, unlocked }) => {
    const option = element("option", label + (key === current ? "（当前）" : unlocked ? "" : "（解锁并装备）"));
    option.value = key;
    return option;
  }));
  if (!options.length) choice.append(element("option", "保留剧情装备"));
  else choice.value = pending?.key ?? current;
  choice.onchange = () => queue([row.id], choice.value === current ? false : choice.value);
}

function sectionDetails(id) {
  if (id === "overview") return "选择一个分类查看收集记录。";
  if (id === "inventory") return "查看背包持有量和已经接受的任务。";
  const [done, total] = categoryCount(id);
  const count = done + " / " + total + " 已记录";
  if (id === "sea") return done + " / 7 项 · 五件工具和远航者两个阶段，完成度由游戏读档后计算";
  if (id === "reelbugs") {
    const delivered = rows.filter(row => row.operation?.handedIn).length;
    return "已交付 " + delivered + " 种 · 背包待交 " + (done - delivered) + " 种 · 缺 " + (total - done)
      + " 种。补齐后请到庄园交付，每种只补 1 只。";
  }
  if (id === "voyage") {
    const locations = source.json.playerData.DiscoveredLocations?.savedData ?? [];
    return "已发现 " + locations.filter(item => item.Data?.HasAppeared).length + " 个海上地点 · 航海、战斗和任务阶段仅供查看";
  }
  if (id === "crests") return done + " / " + total + " 种纹章已解锁";
  if (id === "maps") return done + " / " + total + " 张区域地图 · 一键补全同时开启全房间显示";
  if (id === "bellways") {
    return done + " / " + total + " 站已开通"
      + (source.json.playerData.UnlockedFastTravel ? "" : " · 先在游戏中解救钟道兽并开通快速旅行");
  }
  if (id === "ventrica") return done + " / " + total + " 站已开通 · 圣脉枢管 · 进入圣堡或圣堡工场后可编辑";
  if (id === "lifts") return "提前解锁已经到达的电梯，保留其停靠楼层。";
  if (id === "tools") return count + " · 丝弹需单独选择修复版本";
  if (id === "memory-locket") {
    const { lockets, locketTotal } = overview(source.json, rows);
    const used = Math.max(0, locketTotal - lockets);
    return count + " · 背包 " + lockets + " · 已用约 " + used + "（按已识别来源推算）";
  }
  if (id === "mementos") return count + " · 陈列在钟居 · 古老之心依剧情分支确定";
  if (id === "journal") return count + " · 包含该模式的可选条目和猎人笔记";
  if (id === "flea") return count + " · 商队奖励可在导出时选择保留";
  return count;
}

function queue(ids, value) {
  const next = value || undefined;
  const changed = ids.map(id => [id, selected.get(id)]).filter(([, previous]) => previous !== next);
  if (!changed.length) return;
  history.push(changed);
  for (const [id] of changed) {
    if (next === undefined) selected.delete(id);
    else selected.set(id, next);
  }
  render();
}

function undo() {
  const action = history.pop();
  if (!action) return;
  for (const [id, before] of action) {
    if (before === undefined) selected.delete(id);
    else selected.set(id, before);
  }
  render();
}

function render() {
  navigation();
  byId("welcome").hidden = Boolean(source);
  byId("workspace").hidden = !source;
  byId("choose").hidden = !source;
  byId("backup").hidden = !source;
  byId("save-version").hidden = !source;
  byId("save-mode").hidden = !source;
  byId("changes").hidden = !selected.size && !history.length;
  byId("undo").disabled = !history.length;
  byId("review").disabled = !selected.size;
  byId("change-summary").textContent = selected.size ? selected.size + " 项已选改动" : "暂无待导出的改动";
  if (!source) return;
  stats();
  updateList();
}

async function importFile(file) {
  if (!file) return;
  if (selected.size && !window.confirm("打开另一个存档会清空尚未导出的改动。继续打开？")) {
    fileInput.value = "";
    return;
  }
  const revision = ++importRevision;
  message("正在读取 " + file.name + "…");
  try {
    if (file.size > 16 * 1024 * 1024) throw new Error("存档超过 16 MB。");
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (revision !== importRevision) return;
    const json = readSave(bytes);
    const inspected = inspect(json);
    guide = makeGuide(inspected, json.playerData);
    source = { name: file.name, bytes, json, score: completionBreakdown(json) };
    byId("score").open = false;
    rows = inspected;
    selected.clear();
    history.length = 0;
    keep.checked = true;
    selectCategory("overview");
    message(canEdit(json) ? "" : "这一版本以查看模式打开。可编辑版本为 1.0.30000 和 1.1.33339。");
  } catch (error) {
    if (revision === importRevision) message("读取失败。 " + (error instanceof SyntaxError
      ? "解密后的内容不是合法 JSON。" : error.message), true);
  } finally {
    if (revision === importRevision) fileInput.value = "";
  }
}

function downloadBytes(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function editedName() {
  const slot = /^user[1-4](?=[_.])/i.exec(source.name);
  return (slot?.[0] ?? source.name.replace(/\.dat(?:\..*)?$/i, "")) + ".edited.dat";
}

function updatePreview() {
  const { changes, deferred, save } = prepareEdit(source.json, selected, keep.checked);
  byId("export-label").textContent = editedName() + " · " + changes.length + " 项将写入"
    + " · 完成度 " + source.score.score + "% → 预计 " + completionBreakdown(save).score + "%"
    + (deferred.length ? " · " + deferred.length + " 项留待游戏内处理或补足条件" : "");
  const all = [...changes.map(item => ({ ...item, state: "pending", statusText: "将写入" })),
    ...deferred.map(item => ({ ...item, state: "unknown", statusText: "暂未写入" }))];
  const list = byId("preview-list");
  list.replaceChildren(...all.map(row => rowNode(row, true)));
  byId("download").disabled = !changes.length;
}

function exportEdited() {
  try {
    const result = prepareEdit(source.json, selected, keep.checked);
    if (!result.changes.length) return;
    const bytes = writeSave(result.save);
    if (JSON.stringify(readSave(bytes)) !== JSON.stringify(result.save)) {
      throw new Error("写入后读回的存档内容有差异。");
    }
    downloadBytes(bytes, editedName());
    dialog.close();
    message("已生成 " + editedName() + "。用于游戏时，请先备份原档，再将副本改成原槽位文件名。");
  } catch (error) {
    dialog.close();
    message("导出失败。 " + error.message, true);
  }
}

fileInput.addEventListener("change", () => importFile(fileInput.files?.[0]));
byId("choose").addEventListener("click", () => fileInput.click());
drop.addEventListener("click", () => fileInput.click());
document.addEventListener("dragover", event => {
  if (!event.dataTransfer?.types.includes("Files")) return;
  event.preventDefault();
  drop.classList.add("dragging");
});
document.addEventListener("dragleave", event => {
  if (event.relatedTarget === null) drop.classList.remove("dragging");
});
document.addEventListener("drop", event => {
  event.preventDefault();
  drop.classList.remove("dragging");
  importFile(event.dataTransfer?.files?.[0]);
});
byId("backup").addEventListener("click", () => downloadBytes(source.bytes,
  source.name.replace(/\.dat$/i, "") + ".original.dat"));
byId("search").addEventListener("input", updateList);
byId("missing").addEventListener("change", updateList);
byId("undo").addEventListener("click", undo);
byId("review").addEventListener("click", () => {
  updatePreview();
  dialog.showModal();
});
keep.addEventListener("change", () => { updatePreview(); scoreDetails(); });
byId("download").addEventListener("click", exportEdited);
render();
