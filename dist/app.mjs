import { readSave, writeSave } from "./codec.mjs";
import { canEdit, categories, inspect, overview, prepareEdit } from "./model.mjs";

const byId = id => document.getElementById(id);
const fileInput = byId("file");
const feedback = byId("feedback");
const drop = byId("drop");
const dialog = byId("preview");
const keep = byId("keep-rewards");
const selected = new Set();
const history = [];
const defaultStatuses = { owned: "已收集", missing: "未收集", unknown: "待确认", pending: "已加入改动" };

let source;
let rows = [];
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

function categoryCount(id) {
  const items = rows.filter(row => row.category === id);
  return [items.filter(row => row.state === "owned").length, items.length];
}

function navigation() {
  const container = byId("categories");
  const fragment = document.createDocumentFragment();
  for (const [id, label] of categories) {
    const button = element("button");
    button.type = "button";
    button.disabled = !source;
    button.append(element("span", label));
    if (category === id) button.setAttribute("aria-current", "page");
    if (source && id !== "overview" && id !== "inventory") {
      const [done, total] = categoryCount(id);
      button.append(element("small", done + "/" + total));
    }
    button.addEventListener("click", () => selectCategory(id));
    fragment.append(button);
  }
  container.replaceChildren(fragment);
}

function selectCategory(id) {
  category = id;
  byId("search").value = "";
  byId("missing").checked = false;
  render();
}

function stats() {
  const data = overview(source.json, rows);
  const values = [
    ["游戏内完成度", data.completion],
    ["游玩时间", data.time],
    ["章节", "第 " + data.chapter + " 幕"],
    ["最高生命", data.masks ? data.masks + " 格" : "未知"],
  ];
  byId("stats").replaceChildren(...values.map(([label, amount]) => {
    const card = element("div", "", "stat");
    card.append(element("small", label), element("strong", amount));
    return card;
  }));
  byId("file-summary").textContent = [source.name, data.version, data.mode].join(" · ");
}

function editable(row) {
  return canEdit(source.json) && row.state === "missing" && Boolean(row.operation);
}

function rowNode(row) {
  const li = byId("row").content.firstElementChild.cloneNode(true);
  li.querySelector("strong").textContent = row.title;
  li.querySelector("p").textContent = row.detail;
  const status = li.querySelector(".status");
  const pending = selected.has(row.id);
  status.dataset.state = pending ? "pending" : row.state;
  status.textContent = pending ? defaultStatuses.pending : row.statusText ?? defaultStatuses[row.state];
  const button = li.querySelector("button");
  if (editable(row)) {
    button.textContent = pending ? "移除" : "补齐";
    button.setAttribute("aria-label", button.textContent + " " + row.title);
    button.addEventListener("click", () => queue([row.id], !pending));
  } else {
    button.remove();
  }
  return li;
}

function overviewItems() {
  return categories.slice(1).map(([id, label]) => {
    const [done, total] = categoryCount(id);
    const li = byId("row").content.firstElementChild.cloneNode(true);
    li.querySelector("strong").textContent = label;
    const pending = rows.filter(row => row.category === id && selected.has(row.id)).length;
    li.querySelector("p").textContent = pending ? pending + " 项待导出" : "";
    const status = li.querySelector(".status");
    if (id !== "inventory") {
      status.textContent = done + " / " + total;
      status.dataset.state = done === total ? "owned" : "missing";
    }
    const button = li.querySelector("button");
    button.textContent = "查看";
    button.setAttribute("aria-label", "查看 " + label);
    button.addEventListener("click", () => selectCategory(id));
    return li;
  });
}

function updateList() {
  if (!source) return;
  const search = byId("search").value.trim().toLowerCase();
  const onlyMissing = byId("missing").checked;
  const batch = byId("batch");
  const items = byId("items");
  const allCategory = rows.filter(row => row.category === category);
  byId("category-title").textContent = categories.find(([id]) => id === category)[1];
  byId("category-note").textContent = sectionDetails(category);
  document.querySelector(".filters").hidden = category === "overview";
  const available = allCategory.filter(row => editable(row) && !selected.has(row.id));
  batch.hidden = category === "overview" || category === "inventory" || !canEdit(source.json);
  batch.disabled = !available.length;
  batch.textContent = ["mementos", "journal"].includes(category)
    ? category === "mementos" ? "一键收集忆痕" : "一键补全图鉴"
    : "补齐本类";
  batch.onclick = () => queue(available.map(row => row.id), true);
  if (category === "overview") {
    items.replaceChildren(...overviewItems());
    return;
  }
  const filtered = allCategory.filter(row => (!onlyMissing || row.state !== "owned")
    && (!search || (row.title + " " + row.detail).toLowerCase().includes(search)));
  items.replaceChildren(...filtered.map(rowNode));
  if (!filtered.length) items.append(element("li", "没有符合筛选条件的记录。", "empty"));
}

function sectionDetails(id) {
  if (id === "overview") return "选择一个分类查看收集记录。";
  if (id === "inventory") return "查看背包持有量和已经接受的任务。";
  const [done, total] = categoryCount(id);
  const count = done + " / " + total + " 已记录";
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

function queue(ids, insert) {
  const changed = ids.filter(id => selected.has(id) !== insert);
  if (!changed.length) return;
  history.push({ ids: changed, insert });
  for (const id of changed) {
    if (insert) selected.add(id);
    else selected.delete(id);
  }
  render();
}

function undo() {
  const action = history.pop();
  if (!action) return;
  for (const id of action.ids) {
    if (action.insert) selected.delete(id);
    else selected.add(id);
  }
  render();
}

function render() {
  navigation();
  byId("welcome").hidden = Boolean(source);
  byId("workspace").hidden = !source;
  byId("choose").hidden = !source;
  byId("backup").hidden = !source;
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
    source = { name: file.name, bytes, json };
    rows = inspected;
    selected.clear();
    history.length = 0;
    keep.checked = true;
    selectCategory("overview");
    message(canEdit(json) ? "" : "这一版本以查看模式打开。当前已适配的编辑版本为 1.0.30000。");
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
  const { changes, deferred } = prepareEdit(source.json, selected, keep.checked);
  byId("export-label").textContent = editedName() + " · " + changes.length + " 项将写入"
    + (deferred.length ? " · " + deferred.length + " 项留待游戏内处理或补足条件" : "");
  const all = [...changes.map(item => ({ ...item, state: "pending" })),
    ...deferred.map(item => ({ ...item, state: "unknown", statusText: "暂未写入" }))];
  const list = byId("preview-list");
  list.replaceChildren(...all.map(rowNode));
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
keep.addEventListener("change", updatePreview);
byId("download").addEventListener("click", exportEdited);
render();
