import { atlasRooms, fishIndex, pickupPoints, waterPoints, zoneNames } from "./atlas-data.mjs";
import { tools } from "./catalog.mjs";

const preferenceNames = new Map(tools.map(([id, title]) => [id, title]));
preferenceNames.set("deep-pearl", "深海珍珠");

function pointArea(scene) {
  if (scene.startsWith("Bay_Cave")) return "溺亡海渊";
  if (scene.toLowerCase() === "song_enclave") return "圣歌盟地";
  return zoneNames[atlasRooms[scene][4]];
}

function fishGuide(row, player) {
  const [indices, blue, likes, dislikes, raft] = fishIndex[row.operation.key];
  const spots = indices.map(i => {
    const [scene, x, y, lava] = waterPoints[i];
    const lure = blue ? "生命血鱼饵" : lava ? "熔岩鱼饵" : "普通鱼饵";
    return { scene, x, y, area: pointArea(scene), note: lure, i };
  });
  const lures = [...new Set(spots.map(s => s.note))];
  const tips = [];
  const cast = player.Tools?.savedData?.some(t => t.Name === "Linecaster" && t.Data?.IsUnlocked && !t.Data.IsHidden);
  if (!cast) tips.push("尚未获得投线器，请先到庄园领取。");
  if (blue) tips.push(player.HasLocketLure ? "已获得生命血鱼饵。" :
    "尚缺生命血鱼饵。交付 36 种取得卧室钥匙，再去庄园卧室拾取鱼饵。");
  if (lures.includes("熔岩鱼饵")) tips.push(player.hasLavaLure ? "已获得熔岩鱼饵。" :
    "尚缺熔岩鱼饵。交付 22 种后回庄园领取。");
  if (raft) tips.push("另可在海上钓手的木筏（Reelers’ Raft）垂钓。木筏没有固定地图坐标。");
  const faster = likes.map(id => preferenceNames.get(id)).join("或");
  const slower = dislikes.map(id => preferenceNames.get(id)).join("或");
  const preference = faster ? "更快咬钩 · " + faster : slower ? "更慢咬钩 · " + slower : "无已知装备偏好";
  const bait = lures.length > 1 ? "水中用普通鱼饵，熔岩中用熔岩鱼饵" : (lures[0] === "普通鱼饵" ? "" : "仅限") + lures[0];
  const summary = [...new Set(spots.map(s => s.area))].join("、") + (raft ? "、海上木筏" : "") + "　" + bait + "　" + preference;
  return { fish: true, spots, summary, tips: [bait, preference, ...tips] };
}

export function makeGuide(rows, player) {
  const result = new Map();
  for (const row of rows) {
    const locations = pickupPoints[row.id];
    let entry;
    if (locations) {
      const spots = locations.map(([scene, x, y, note]) => ({ scene, x, y, note, area: pointArea(scene) }));
      entry = { spots, tips: [row.detail, "标记为拾取、购买、交付或入口位置。实际出现条件随剧情变化。"] };
    } else if (row.category === "reelbugs" && fishIndex[row.operation.key]) {
      entry = fishGuide(row, player);
    } else continue;
    const search = [row.title, row.detail, entry.summary, ...entry.spots.map(s => [s.scene, s.area, s.note].join(" "))].join(" ").toLowerCase();
    result.set(row.id, { row, ...entry, search });
  }
  return result;
}

const atlasNode = id => document.getElementById("atlas-" + id);
const atlasZones = new Map();
for (const [scene, [x, y, w, h, zone]] of Object.entries(atlasRooms)) {
  if (!w || !h) continue;
  const list = atlasZones.get(zone) ?? [];
  list.push({ scene, x, y, w, h });
  atlasZones.set(zone, list);
}
const atlasColors = ["#344b68", "#345869", "#484e72", "#3a5863", "#485772", "#3d6270"];

export function showAtlas(guide, categories, category, start, query = "", missing = false) {
  const dialog = document.getElementById("atlas");
  const canvas = atlasNode("map"), ctx = canvas.getContext("2d");
  const filter = atlasNode("filter"), search = atlasNode("search"), only = atlasNode("missing");
  const select = atlasNode("item"), info = atlasNode("info"), list = atlasNode("spots");
  const all = [...guide.values()];
  const expansion = all.some(e => e.fish);
  const matches = (e, id) => id === "overview" || e.row.category === id || (id === "sea" && e.row.operation?.seaPoint);
  filter.replaceChildren(...categories.filter(([id]) => all.some(e => matches(e, id)))
    .map(([id, title]) => new Option(id === "overview" ? "全部收集物" : title, id)));
  filter.value = category;
  search.value = query;
  only.checked = missing;
  let entries, active, spot, width, height, scale, minimum, cx, cy, pins = [], drag;
  const sx = x => (x - cx) * scale + width / 2;
  const sy = y => (y - cy) * scale + height / 2;
  const clamp = (n, max) => Math.min(max, Math.max(0, n));
  function draw() {
    cx = clamp(cx, 3795);
    cy = clamp(cy, 2237);
    ctx.fillStyle = "#101f35";
    ctx.fillRect(0, 0, width, height);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#ffffff0b";
    const step = scale < .35 ? 500 : scale < 1 ? 200 : 50;
    for (let x = 0; x < 3795; x += step) ctx.strokeRect(sx(x), sy(0), step * scale, 2237 * scale);
    for (let y = 0; y < 2237; y += step) ctx.strokeRect(sx(0), sy(y), 3795 * scale, step * scale);
    const labels = [];
    for (const [zone, rooms] of atlasZones) {
      if (!expansion && zone >= 9 && zone <= 19) continue;
      let largest;
      for (const r of rooms) {
        const x = sx(r.x), y = sy(r.y), w = r.w * scale, h = r.h * scale;
        if (x > width || y > height || x + w < 0 || y + h < 0) continue;
        ctx.fillStyle = r.scene === spot?.scene ? "#186dc3" : atlasColors[zone % atlasColors.length];
        ctx.strokeStyle = r.scene === spot?.scene ? "#8cdaff" : "#819ab280";
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
        const a = x + w / 2, b = y + h / 2;
        if (a > 25 && a < width - 25 && b > 60 && b < height - 46 && (!largest || w*h > largest.size))
          largest = { x: a, y: b, size: w*h, text: zoneNames[zone] };
        if (scale > 1.7 && w > 95 && h > 30) {
          ctx.fillStyle = "#d1e3f4";
          ctx.font = "12px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(r.scene, a, y + 16, w - 6);
        }
      }
      if (largest) labels.push(largest);
    }
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#14263c";
    ctx.fillStyle = "#f4f8ff";
    const placed = [];
    for (const l of labels.sort((a,b) => b.size - a.size)) {
      if (placed.some(p => Math.abs(p.x - l.x) < 83 && Math.abs(p.y - l.y) < 27)) continue;
      placed.push(l);
      ctx.strokeText(l.text, l.x, l.y);
      ctx.fillText(l.text, l.x, l.y);
    }
    pins = [];
    function pin(entry, point, selected) {
      const x = sx(point.x), y = sy(point.y);
      if (x < -10 || x > width+10 || y < -10 || y > height+10) return;
      pins.push({ entry, point, x, y });
      ctx.fillStyle = selected ? "#51c7ff" : entry.row.state === "owned" ? "#57dbb4" : "#ffb457";
      ctx.strokeStyle = selected ? "white" : "#17283c";
      ctx.lineWidth = selected ? 2 : 1;
      ctx.beginPath();
      ctx.arc(x, y, selected ? 7 : scale < .35 ? 3.5 : 5, 0, 2*Math.PI);
      ctx.fill();
      ctx.stroke();
      if (selected) {
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, 2*Math.PI);
        ctx.stroke();
      }
    }
    for (const e of entries) {
      if (e.fish && e !== active) continue;
      for (const p of e.spots) if (p !== spot) pin(e, p, false);
    }
    if (!spot) return;
    pin(active, spot, true);
    const x = sx(spot.x), y = sy(spot.y);
    if (x < 0 || y < 0 || x > width || y > height) return;
    const label = spot.area + " · " + spot.scene;
    ctx.font = "bold 13px sans-serif";
    const size = Math.min(width - 24, ctx.measureText(label).width + 20);
    const left = Math.max(8, Math.min(width-size-8, x - size/2));
    const top = y < 100 ? y + 18 : y - 48;
    ctx.fillStyle = "#071629ed";
    ctx.beginPath();
    ctx.roundRect(left, top, size, 26, 5);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.fillText(label, left+size/2, top+18, size-12);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const full = !scale || scale === minimum;
    minimum = Math.min(width / 3895, height / 2340);
    if (full) scale = minimum;
    else scale = Math.max(minimum, scale);
    if (entries) draw();
  }
  function focusPoint() {
    if (!spot) return;
    cx = spot.x;
    cy = spot.y;
    scale = Math.max(.55, minimum * 3.2);
    draw();
  }
  function fit() {
    cx = 3795/2;
    cy = 2237/2;
    scale = minimum;
    draw();
  }
  function zoom(factor, x = width/2, y = height/2) {
    const before = scale;
    scale = Math.max(minimum, Math.min(6, scale * factor));
    if (scale === minimum) return fit();
    cx += (x - width/2)*(1/before - 1/scale);
    cy += (y - height/2)*(1/before - 1/scale);
    draw();
  }
  function choose(entry, point = entry?.spots[0], center = true) {
    active = entry;
    spot = point;
    select.disabled = !active;
    atlasNode("focus").disabled = !spot;
    info.replaceChildren();
    list.replaceChildren();
    if (!active) {
      info.textContent = "没有匹配项，请修改搜索条件或取消只看缺项。";
      return fit();
    }
    select.value = entry.row.id;
    for (const tip of entry.tips.filter(Boolean)) {
      const p = document.createElement("p");
      p.textContent = tip;
      info.append(p);
    }
    const pos = entry.spots.indexOf(point);
    const title = document.createElement("strong");
    title.textContent = (entry.fish ? "钓点 " : "位置 ") + (pos + 1) + " / " + entry.spots.length;
    info.append(title);
    entry.spots.forEach((p,i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-pressed", String(p === point));
      b.textContent = [i+1 + ". " + p.area, p.note].filter(Boolean).join(" · ");
      const sub = document.createElement("span");
      sub.textContent = p.scene + "　" + Math.round(p.x) + ", " + Math.round(p.y);
      b.append(sub);
      b.onclick = () => choose(entry, p);
      list.append(b);
    });
    list.scrollTop = Math.max(0, list.children[pos].offsetTop - list.offsetTop - 8);
    dialog.scrollTop = 0;
    if (center) focusPoint();
    else fit();
  }
  function refresh(id) {
    const q = search.value.trim().toLowerCase();
    entries = all.filter(e => matches(e, filter.value) && (!only.checked || e.row.state !== "owned") && e.search.includes(q));
    select.replaceChildren(...entries.map(e => new Option(
      (e.row.state === "owned" ? "✓ " : "○ ") + e.row.title, e.row.id)));
    atlasNode("count").textContent = entries.length + " 项可定位 · 缺 " + entries.filter(e => e.row.state !== "owned").length + " 项";
    choose(entries.find(e => e.row.id === id) ?? entries[0], undefined, !!id || entries.length === 1);
  }
  filter.onchange = () => refresh();
  only.onchange = () => refresh();
  search.oninput = () => refresh();
  select.onchange = () => choose(guide.get(select.value));
  atlasNode("close").onclick = () => dialog.close();
  atlasNode("plus").onclick = () => zoom(1.6);
  atlasNode("minus").onclick = () => zoom(1/1.6);
  atlasNode("full").onclick = fit;
  atlasNode("focus").onclick = focusPoint;
  canvas.onwheel = e => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.25 : .8, e.offsetX, e.offsetY);
  };
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, cx, cy, id: e.pointerId };
  };
  canvas.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx,dy) > 4) drag.moved = true;
    if (!drag.moved) return;
    cx = drag.cx - dx/scale;
    cy = drag.cy - dy/scale;
    draw();
  };
  canvas.onpointercancel = () => { drag = null; };
  canvas.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    const moved = drag.moved;
    drag = null;
    if (moved) return;
    const distance = p => Math.hypot(p.x - e.offsetX, p.y - e.offsetY);
    const near = pins.filter(p => distance(p) < 13).sort((a,b) => distance(a)-distance(b));
    const hit = near.find(p => p.point !== spot) ?? near[0];
    if (hit) choose(hit.entry, hit.point);
  };
  dialog.showModal();
  resize();
  refresh(start);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  dialog.onclose = () => observer.disconnect();
}
