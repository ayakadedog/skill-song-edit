import { areas, countedTools, journal, pieces, tools } from "./catalog.mjs";
import { journalNames } from "./journal-zh.mjs";
import { reelbugs, seaJournal, seaTools, seaMaps, seaLockets } from "./sea.mjs";

export const categories = [
  ["overview", "收集概览"],
  ["sea", "悲恸之海"],
  ["reelbugs", "水生虫"],
  ["voyage", "航海与任务"],
  ["abilities", "技能"],
  ["silk-skills", "丝技"],
  ["tools", "可装备工具"],
  ["crests", "纹章"],
  ["mask-shard", "面具碎片"],
  ["spool-fragment", "丝轴碎片"],
  ["flea", "跳蚤"],
  ["needle", "针强化"],
  ["memory-locket", "忆境纪念盒"],
  ["maps", "地图"],
  ["bellways", "钟道站"],
  ["ventrica", "圣堡管道站"],
  ["lifts", "电梯"],
  ["mementos", "忆痕"],
  ["journal", "猎人图鉴"],
  ["upgrades", "纹章与其他升级"],
  ["inventory", "背包与任务"],
];

const abilityCatalog = [
  ["冲刺", "hasDash", "HasSeenDash", null, "深坞"],
  ["蹬墙跳", "hasWalljump", "HasSeenWalljump", null, "甲木林"],
  ["漂泊者斗篷", "hasBrolly", null, null, "远野"],
  ["钩爪", "hasHarpoonDash", "HasSeenHarpoon", null, "圣堡工场"],
  ["二段跳", "hasDoubleJump", null, null, "费耶山"],
  ["超级跳", "hasSuperJump", "HasSeenSuperJump", null, "深渊"],
  ["尼多琴", "hasNeedolin", "HasSeenNeedolin", null, "钟心镇"],
  ["蓄力针击", "hasChargeSlash", null, null, "风蚀长阶"],
  ["灵风之歌", "HasBoundCrestUpgrader", "HasSeenEvaHeal", null, "阿特拉织巢"],
  ["小兽召唤", "UnlockedFastTravelTeleport", null, null, "钟道"],
  ["深渊挽歌", "hasNeedolinMemoryPowerup", null, null, "深渊"],
  ["丝矛", "hasNeedleThrow", null, "Silk Spear", "苔藓洞窟"],
  ["丝线风暴", "hasThreadSphere", null, "Thread Sphere", "灰沼"],
  ["交叉缝合", "hasParry", null, "Parry", "迷瘴"],
  ["锐刺", "hasSilkCharge", null, "Silk Charge", "沙噬虫道"],
  ["符文之怒", "hasSilkBomb", null, "Silk Bomb", "罪石牢狱"],
  ["苍白之针", "hasSilkBossNeedle", null, "Silk Boss Needle", "摇篮"],
];

const mementos = [
  ["灰色忆痕", "Grey Memento", "卡拉卡沙丘", "CollectedMementoGrey"],
  ["英雄忆痕", "Memento Garmond", "风蚀长阶"],
  ["地表忆痕", "Memento Surface", "地表"],
  ["猎人忆痕", "Hunter Memento", "灰沼 · 中途之家", "nuuMementoAwarded"],
  ["鸦虫忆痕", "Crowman Memento", "灰沼", "PickedUpCrowMemento"],
  ["飞毛腿忆痕", "Sprintmaster Memento", "远野", "CollectedMementoSprintmaster"],
  ["守卫者忆痕", "Memento Seth", "腐殖渠", "FleaGamesMementoGiven"],
];

const hearts = [
  ["Flower Heart", "花粉之心", "CollectedHeartFlower"],
  ["Coral Heart", "壳王之心", "CollectedHeartCoral"],
  ["Hunter Heart", "猎人之心", "CollectedHeartHunter"],
  ["Clover Heart", "双生之心", "CollectedHeartClover"],
];

const crests = [
  ["Hunter", "猎手纹章", [1, 1, 1, 1, 0, 0, 0]],
  ["Reaper", "收割者纹章", [1, 1, 0, 0, 1, 0, 1]],
  ["Wanderer", "漫游者纹章", [1, 1, 0, 0, 0, 1, 1]],
  ["Warrior", "野兽纹章", [1, 1, 1, 0, 0]],
  ["Witch", "女巫纹章", [1, 1, 0, 0, 0, 1]],
  ["Toolmaster", "建筑师纹章", [1, 1, 1, 0, 0, 0, 0]],
  ["Spell", "萨满纹章", [1, 1, 1, 0, 0]],
];
const hunterStages = [
  ["Hunter", "猎手纹章 · 基础"],
  ["Hunter_v2", "猎手纹章 · 进化"],
  ["Hunter_v3", "猎手纹章 · 完全进化"],
];
const seafarer = ["Seafarer", "远航者纹章", [1, 1, 0, 0, 0, 1, 1]];
const seaStages = [["Seafarer", "远航者纹章 · 基础"], ["Seafarer_v2", "远航者纹章 · 进化"]];
const seaVersion = p => p.version === "1.1.33339";

const labels = {
  "mask-shard": "面具碎片", "spool-fragment": "丝轴碎片", "memory-locket": "忆境纪念盒",
  flea: "跳蚤", needle: "针强化", "tool-pouch": "工具袋", "crafting-kit": "制作套件",
  "silk-heart": "丝之心", craftmetal: "工艺金属", "pale-oil": "苍白油",
};
const materialKeys = {
  "memory-locket": "Crest Socket Unlocker",
  craftmetal: "Tool Metal",
  "pale-oil": "Pale Oil",
};
const fleaRewardKeys = new Map([
  ["Flea Brew", 5], ["MetCaravanTroupeLeaderJudge", 12],
  ["Caravan Troupe Leader Fleatopia NPC", 22], ["Flea Charm", 30],
]);
const toolLookup = new Map(tools.map(row => [row[0], row]));
const silkshotVersions = [
  { key: "WebShot Forge", label: "熔炉之女版", location: "深坞", capacity: [15, 18, 22, 26, 30] },
  { key: "WebShot Architect", label: "第十二席建筑师版", location: "圣堡工场", capacity: [12, 15, 18, 21, 24] },
  { key: "WebShot Weaver", label: "织者原版", location: "费耶山", capacity: [8, 10, 12, 14, 16] },
];
const areaMaps = [
  ["HasMossGrottoMap", "苔穴", "沙克拉 · 包含骸底镇"],
  ["HasBoneforestMap", "髓骨洞窟", "沙克拉"],
  ["HasDocksMap", "深坞", "沙克拉"],
  ["HasWildsMap", "远野", "沙克拉"],
  ["HasCrawlMap", "沙噬虫道", "沙克拉"],
  ["HasHuntersNestMap", "猎者小径", "沙克拉"],
  ["HasGreymoorMap", "灰沼", "沙克拉"],
  ["HasBellhartMap", "钟心镇", "沙克拉"],
  ["HasShellwoodMap", "甲木林", "沙克拉"],
  ["HasJudgeStepsMap", "风蚀长阶", "沙克拉"],
  ["HasDustpensMap", "罪途", "沙克拉"],
  ["HasPeakMap", "费耶山", "沙克拉"],
  ["HasCoralMap", "卡拉卡沙丘", "沙克拉"],
  ["HasSwampMap", "迷瘴", "沙克拉"],
  ["HasSongGateMap", "圣堡大门", "地图机器"],
  ["HasHallsMap", "圣咏殿", "地图机器"],
  ["HasLibraryMap", "低语书库", "地图机器"],
  ["HasWardMap", "白愈厅", "地图机器"],
  ["HasHangMap", "高庭", "地图机器"],
  ["HasArboriumMap", "忆廊", "地图机器"],
  ["HasCradleMap", "摇篮", "第二幕地图机器 · 第三幕机器旁拾取"],
  ["HasCitadelUnderstoreMap", "圣堡工场", "从地图板获取"],
  ["HasAqueductMap", "腐殖渠", "从桌上获取"],
  ["HasCloverMap", "翠庭", "从废弃营地获取"],
  ["HasCogMap", "机枢核心", "从机关获取"],
  ["HasSlabMap", "罪石牢狱", "从虫壳获取 · 需对应牢房钥匙"],
  ["HasWeavehomeMap", "阿特拉织巢", "从石碑获取"],
  ["HasAbyssMap", "深渊", "从石碑获取"],
];
const bellwayStations = [
  ["骸底镇", "UnlockedFastTravel", 0],
  ["髓骨洞窟", "UnlockedFastTravel", 0],
  ["深坞", "UnlockedDocksStation", 40],
  ["远野", "UnlockedBoneforestEastStation", 40],
  ["灰沼", "UnlockedGreymoorStation", 60],
  ["钟心镇", "UnlockedBelltownStation", 60],
  ["甲木林", "UnlockedShellwoodStation", 40],
  ["风蚀长阶", "UnlockedCoralTowerStation", 60],
  ["罪石牢狱", "UnlockedPeakStation", 40],
  ["大钟道", "UnlockedCityStation", 80],
  ["迷瘴", "UnlockedShadowStation", 80],
  ["腐殖渠", "UnlockedAqueductStation", 80],
];

const ventricaStations = [
  ["忆廊", "UnlockedArboriumTube"],
  ["高庭", "UnlockedHangTube"],
  ["始源钟殿", "UnlockedEnclaveTube"],
  ["圣咏殿", "UnlockedSongTube"],
  ["圣堡钟道", "UnlockedCityBellwayTube"],
  ["圣堡工场", "UnlockedUnderTube"],
];

const sceneLifts = [
  ["灰沼 · 半途之家电梯", "Greymoor_03", "Hornet_cage_rect_lift_greymoor"],
  ["钟心镇 · 矿井电梯", "Belltown_06", "Mines Lift"],
  ["甲木林 · 东侧电梯", "Shellwood_01b", "Hornet_cage_rect_lift"],
  ["甲木林 · 西侧电梯", "Shellwood_02", "Hornet_cage_rect_lift"],
  ["卡拉卡沙丘 · 电梯", "Coral_38", "Hornet_cage_rect_lift"],
  ["阿特拉织巢 · 电梯供电", "Weave_12", "weaver_lift_power_chamber"],
  ["迷瘴 · 织巢电梯供电", "Shadow_Weavehome", "weaver_lift_power_chamber"],
  ["白愈厅 · 入口电梯", "Ward_01", "under_lift_large"],
];
const steelSoul = p => p.permadeathMode > 0;
const named = (group, id) => group?.savedData?.find(entry => entry.Name === id)?.Data;
const questDone = (p, id) => Boolean(named(p.QuestCompletionData, id)?.IsCompleted);
const amount = (p, id) => named(p.Collectables, id)?.Amount ?? 0;
const equippedCrest = (p, id) => named(p.ToolEquips, id);
const collected = (p, id) => amount(p, id) > 0;
const deposited = (p, id) => Boolean(named(p.MementosDeposited, id)?.IsDeposited);
const ownedTool = (p, id) => Boolean(named(p.Tools, id)?.IsUnlocked && !named(p.Tools, id).IsHidden);
const hasMemento = (p, id) => collected(p, id) || deposited(p, id);
const act = p => p.act3_wokeUp || p.act3_enclaveWakeSceneCompleted ? 3 : p.act2Started ? 2 : 1;

export function canEdit(save) {
  return save.playerData.version === "1.0.30000" || seaVersion(save.playerData);
}

// 每项计 1%，用独立的计分条件区分收集记录与游戏完成度。
export function completionBreakdown(save) {
  if (!canEdit(save)) return null;
  const p = save.playerData;
  const groups = [];
  function group(label, entries, hint = "") {
    const missing = entries.filter(([, done]) => !done).map(([name]) => name);
    groups.push({ label, hint, missing, total: entries.length, earned: entries.length - missing.length });
  }
  const levels = (name, count, max) => Array.from({ length: max },
    (_, i) => [name + " " + (i + 1), count >= i + 1]);
  const arts = new Set(["hasDash", "hasWalljump", "hasHarpoonDash", "hasSuperJump",
    "hasNeedolin", "hasChargeSlash", "HasBoundCrestUpgrader"]);
  const flags = list => list.map(([title, flag]) => [title, p[flag] === true]);
  group("工具", rowsForTools(p).filter(row => !row.operation.seaPoint)
    .map(row => [row.title, row.state === "owned"]), "同一工具的升级版或不同丝弹版本只计一次");
  group("丝轴", levels("丝轴", p.silkMax - 9, 9), "每 2 个碎片合成一轴，散件 " + (p.silkSpoolParts ?? 0) + "/2");
  group("工具升级", [...levels("工具袋", p.ToolPouchUpgrades, 4), ...levels("制作套件", p.ToolKitUpgrades, 4)]);
  group("技能", flags(abilityCatalog.filter(([, key]) => arts.has(key))), "漂泊者斗篷、二段跳、小兽召唤和深渊挽歌不计分");
  group("丝技", flags(abilityCatalog.filter(([, , , tool]) => tool)));
  group("纹章", crests.slice(1).map(([key, title]) => [title, equippedCrest(p, key)?.IsUnlocked]), "猎手纹章和工具槽不计分");
  group("面具", levels("新增面具", p.maxHealthBase - 5, 5), "每 4 个碎片合成一副，散件 " + (p.heartPieces ?? 0) + "/4");
  group("骨针强化", levels("强化等级", p.nailUpgrades, 4));
  group("丝心", levels("丝心", p.silkRegenMax, 3));
  group("白花", [["白花（White Flower）", collected(p, "White Flower")]]);
  const base = groups.reduce((sum, g) => sum + g.earned, 0);
  if (seaVersion(p)) {
    group("悲恸之海", [...seaTools.map(([key, title]) => [title, ownedTool(p, key)]),
      [seafarer[1], equippedCrest(p, "Seafarer")?.IsUnlocked],
      ["远航者纹章 · 进化", p.upgradedSeafarerCrest === true]]);
  }
  const sea = seaVersion(p) ? groups.at(-1).earned : null;
  return { groups, base, sea, score: base + (sea ?? 0), max: sea === null ? 100 : 107 };
}

function markMap(save) {
  const values = new Map();
  for (const mark of save.sceneData.persistentBools.serializedList) {
    const key = JSON.stringify([mark.SceneName, mark.ID]);
    const previous = values.get(key);
    if (!previous || previous.Mutator && !mark.Mutator) {
      values.set(key, mark);
    }
  }
  return values;
}

function conditionKey(condition) {
  if (condition[0] === "bool" || condition[0] === "min") return condition[2];
  return condition[1];
}

function hasCondition(p, marks, [type, field, key]) {
  switch (type) {
    case "bool": return Boolean(marks.get(JSON.stringify([field, key]))?.Value);
    case "flag": return field === "CaravanLechReturnedToCaravan"
      ? Boolean(p.CaravanLechSaved || p[field]) : p[field] === true;
    case "quest": return questDone(p, field);
    case "min": return p[field] >= key;
    case "visited": return Boolean(p.scenesVisited?.includes(field));
    case "any": return [field, key].some(part => hasCondition(p, marks, part));
    default: return false;
  }
}

function addRow(id, category, title, detail, state, operation, statusText) {
  return { id, category, title, detail, state, operation, statusText };
}

function expectedKills(p, entry) {
  const [id, , kills, , , alternative] = entry;
  if (alternative !== null && id === "Lace" && p.laceLeftDocks && !p.defeatedLace1) return alternative;
  return kills;
}

function itemCondition(group, condition) {
  const [kind, field, value] = condition;
  if (kind === "any") return [field, value].map(part => itemCondition(group, part)).join(" / ");
  if (kind === "min") return group === "needle" ? "针强化累计等级 " + value : "升级等级 " + value;
  if (kind === "quest") return "任务奖励 · " + field;
  if (kind === "bool" || kind === "visited") return "房间 " + field;
  if (field.startsWith("SavedFlea_")) return "房间 " + field.slice("SavedFlea_".length);
  if (field === "CaravanLechReturnedToCaravan") return "商队成员克拉特";
  if (field === "MetTroupeHunterWild") return "商队成员沃格";
  if (field === "tamedGiantFlea") return "巨型跳蚤";
  if (field === "MetCaravanTroupeLeaderJudge") return "商队 · 12 只跳蚤奖励";
  return "记录 " + field;
}

function rowsForPieces(p, marks) {
  const totals = {};
  const entries = seaVersion(p) ? pieces.concat(seaLockets) : pieces;
  return entries.map(([kind, chapter, condition, area]) => {
    const number = totals[kind] = (totals[kind] ?? 0) + 1;
    const source = conditionKey(condition);
    const title = kind === "needle" ? ["锋利之针", "闪耀之针", "巢钢之针", "苍白钢针"][number - 1]
      : labels[kind] + " " + number;
    const group = ["tool-pouch", "crafting-kit", "silk-heart", "craftmetal", "pale-oil"].includes(kind)
      ? "upgrades" : kind;
    const owned = hasCondition(p, marks, condition);
    const location = areas[area] ?? (seaLockets.some(item => item[2] === condition) ? "悲恸之海 · " + area : area);
    const detail = [location, itemCondition(kind, condition), "第 " + chapter + " 幕"].filter(Boolean).join(" · ");
    const reward = condition[0] === "quest"
      || condition[0] === "any" && condition[1][0] === "quest" && act(p) < 3;
    if (condition[1] === "Bay Linecaster") {
      return addRow("piece:bay-fishing", group, title, detail, owned ? "owned" : "missing", null,
        owned ? "已领取" : "庄园领取");
    }
    return addRow("piece:" + kind + ":" + number, group, title, detail, owned ? "owned" : "missing",
      { type: "piece", kind, condition, fleaReward: fleaRewardKeys.get(source), reward });
  });
}

function rowsForTools(p) {
  const rows = countedTools.map(ids => {
    const preferred = ids.includes("shell-satchel") && steelSoul(p) ? "shell-satchel" : ids[0];
    if (preferred === "silkshot") {
      const current = silkshotVersions.filter(version => ownedTool(p, version.key));
      const detail = current.length ? "当前版本 · " + current.map(version => version.label).join("、")
        : "选择要写入的修复版本";
      const options = current.length === 1
        ? silkshotVersions.filter(version => version !== current[0])
        : silkshotVersions;
      return addRow("tool:silkshot", "tools", "丝弹", detail, current.length ? "owned" : "missing",
        { type: "silkshot", options });
    }
    const [, title, keys, area, chapter] = toolLookup.get(preferred);
    const alternatives = ids.flatMap(id => toolLookup.get(id)[2]);
    const owned = alternatives.some(id => ownedTool(p, id));
    const actual = ids.find(id => toolLookup.get(id)[2].some(key => ownedTool(p, key)));
    const detail = [areas[area], chapter && "第 " + chapter + " 幕", keys[0]].filter(Boolean).join(" · ");
    return addRow("tool:" + preferred, "tools", actual ? toolLookup.get(actual)[1] : title, detail, owned ? "owned" : "missing",
      { type: "tool", key: keys[0], fleaReward: fleaRewardKeys.get(keys[0]) });
  });
  if (seaVersion(p)) {
    for (const [key, title] of seaTools) {
      rows.push(addRow("tool:" + key, "tools", title, "悲恸之海 · " + key,
        ownedTool(p, key) ? "owned" : "missing", { type: "tool", key, seaPoint: true }));
    }
  }
  return rows;
}

function rowsForMementos(p) {
  const rows = mementos.map(([title, key, location, flag]) => {
    const done = hasMemento(p, key);
    const displayed = deposited(p, key);
    return addRow("memento:" + key, "mementos", title, location, done ? "owned" : "missing",
      { type: "memento", key, flag, reward: key === "Hunter Memento" },
      displayed ? "已陈列" : done ? "已获得" : undefined);
  });
  if (seaVersion(p)) {
    const key = "Reelbug Memento";
    rows.push(addRow("memento:" + key, "mementos", "钓鱼忆痕", "悲恸之海 · 庄园交付 60 种水生虫后领取",
      hasMemento(p, key) ? "owned" : "missing", null, deposited(p, key) ? "已陈列" : hasMemento(p, key) ? "已获得" : "待领取"));
  }
  const held = hearts.filter(([key]) => collected(p, key) || deposited(p, key));
  const branchKnown = questDone(p, "Black Thread Pt5 Heart") || p.CompletedRedMemory;
  const missing = hearts.filter(([, , flag]) => p[flag] === false);
  const candidate = !branchKnown ? null : held.length === 1 ? held[0]
    : held.length === 0 && missing.length === 1 && hearts.every(([, , flag]) => typeof p[flag] === "boolean")
      ? missing[0] : null;
  const candidateOwned = candidate && hasMemento(p, candidate[0]);
  rows.push(addRow("memento:heart", "mementos", candidate?.[1] ?? "古老之心（陈列位）",
    candidate ? "钟居 · 剧情留下的古老之心" : "钟居 · 由交付三颗古老之心后的剧情选择决定",
    candidateOwned ? "owned" : candidate ? "missing" : "unknown",
    candidate ? { type: "memento", key: candidate[0], flag: candidate[2] } : null,
    candidateOwned ? deposited(p, candidate[0]) ? "已陈列" : "可陈列" : candidate ? undefined : "待剧情确定"));
  return rows;
}

// The new records are interleaved with the original journal starting at entry 200.
const expandedJournal = [...journal];
for (const entry of seaJournal) expandedJournal.splice(entry[6] - 1, 0, entry);

function journalFor(p) {
  return seaVersion(p) ? expandedJournal : journal;
}

function rowsForJournal(p) {
  const current = new Map((p.EnemyJournalKillData.list ?? []).map(entry => [entry.Name, entry.Record]));
  return journalFor(p).map((entry, i) => {
    if (entry[3] && !steelSoul(p)) return null;
    const [key, title, , , optional, , , alias] = entry;
    const number = i + 1;
    const target = expectedKills(p, entry);
    const record = current.get(key);
    const kills = record?.Kills ?? 0;
    const done = Boolean(record) && (target === null || kills >= target);
    const detail = ["第 " + number + " 条", target === null ? "调查记录" : kills + " / " + target + " 次击败",
      optional ? "可选条目" : "奖励必需"].join(" · ");
    const label = alias ?? journalNames[key] ?? ({ "Hunter Queen": "斯卡尔歌后卡梅莉塔", "Roachkeeper Chef": "失格大厨卢戈利" })[key] ?? title;
    return addRow("journal:" + key, "journal", label, (alias ? "悲恸之海 · " : "") + detail + " · " + title, done ? "owned" : "missing",
      { type: "journal", key, target, optional }, !record ? "缺条目" : done ? undefined : "缺笔记");
  }).filter(Boolean);
}

function rowsForCrests(p) {
  const current = p.CurrentCrestID || "Hunter";
  const hunterKeys = hunterStages.map(([key]) => key);
  const displayedHunter = hunterKeys.includes(current) ? current
    : hunterKeys.findLast(key => equippedCrest(p, key)?.IsUnlocked) ?? "Hunter";
  const choices = hunterStages.concat(crests.slice(1), seaVersion(p) ? seaStages : []);
  const options = choices.map(([key, label]) => ({
    key, label, unlocked: key === "Hunter" || Boolean(equippedCrest(p, key)?.IsUnlocked),
  }));
  const currentOption = options.find(option => option.key === current);
  const currentLabel = currentOption?.label ?? (({ Cursed: "诅咒纹章", Cloakless: "无斗篷状态" })[current] ?? current);
  const equip = addRow("crest:equipped", "crests", "当前装备",
    currentLabel + (currentOption ? "" : " · 此状态下保留剧情装备"),
    currentOption ? "owned" : "unknown", { type: "equip-crest", current, options: currentOption ? options : [] });
  const catalog = seaVersion(p) ? [...crests, seafarer] : crests;
  const rows = catalog.flatMap(([key, title, baseSlots]) => {
    const sailor = key === "Seafarer";
    const evolved = sailor && p.upgradedSeafarerCrest && equippedCrest(p, "Seafarer_v2")?.IsUnlocked;
    const displayed = key === "Hunter" ? displayedHunter
      : evolved && current !== "Seafarer" ? "Seafarer_v2" : key;
    const crest = equippedCrest(p, displayed);
    const owned = Boolean(crest?.IsUnlocked) || key === "Hunter";
    const detail = key === "Hunter"
      ? "阶段 · " + hunterStages.find(([id]) => id === displayed)[1].split(" · ")[1]
      : "纹章 · " + key;
    const rows = [addRow("crest:" + key, "crests", title, detail, owned ? "owned" : "missing",
      { type: "crest", key, baseSlots, seaPoint: sailor }, current === displayed && (!sailor || current === key) ? "装备中" : undefined)];
    if (sailor) {
      rows.push(addRow("crest:Seafarer_v2", "crests", "远航者纹章 · 进化", "悲恸之海 · 同时解锁基础形态",
        evolved ? "owned" : "missing", { type: "sea-upgrade", seaPoint: true },
        current === "Seafarer_v2" ? "装备中" : undefined));
    }
    if (!owned || !crest?.Slots?.length) return rows;
    for (const [i, slot] of crest.Slots.entries()) {
      if (baseSlots[i] !== 0) continue;
      rows.push(addRow("slot:" + displayed + ":" + i, "crests", title + " · 工具槽 " + (i + 1),
        "消耗 1 个背包中的忆境纪念盒", slot.IsUnlocked ? "owned" : "missing",
        { type: "slot", key: displayed, index: i }));
    }
    return rows;
  });
  return [...rows, equip];
}

const inventoryNames = {
  "Simple Key": "简单钥匙", "Ward Key": "白愈厅钥匙", "Tool Metal": "工艺金属", "Pale Oil": "苍白油",
  "Crest Socket Unlocker": "忆境纪念盒", "Pilgrim Rag": "朝圣者披肩", "Crow Feather": "鸦虫羽毛",
  "Silk Grub": "丝虫", "Cog Heart Pieces": "机枢之心碎片",
};
function rowsForInventory(p) {
  return (p.Collectables?.savedData ?? []).map(({ Name, Data }, i) => addRow(
    "inventory:" + i, "inventory", inventoryNames[Name] ?? Name, "存档内部名 · " + Name,
    "owned", null, "背包 " + (Data?.Amount ?? 0))).concat((p.QuestCompletionData?.savedData ?? []).filter(entry => entry.Data?.IsAccepted || entry.Data?.IsCompleted).map(({ Name, Data }, i) =>
    addRow("quest-view:" + i, "inventory", Name, "任务记录", Data.IsCompleted ? "owned" : "missing", null,
      Data.IsCompleted ? "任务已完成" : "任务进行中")));
}

function rowsForMaps(p) {
  const maps = seaVersion(p) ? areaMaps.concat(seaMaps) : areaMaps;
  const collected = maps.map(([key, title, source]) => addRow(
    "map:" + key, "maps", title + "地图", source, p[key] === true ? "owned" : "missing",
    { type: "area-map", key }));
  const hasQuill = p.hasQuill === true && [1, 2, 3].includes(p.QuillState);
  const showsRooms = p.mapAllRooms === true && hasQuill;
  const mappedCount = new Set(p.scenesMapped ?? []).size;
  return [
    addRow("map:quill", "maps", "羽毛笔", "用于显示地图中的房间细节", hasQuill ? "owned" : "missing",
      { type: "map-quill" }),
    addRow("map:all-rooms", "maps", "全房间显示",
      "显示当前章节可绘制的房间，保留原探索记录 · 已绘制 " + mappedCount + " 个场景",
      showsRooms ? "owned" : "missing", { type: "map-rooms" }, showsRooms ? "已开启" : "待补全"),
    ...collected,
  ];
}

function rowsForBellways(p) {
  const canTravel = p.UnlockedFastTravel === true;
  return bellwayStations.map(([title, key, toll], index) => {
    const opened = p[key] === true;
    const price = toll ? "游戏内开通费用 " + toll + " 念珠" : "随钟道兽的快速旅行一起开通";
    return addRow("bellway:" + index, "bellways", title + "站", opened ? "" : price,
      opened ? "owned" : "missing", canTravel && toll ? { type: "station", key } : null,
      opened ? "已开通" : "未开通");
  });
}

function rowsForVentrica(p) {
  const hasNetwork = ventricaStations.some(([, key]) => p[key] === true)
    || p.scenesVisited?.includes("Tube_Hub");
  const canTravel = hasNetwork || p.visitedCitadel === true || p.visitedUnderstore === true;
  return [
    addRow("tube:hub", "ventrica", "终界站", "开通任一管道站后自动可用",
      hasNetwork ? "owned" : "missing", null, hasNetwork ? "已开通" : "未开通"),
    ...ventricaStations.map(([title, key]) => {
      const opened = p[key] === true;
      const detail = key === "UnlockedEnclaveTube" && act(p) === 3
        ? "第三幕可能有瓦砾堵住入口，可在游戏里从内侧打通"
        : opened ? "" : "游戏内开通费用 80 念珠";
      return addRow("tube:" + key, "ventrica", title + "管道站", detail,
        opened ? "owned" : "missing", canTravel && typeof p[key] === "boolean" ? { type: "station", key } : null,
        opened ? "已开通" : "未开通");
    }),
  ];
}

function rowsForLifts(p, marks) {
  const rows = sceneLifts.map(([title, scene, key]) => {
    const condition = ["bool", scene, key];
    const opened = hasCondition(p, marks, condition);
    const visited = marks.has(JSON.stringify([scene, key])) || p.scenesVisited?.includes(scene);
    const hasKey = scene !== "Ward_01" || collected(p, "Ward Key");
    const detail = !visited ? "到达该房间后可编辑"
      : !hasKey && !opened ? "需要白愈厅钥匙" : "";
    return addRow("lift:" + scene, "lifts", title, detail, opened ? "owned" : "missing",
      visited && hasKey ? { type: "lift", condition } : null, opened ? "已解锁" : "未解锁");
  });
  const chapter = act(p);
  const hasMelodies = p.HasMelodyArchitect && p.HasMelodyLibrarian && p.HasMelodyConductor;
  const active = chapter === 2;
  const opened = p.UnlockedMelodyLift === true;
  const canOpen = active && hasMelodies && p.defeatedCogworkDancers;
  rows.push(addRow("lift:cradle", "lifts", "机枢核心 → 摇篮圣所电梯",
    chapter === 3 ? "第三幕需通过灵丝升腾进入摇篮圣所" : opened || canOpen ? "" : "需要击败机枢舞者并习得三重旋律",
    chapter === 3 ? "unknown" : opened ? "owned" : "missing",
    canOpen ? { type: "lift", condition: ["flag", "UnlockedMelodyLift"] } : null,
    chapter === 3 ? "剧情停用" : opened ? "已解锁" : "未解锁"));
  rows.push(addRow("lift:grand-gate", "lifts", "巨扉圣门 → 圣堡工场电梯",
    "此电梯会在剧情中坠毁", "unknown", null, p.understoreLiftBroke ? "已坠毁" : "剧情电梯"));
  return rows;
}

function rowsForSea(p) {
  const given = new Set((p.ReelbugsDeposited?.savedData ?? [])
    .filter(entry => entry.Data?.IsDeposited).map(entry => entry.Name));
  const rows = reelbugs.map(([key, en, alias], index) => {
    const handedIn = given.has(key);
    const held = amount(p, key);
    const owned = handedIn || held > 0;
    const detail = "第 " + (index + 1) + " 种 · " + key;
    return addRow("fish:" + key, "reelbugs", alias + " · " + en, detail, owned ? "owned" : "missing",
      { type: "reelbug", key, handedIn }, handedIn ? "已交付" : held > 0 ? "背包 " + held : "未收集");
  });
  const milestones = [
    ["UnlockedBaySubmersible", "潜水艇", "海上交通"],
    ["BaySubmersibleDidFirstTravel", "首次潜航", "海上交通"],
    ["SubmersibleInstalledShells", "潜艇贝壳", "海上交通"],
    ["defeatedBayTownAssault", "海湾袭击", "战斗"],
    ["defeatedBayGull", "巨型海鸥", "战斗"],
    ["defeatedKelpPirateCrew", "海藻森林海盗团", "战斗"],
    ["defeatedBlueAngel", "生质迪娅", "隐藏战斗 · 溺亡海渊"],
    ["hasLavaLure", "熔岩鱼饵", "交付 22 种水生虫"],
    ["BayMansionAttendantGaveKey", "庄园卧室钥匙", "交付 36 种水生虫"],
    ["HasLocketLure", "生命血鱼饵", "庄园卧室"],
    ["BayMansionAttendantGaveMemento", "钓鱼忆痕奖励", "交付 60 种水生虫"],
  ];
  for (const [key, title, detail] of milestones) {
    rows.push(addRow("sea:" + key, "voyage", title, detail, p[key] ? "owned" : "missing",
      null, p[key] ? "已完成" : "未完成"));
  }
  for (const { Name, Data } of p.QuestCompletionData?.savedData ?? []) {
    if (!/\bBay\b|^Giant Gull Hunt|^Retrieve Fishing Hooks$|^Obtain Lightning Shield$/.test(Name)) continue;
    rows.push(addRow("sea-quest:" + Name, "voyage", Name === "Bay Linecaster" ? "投线器 · 钓鱼委托" : Name,
      "任务阶段 · " + Name, Data.IsCompleted ? "owned" : "missing", null,
      Data.IsCompleted ? "已完成" : Data.IsAccepted ? "进行中" : "未接受"));
  }
  return rows;
}

export function inspect(save) {
  const p = save.playerData;
  const marks = markMap(save);
  return [
    ...abilityCatalog.map(([title, flag, seen, tool, location]) =>
      addRow("ability:" + flag, tool ? "silk-skills" : "abilities", title, location + " · " + flag,
        p[flag] === true ? "owned" : typeof p[flag] === "boolean" ? "missing" : "unknown",
        typeof p[flag] === "boolean" ? { type: "ability", key: flag, seen, tool } : null)),
    ...rowsForTools(p),
    ...rowsForPieces(p, marks),
    ...rowsForMementos(p),
    ...rowsForJournal(p),
    ...rowsForCrests(p),
    ...rowsForMaps(p),
    ...rowsForBellways(p),
    ...rowsForVentrica(p),
    ...rowsForLifts(p, marks),
    ...(seaVersion(p) ? rowsForSea(p) : []),
    ...rowsForInventory(p),
  ];
}

function updateNamed(parent, group, name, defaults, values) {
  const list = (parent[group] ??= { savedData: [] }).savedData;
  const current = list.find(entry => entry.Name === name);
  if (current) Object.assign(current.Data, values);
  else list.push({ Name: name, Data: { ...defaults, ...values } });
}

function giveTool(p, key) {
  updateNamed(p, "Tools", key, { HasBeenSelected: false, AmountLeft: 0 },
    { IsUnlocked: true, IsHidden: false, HasBeenSeen: true });
}

function changeSilkshot(p, version) {
  const keys = new Set(silkshotVersions.map(item => item.key));
  const previous = silkshotVersions.find(item => ownedTool(p, item.key));
  const previousData = previous && named(p.Tools, previous.key);
  const level = Math.max(0, Math.min(4, Math.trunc(p.ToolPouchUpgrades) || 0));
  const charges = Math.max(0, Math.min(previousData?.AmountLeft ?? 0, version.capacity[level]));
  giveTool(p, version.key);
  const replacement = p.Tools.savedData.find(entry => entry.Name === version.key);
  replacement.Data.AmountLeft = charges;
  p.Tools.savedData = p.Tools.savedData.filter(entry => !keys.has(entry.Name) || entry === replacement);

  for (const group of [p.ToolEquips, p.ExtraToolEquips]) {
    for (const { Data } of group?.savedData ?? []) {
      for (const slot of Data?.Slots ?? []) {
        if (keys.has(slot.EquippedTool)) slot.EquippedTool = version.key;
      }
    }
  }
  const broken = named(p.Collectables, "Broken SilkShot");
  if (broken?.Amount > 0) broken.Amount -= 1;
}

function giveMaterial(p, key, count = 1) {
  const units = amount(p, key) + count;
  updateNamed(p, "Collectables", key, { AmountWhileHidden: 0 }, { Amount: units, IsSeenMask: 1 });
}

function completeQuest(p, key) {
  updateNamed(p, "QuestCompletionData", key, { CompletedCount: 0 },
    { HasBeenSeen: true, IsAccepted: true, IsCompleted: true, WasEverCompleted: true });
}

function writeCondition(p, save, marks, condition) {
  const [type, field, key] = condition;
  switch (type) {
    case "bool": {
      const index = JSON.stringify([field, key]);
      const mark = marks.get(index);
      if (mark) mark.Value = true;
      else {
        const created = { SceneName: field, ID: key, Value: true, Mutator: 0 };
        save.sceneData.persistentBools.serializedList.push(created);
        marks.set(index, created);
      }
      break;
    }
    case "flag":
      p[field] = true;
      if (field === "CaravanLechReturnedToCaravan") p.CaravanLechSaved = true;
      if (field === "tamedGiantFlea") p.uncagedGiantFlea = true;
      break;
    case "quest": completeQuest(p, field); break;
    case "min": p[field] = Math.max(p[field] ?? 0, key); break;
    case "visited": (p.scenesVisited ??= []).push(field); break;
    case "any": writeCondition(p, save, marks, field[0] === "quest" && act(p) < 3 ? field : key); break;
  }
}

function applyPiece(save, marks, operation) {
  const p = save.playerData;
  const { kind, condition } = operation;
  if (hasCondition(p, marks, condition)) return null;
  const source = condition[0] === "any" && condition[1][0] === "quest" && act(p) < 3 ? condition[1] : condition;
  writeCondition(p, save, marks, condition);
  if (kind === "mask-shard") {
    const total = Math.min(20, Math.max(0, p.maxHealthBase - 5) * 4 + p.heartPieces + 1);
    const base = 5 + Math.floor(total / 4);
    if (base > p.maxHealthBase) {
      const difference = base - p.maxHealthBase;
      p.maxHealthBase = base;
      p.maxHealth += difference;
      p.health = Math.min(p.maxHealth, p.health + difference);
      if (typeof p.prevHealth === "number") p.prevHealth = Math.min(p.maxHealth, p.prevHealth + difference);
    }
    p.heartPieces = total % 4;
    return "生命上限 " + p.maxHealthBase + " · 当前碎片 " + p.heartPieces + "/4"
      + (source[0] === "quest" ? " · 奖励任务记为已领取" : "");
  }
  if (kind === "spool-fragment") {
    const total = Math.min(18, Math.max(0, p.silkMax - 9) * 2 + p.silkSpoolParts + 1);
    p.silkMax = 9 + Math.floor(total / 2);
    p.silkSpoolParts = total % 2;
    return "丝量上限 " + p.silkMax + " · 当前碎片 " + p.silkSpoolParts + "/2"
      + (source[0] === "quest" ? " · 奖励任务记为已领取" : "");
  }
  if (kind === "tool-pouch") p.ToolPouchUpgrades = Math.min(4, (p.ToolPouchUpgrades ?? 0) + 1);
  if (kind === "crafting-kit") p.ToolKitUpgrades = Math.min(4, (p.ToolKitUpgrades ?? 0) + 1);
  if (kind === "silk-heart") p.silkRegenMax = Math.min(3, (p.silkRegenMax ?? 0) + 1);
  if (kind === "needle") {
    p.InvNailHasNew = true;
    return "针强化至 " + p.nailUpgrades + " / 4";
  }
  if (materialKeys[kind]) {
    giveMaterial(p, materialKeys[kind]);
    return "背包 " + amount(p, materialKeys[kind]) + " 个"
      + (source[0] === "quest" ? " · 奖励任务记为已领取" : "");
  }
  return null;
}

function grantMemento(p, operation) {
  if (operation.flag) p[operation.flag] = true;
  if (!hasMemento(p, operation.key)) giveMaterial(p, operation.key);
}

function grantCrest(p, operation) {
  updateNamed(p, "ToolEquips", operation.key,
    { Slots: operation.baseSlots.map(unlocked => ({ IsUnlocked: Boolean(unlocked) })) },
    { IsUnlocked: true, DisplayNewIndicator: true });
}

function unlockSeafarer(p, evolved) {
  const [key, , baseSlots] = seafarer;
  if (!equippedCrest(p, key)?.IsUnlocked) grantCrest(p, { key, baseSlots });
  if (!evolved) return;
  const slots = equippedCrest(p, "Seafarer_v2")?.Slots ?? equippedCrest(p, key).Slots;
  updateNamed(p, "ToolEquips", "Seafarer_v2", { DisplayNewIndicator: true },
    { IsUnlocked: true, Slots: structuredClone(slots) });
  p.upgradedSeafarerCrest = true;
}

function equipCrest(p, target) {
  const current = p.CurrentCrestID || "Hunter";
  const hunterLevel = hunterStages.findIndex(([key]) => key === target);
  if (seaStages.some(([key]) => key === target)) {
    unlockSeafarer(p, target === "Seafarer_v2");
  } else if (hunterLevel < 0) {
    const [, , baseSlots] = crests.find(([key]) => key === target);
    if (!equippedCrest(p, target)?.IsUnlocked) grantCrest(p, { key: target, baseSlots });
  } else {
    const baseSlots = crests[0][2];
    for (let i = 0; i <= hunterLevel; i++) {
      const key = hunterStages[i][0];
      const crest = equippedCrest(p, key);
      if (crest?.IsUnlocked && Array.isArray(crest.Slots)) continue;
      const parent = i > 0 ? equippedCrest(p, hunterStages[i - 1][0]) : null;
      const slots = crest?.Slots ?? parent?.Slots ?? baseSlots.map(unlocked => ({ IsUnlocked: Boolean(unlocked) }));
      updateNamed(p, "ToolEquips", key, {},
        { IsUnlocked: true, Slots: structuredClone(slots), DisplayNewIndicator: key !== target });
    }
  }
  const crest = equippedCrest(p, target);
  const extra = new Set((p.ExtraToolEquips?.savedData ?? []).map(entry => entry.Data?.EquippedTool).filter(Boolean));
  for (const slot of crest?.Slots ?? []) {
    if (extra.has(slot.EquippedTool)) slot.EquippedTool = "";
  }
  if (crest) crest.DisplayNewIndicator = false;
  p.PreviousCrestID = current;
  p.CurrentCrestID = target;
  if ("IsCurrentCrestTemp" in p) p.IsCurrentCrestTemp = false;
}

function grantMapQuill(p) {
  p.hasQuill = true;
  if (![1, 2, 3].includes(p.QuillState)) p.QuillState = 1;
}

function fleaRewardEligible(p, milestone, count) {
  if (count < milestone) return false;
  if (milestone === 5) return questDone(p, "Save the Fleas");
  if (milestone === 12) return p.CaravanTroupeLocation >= 2 && p.defeatedLastJudge;
  if (milestone === 22) return p.CaravanTroupeLocation >= 3 && p.SeenFleatopiaEmpty;
  if (milestone === 30) return p.CaravanTroupeLocation >= 3 && act(p) >= 3;
  return false;
}

export function prepareEdit(original, selected, keepRewards = true) {
  const save = structuredClone(original);
  const changes = [];
  const deferred = [];
  if (!canEdit(original)) return { save, changes, deferred };
  const rows = inspect(original);
  const chosen = rows.filter(row => {
    if (!row.operation || !selected.has(row.id)) return false;
    if (row.operation.type === "equip-crest") {
      const target = selected.get?.(row.id);
      return target !== row.operation.current && row.operation.options.some(crest => crest.key === target);
    }
    if (row.operation.type === "silkshot") {
      return row.operation.options.some(version => version.key === selected.get?.(row.id));
    }
    return row.state === "missing";
  });
  const p = save.playerData;
  const marks = markMap(save);
  const didFleas = chosen.some(row => row.operation.kind === "flea");
  const didJournal = chosen.some(row => row.operation.type === "journal");
  const rewardHunter = rows.find(row => row.id === "memento:Hunter Memento");
  const queue = chosen.filter(row => !row.operation.fleaReward && row.id !== rewardHunter?.id);
  const deferredRow = (title, detail) => deferred.push({ title, detail });
  const changed = (title, detail = "已写入") => changes.push({ title, detail });
  const journalRecords = new Map((p.EnemyJournalKillData.list ??= []).map(e => [e.Name, e.Record]));

  for (const row of queue) {
    const op = row.operation;
    switch (op.type) {
      case "piece":
        if (op.reward && keepRewards) {
          const task = op.condition[0] === "any" ? op.condition[1][1] : op.condition[1];
          deferredRow(row.title, "保留在游戏内领取 · " + task);
          continue;
        }
        changed(row.title, applyPiece(save, marks, op) ?? (op.reward && op.condition[0] === "quest"
          ? "将关联奖励任务记为已领取 · " + op.condition[1] : undefined));
        break;
      case "ability":
        p[op.key] = true;
        if (op.seen) p[op.seen] = true;
        if (op.tool) {
          p.hasSilkSpecial = true;
          giveTool(p, op.tool);
        }
        changed(row.title);
        break;
      case "tool": giveTool(p, op.key); changed(row.title, "已解锁 · 消耗型工具可在长椅补充"); break;
      case "silkshot": {
        const version = op.options.find(item => item.key === selected.get(row.id));
        changeSilkshot(p, version);
        changed(row.title, "修复版本 · " + version.label + " · " + version.location);
        break;
      }
      case "memento": grantMemento(p, op); changed(row.title, "已获得 · 可在钟居陈列"); break;
      case "journal": {
        let record = journalRecords.get(op.key);
        if (!record) {
          record = { Kills: 0, HasBeenSeen: true };
          p.EnemyJournalKillData.list.push({ Name: op.key, Record: record });
          journalRecords.set(op.key, record);
        }
        record.Kills = Math.max(record.Kills ?? 0, op.target ?? 1);
        record.HasBeenSeen = true;
        p.hasJournal = true;
        changed(row.title, op.target === null ? "调查记录已补齐" : "图鉴记录 " + record.Kills + " 次");
        break;
      }
      case "crest": grantCrest(p, op); changed(row.title); break;
      case "sea-upgrade":
        unlockSeafarer(p, true);
        changed(row.title, "已解锁远航者的两个阶段");
        break;
      case "reelbug":
        updateNamed(p, "Collectables", op.key, { AmountWhileHidden: 0, IsSeenMask: 0 }, { Amount: 1 });
        changed(row.title, "已放入背包 1 只 · 请在庄园交付");
        break;
      case "equip-crest": {
        const target = op.options.find(option => option.key === selected.get(row.id));
        equipCrest(p, target.key);
        changed("装备纹章", target.label + (target.unlocked ? " · 读档时装备" : " · 解锁并装备"));
        break;
      }
      case "area-map":
        p[op.key] = true;
        changed(row.title, "已取得区域地图");
        break;
      case "map-quill":
        grantMapQuill(p);
        changed(row.title, "已取得羽毛笔");
        break;
      case "map-rooms":
        grantMapQuill(p);
        p.mapAllRooms = true;
        changed(row.title, "已开启当前章节的全房间显示，保留原探索记录");
        break;
      case "station":
        p[op.key] = true;
        changed(row.title, "已开通快速旅行");
        break;
      case "lift":
        writeCondition(p, save, marks, op.condition);
        changed(row.title, "已解锁电梯");
        break;
      case "slot": {
        const slot = equippedCrest(p, op.key)?.Slots?.[op.index];
        if (!slot || amount(p, materialKeys["memory-locket"]) < 1) {
          deferredRow(row.title, "需要 1 个可用的忆境纪念盒");
          continue;
        }
        grantSlot(p, slot);
        if (seaStages.some(([key]) => key === op.key)) {
          for (const [key] of seaStages) {
            const paired = equippedCrest(p, key)?.Slots?.[op.index];
            if (paired) paired.IsUnlocked = true;
          }
        }
        changed(row.title, "消耗 1 个忆境纪念盒");
        break;
      }
    }
  }

  if (didFleas || chosen.some(row => row.operation.fleaReward)) {
    const count = pieces.filter(([kind, , condition]) => kind === "flea" && hasCondition(p, marks, condition)).length;
    for (const row of rows.filter(r => r.state === "missing" && r.operation?.fleaReward
      && (selected.has(r.id) || didFleas && r.operation.fleaReward <= count))) {
      const op = row.operation;
      if (keepRewards) {
        deferredRow(row.title, "保留在游戏内领取 · 跳蚤商队");
      } else if (fleaRewardEligible(p, op.fleaReward, count)) {
        if (op.type === "tool") giveTool(p, op.key);
        else applyPiece(save, marks, op);
        changed(row.title, "已发放 · 跳蚤商队奖励");
      } else {
        deferredRow(row.title, "需满足商队所在停靠点或章节条件 · " + op.fleaReward + " 只");
      }
    }
  }

  const hunterSelected = rewardHunter?.state === "missing" && selected.has(rewardHunter.id);
  if (didJournal || hunterSelected) {
    const relevant = journalFor(p).filter(entry => !entry[3] || steelSoul(p));
    const known = relevant.filter(entry => journalRecords.has(entry[0])).length;
    const complete = relevant.filter(entry => !entry[4]).every(entry => {
      const record = journalRecords.get(entry[0]);
      const target = expectedKills(p, entry);
      return record && (target === null || record.Kills >= target);
    });
    if (known >= 100 && !questDone(p, "Journal") && didJournal) {
      if (keepRewards) deferredRow("猎人图鉴 · 工具袋", "保留在游戏内领取 · Nuu 的百项奖励");
      else {
        completeQuest(p, "Journal");
        p.ToolPouchUpgrades = Math.min(4, (p.ToolPouchUpgrades ?? 0) + 1);
        changed("猎人图鉴 · 工具袋", "已发放 · Nuu 的百项奖励");
      }
    }
    if (!hasMemento(p, "Hunter Memento")) {
      if (keepRewards) deferredRow("猎人忆痕", "保留在游戏内领取 · 找 Nuu");
      else if (complete || hunterSelected) {
        grantMemento(p, rewardHunter.operation);
        changed("猎人忆痕", complete ? "已发放 · 图鉴奖励" : "已获得 · 由忆痕清单直接发放");
      } else {
        deferredRow("猎人忆痕", "图鉴必需条目的笔记尚未补齐");
      }
    }
  }
  return { save, changes, deferred };
}

function grantSlot(p, slot) {
  slot.IsUnlocked = true;
  giveMaterial(p, materialKeys["memory-locket"], -1);
}

export function overview(save, rows) {
  const p = save.playerData;
  const sec = Math.max(0, Math.floor(p.playTime || 0));
  const time = Math.floor(sec / 3600) + ":" + String(Math.floor(sec / 60) % 60).padStart(2, "0");
  const locketTotal = rows.filter(r => r.category === "memory-locket" && r.state === "owned").length;
  return {
    version: p.version,
    mode: steelSoul(p) ? "钢铁之魂" : "经典模式",
    chapter: act(p),
    time,
    completion: typeof p.completionPercentage === "number" ? p.completionPercentage + "%" : "暂无",
    masks: p.maxHealthBase,
    lockets: amount(p, materialKeys["memory-locket"]),
    locketTotal,
  };
}
