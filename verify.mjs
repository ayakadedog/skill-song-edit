import assert from "node:assert/strict";
import { createDecipheriv } from "node:crypto";
import { readFile } from "node:fs/promises";
import { readSave, writeSave } from "./dist/codec.mjs";
import { makeGuide } from "./dist/atlas.mjs";
import { atlasRooms, pickupPoints, waterPoints, fishIndex } from "./dist/atlas-data.mjs";
import { canEdit, completionBreakdown, inspect, prepareEdit } from "./dist/model.mjs";

const input = process.argv[2];
if (!input) throw new Error("Run with a path to the read-only user1.dat test sample.");
const bytes = await readFile(input);
const original = readSave(bytes);
const rows = inspect(original);
const originalGuide = makeGuide(rows, original.playerData);
assert.equal(originalGuide.get("tool:silkshot").spots.length, 3);
assert(!originalGuide.has("tool:Deep Pearl"));
assert(![...originalGuide.values()].some(e => e.fish));
for (const [scene, x, y] of [...waterPoints, ...Object.values(pickupPoints).flat()]) {
  assert(atlasRooms[scene], scene);
  assert(Number.isFinite(x) && Number.isFinite(y));
}
assert.equal(waterPoints.length, 161);
assert.equal(Object.keys(fishIndex).length, 60);
const atlasSample = structuredClone(original);
atlasSample.playerData.version = "1.1.33339";
const atlasRows = inspect(atlasSample);
const testGuide = makeGuide(atlasRows, atlasSample.playerData);
const mappedKinds = new Set(["tools", "mask-shard", "spool-fragment", "memory-locket", "needle",
  "flea", "upgrades", "abilities", "silk-skills", "mementos", "reelbugs"]);
for (const row of atlasRows.filter(r => mappedKinds.has(r.category))) {
  assert(testGuide.get(row.id)?.spots.length, row.id);
}
const fishEntries = [...testGuide.values()].filter(e => e.fish);
assert.equal(fishEntries.length, 60);
assert.equal(fishEntries.filter(e => e.summary.includes("仅限生命血")).length, 5);
assert.equal(fishEntries.filter(e => e.summary.includes("仅限熔岩")).length, 8);
assert.equal(fishEntries.filter(e => e.summary.includes("更快咬钩")).length, 11);
assert.equal(fishEntries.filter(e => e.summary.includes("更慢咬钩")).length, 1);
assert(testGuide.get("fish:Reelbug Blue Prawn").search.includes("深海珍珠"));
assert(testGuide.get("fish:Reelbug Bone Worm Tiny").spots.some(s => s.note === "普通鱼饵"));
assert(testGuide.get("fish:Reelbug Bone Worm Tiny").spots.some(s => s.note === "熔岩鱼饵"));
const unlocked = makeGuide(atlasRows, { ...atlasSample.playerData, hasLavaLure: true, HasLocketLure: true });
assert(unlocked.get("fish:Reelbug Blue Prawn").tips.includes("已获得生命血鱼饵。"));
assert(unlocked.get("fish:Reelbug Bone Worm").tips.includes("已获得熔岩鱼饵。"));
console.log("Passed pickup map coverage, water coordinates, bait requirements and tool preferences.");
const select = fn => new Set(rows.filter(row => row.state === "missing" && row.operation && fn(row)).map(row => row.id));

const owned = (save, category) => inspect(save)
  .filter(row => row.category === category && row.state === "owned").length;
const encodeCheck = save => {
  const packed = writeSave(save);
  let offset = 22;
  while (packed[offset++] & 128) { /* Advance past the length field. */ }
  const cipher = Buffer.from(Buffer.from(packed.subarray(offset, -1)).toString("ascii"), "base64");
  const decrypt = createDecipheriv("aes-256-ecb", Buffer.from("UKu52ePUBwetZ9wNX88o54dnfKRu0T1l"), null);
  const decoded = Buffer.concat([decrypt.update(cipher), decrypt.final()]).toString("utf8");
  assert.deepEqual(JSON.parse(decoded), save);
  assert.deepEqual(readSave(packed), save);
};

assert(canEdit(original));
assert.equal(original.playerData.completionPercentage, 53);
assert.equal(completionBreakdown(original).score, 53);
const scoreSample = structuredClone(original);
const player = scoreSample.playerData;
player.heartPieces = 3;
player.silkSpoolParts = 1;
assert.equal(completionBreakdown(scoreSample).score, 53);
player.version = "1.1.33339";
const seaSelection = new Set(inspect(scoreSample).filter(row => row.operation?.seaPoint).map(row => row.id));
const seaResult = prepareEdit(scoreSample, seaSelection).save;
assert.equal(completionBreakdown(seaResult).sea, 7);
assert.equal(completionBreakdown(seaResult).score, 60);
assert.equal(seaResult.playerData.completionPercentage, 53);
assert.equal(owned(original, "flea"), 15);
assert.equal(owned(original, "mask-shard"), 5);
assert.equal(owned(original, "memory-locket"), 7);
assert.throws(() => readSave(bytes.subarray(0, -1)));
assert.throws(() => readSave(Uint8Array.of(1, 2, 3)));
encodeCheck(original);

const single = select(row => row.id === "piece:mask-shard:2");
const shard = prepareEdit(original, single);
assert.equal(shard.changes.length, 1);
assert.equal(shard.save.playerData.heartPieces, original.playerData.heartPieces + 1);
assert.equal(owned(shard.save, "mask-shard"), 6);
assert.equal(prepareEdit(shard.save, single).changes.length, 0);
encodeCheck(shard.save);

const shotId = "tool:silkshot";
const silkshotKeys = ["WebShot Forge", "WebShot Architect", "WebShot Weaver"];
const savedSilkshots = save => save.playerData.Tools.savedData.filter(tool => silkshotKeys.includes(tool.Name));
const shotBase = structuredClone(original);
shotBase.playerData.Tools.savedData = shotBase.playerData.Tools.savedData.filter(tool => !silkshotKeys.includes(tool.Name));
const toolBatch = select(row => row.category === "tools");
assert.equal(savedSilkshots(prepareEdit(shotBase, toolBatch).save).length, 0);
for (const key of silkshotKeys) {
  const updated = prepareEdit(shotBase, new Map([[shotId, key]]));
  assert.deepEqual(savedSilkshots(updated.save).map(tool => tool.Name), [key]);
  assert.equal(prepareEdit(updated.save, new Map([[shotId, key]])).changes.length, 0);
  encodeCheck(updated.save);
}
assert.equal(prepareEdit(shotBase, new Map([[shotId, "another tool"]])).changes.length, 0);
const equippedForge = prepareEdit(shotBase, new Map([[shotId, "WebShot Forge"]])).save;
savedSilkshots(equippedForge)[0].Data.AmountLeft = 20;
const forgeSlots = equippedForge.playerData.ToolEquips.savedData[0].Data.Slots;
forgeSlots[0].EquippedTool = "WebShot Forge";
equippedForge.playerData.Collectables.savedData.push({
  Name: "Broken SilkShot", Data: { Amount: 1, IsSeenMask: 1, AmountWhileHidden: 0 },
});
const swapped = prepareEdit(equippedForge, new Map([[shotId, "WebShot Weaver"]])).save;
assert.deepEqual(savedSilkshots(swapped).map(tool => tool.Name), ["WebShot Weaver"]);
assert.equal(savedSilkshots(swapped)[0].Data.AmountLeft, 8 + 2 * swapped.playerData.ToolPouchUpgrades);
assert.equal(swapped.playerData.ToolEquips.savedData[0].Data.Slots[0].EquippedTool, "WebShot Weaver");
assert.equal(swapped.playerData.Collectables.savedData.find(item => item.Name === "Broken SilkShot").Data.Amount, 0);
assert.equal(swapped.playerData.geo, equippedForge.playerData.geo);

const mapRows = rows.filter(row => row.category === "maps");
const areaRows = mapRows.filter(row => row.operation.type === "area-map");
assert.equal(areaRows.length, 28);
assert.equal(new Set(areaRows.map(row => row.operation.key)).size, 28);
assert.equal(areaRows.filter(row => row.state === "owned").length, 17);
const areaIds = new Set(areaRows.map(row => row.id));
const justAreas = prepareEdit(original, areaIds).save;
assert(areaRows.every(row => justAreas.playerData[row.operation.key]));
assert.equal(justAreas.playerData.mapAllRooms, original.playerData.mapAllRooms);
assert.equal(justAreas.playerData.QuillState, original.playerData.QuillState);
const allMapIds = new Set(mapRows.map(row => row.id));
const mapComplete = prepareEdit(original, allMapIds).save;
assert(inspect(mapComplete).filter(row => row.category === "maps").every(row => row.state === "owned"));
assert.deepEqual(mapComplete, {
  ...justAreas,
  playerData: { ...justAreas.playerData, mapAllRooms: true },
});
assert.equal(prepareEdit(mapComplete, allMapIds).changes.length, 0);
encodeCheck(mapComplete);
const noQuill = structuredClone(original);
Object.assign(noQuill.playerData, { hasQuill: false, QuillState: 0 });
const display = prepareEdit(noQuill, new Set(["map:all-rooms"])).save;
assert.equal(display.playerData.hasQuill, true);
assert.equal(display.playerData.QuillState, 1);
assert.equal(display.playerData.mapAllRooms, true);
assert.deepEqual(display.playerData.scenesVisited, noQuill.playerData.scenesVisited);
assert.deepEqual(display.playerData.scenesMapped, noQuill.playerData.scenesMapped);

const bellways = rows.filter(row => row.category === "bellways");
assert.equal(bellways.length, 12);
assert.equal(bellways.filter(row => row.state === "owned").length, 10);
assert.deepEqual(new Set(bellways.filter(row => row.state === "missing").map(row => row.operation.key)),
  new Set(["UnlockedShadowStation", "UnlockedAqueductStation"]));
const bellwayIds = new Set(bellways.map(row => row.id));
const opened = prepareEdit(original, bellwayIds);
assert.equal(opened.changes.length, 2);
assert.deepEqual(opened.save, {
  ...original,
  playerData: { ...original.playerData, UnlockedShadowStation: true, UnlockedAqueductStation: true },
});
assert.equal(inspect(opened.save).filter(row => row.category === "bellways" && row.state === "owned").length, 12);
assert.equal(prepareEdit(opened.save, bellwayIds).changes.length, 0);
encodeCheck(opened.save);
const noBellBeast = structuredClone(original);
Object.assign(noBellBeast.playerData, { UnlockedFastTravel: false, defeatedBellBeast: false });
assert.equal(prepareEdit(noBellBeast, bellwayIds).changes.length, 0);

const tubeRows = rows.filter(row => row.category === "ventrica");
const tubeIds = new Set(tubeRows.map(row => row.id));
assert.equal(tubeRows.length, 7);
assert.equal(owned(original, "ventrica"), 4);
assert.equal(tubeRows.find(row => row.id === "tube:hub").operation, null);
const tubesOpened = prepareEdit(original, tubeIds);
assert.equal(tubesOpened.changes.length, 3);
assert.equal(owned(tubesOpened.save, "ventrica"), 7);
assert.deepEqual(tubesOpened.save, {
  ...original,
  playerData: { ...original.playerData, UnlockedArboriumTube: true, UnlockedHangTube: true, UnlockedSongTube: true },
});
assert.equal(prepareEdit(tubesOpened.save, tubeIds).changes.length, 0);
encodeCheck(tubesOpened.save);

const beforeCitadel = structuredClone(original);
for (const row of tubeRows.slice(1)) beforeCitadel.playerData[row.id.slice("tube:".length)] = false;
Object.assign(beforeCitadel.playerData, { visitedCitadel: false, visitedUnderstore: false });
beforeCitadel.playerData.scenesVisited = beforeCitadel.playerData.scenesVisited.filter(scene => scene !== "Tube_Hub");
assert.equal(owned(beforeCitadel, "ventrica"), 0);
assert.equal(prepareEdit(beforeCitadel, tubeIds).changes.length, 0);
beforeCitadel.playerData.visitedUnderstore = true;
const firstTube = prepareEdit(beforeCitadel, new Set(["tube:UnlockedUnderTube"]));
assert.equal(firstTube.changes.length, 1);
assert.equal(owned(firstTube.save, "ventrica"), 2);

const sampleWithLockedLifts = structuredClone(original);
const persistent = sampleWithLockedLifts.sceneData.persistentBools.serializedList;
const liftInGreymoor = persistent.find(mark => mark.SceneName === "Greymoor_03"
  && mark.ID === "Hornet_cage_rect_lift_greymoor");
liftInGreymoor.Value = false;
sampleWithLockedLifts.playerData.scenesVisited.push("Weave_12");
const selectedLifts = new Set(["lift:Greymoor_03", "lift:Weave_12", "lift:Shadow_Weavehome",
  "lift:cradle", "lift:grand-gate"]);
const liftsOpened = prepareEdit(sampleWithLockedLifts, selectedLifts);
assert.equal(liftsOpened.changes.length, 2);
assert.deepEqual(liftsOpened.save.playerData, sampleWithLockedLifts.playerData);
assert.deepEqual(liftsOpened.save.sceneData.persistentInts, original.sceneData.persistentInts);
const expectedLifts = structuredClone(sampleWithLockedLifts);
const expectedMarks = expectedLifts.sceneData.persistentBools.serializedList;
expectedMarks[persistent.indexOf(liftInGreymoor)].Value = true;
expectedMarks.push({ SceneName: "Weave_12", ID: "weaver_lift_power_chamber", Value: true, Mutator: 0 });
assert.deepEqual(liftsOpened.save, expectedLifts);
assert.equal(prepareEdit(liftsOpened.save, selectedLifts).changes.length, 0);
encodeCheck(liftsOpened.save);

const beforeCradle = structuredClone(original);
Object.assign(beforeCradle.playerData, {
  act2Started: true, HasMelodyArchitect: true, HasMelodyLibrarian: true, HasMelodyConductor: true,
});
const cradleLift = new Set(["lift:cradle"]);
const cradleOpened = prepareEdit(beforeCradle, cradleLift);
assert.equal(cradleOpened.changes.length, 1);
assert.deepEqual(cradleOpened.save, {
  ...beforeCradle, playerData: { ...beforeCradle.playerData, UnlockedMelodyLift: true },
});
beforeCradle.playerData.act3_wokeUp = true;
assert.equal(prepareEdit(beforeCradle, cradleLift).changes.length, 0);

const equipId = "crest:equipped";
const findCrest = (save, id) => save.playerData.ToolEquips.savedData.find(entry => entry.Name === id)?.Data;
const crestIds = ["Hunter", "Hunter_v2", "Hunter_v3", "Reaper", "Wanderer", "Warrior", "Witch", "Toolmaster", "Spell"];
for (const id of crestIds) {
  const updated = prepareEdit(original, new Map([[equipId, id]]));
  assert.equal(updated.save.playerData.CurrentCrestID, id);
  assert(findCrest(updated.save, id)?.IsUnlocked);
  if (id !== "Hunter") assert.equal(updated.save.playerData.PreviousCrestID, "Hunter");
  assert.deepEqual(updated.save.playerData.scenesVisited, original.playerData.scenesVisited);
  encodeCheck(updated.save);
}
const evolved = prepareEdit(original, new Map([[equipId, "Hunter_v3"]])).save;
assert(findCrest(evolved, "Hunter_v2")?.IsUnlocked);
assert.deepEqual(findCrest(evolved, "Hunter_v3").Slots, findCrest(original, "Hunter").Slots);
const downgraded = prepareEdit(evolved, new Map([[equipId, "Hunter_v2"]])).save;
assert.equal(downgraded.playerData.CurrentCrestID, "Hunter_v2");
assert(findCrest(downgraded, "Hunter_v3")?.IsUnlocked);
const special = structuredClone(original);
special.playerData.CurrentCrestID = "Cursed";
assert.equal(prepareEdit(special, new Map([[equipId, "Warrior"]])).changes.length, 0);
const crestBatch = new Set(rows.filter(row => row.category === "crests" && row.operation?.type !== "equip-crest").map(row => row.id));
assert.equal(prepareEdit(original, crestBatch).save.playerData.CurrentCrestID, "Hunter");

const chosen = select(row => ["flea", "journal", "mementos"].includes(row.category));
const held = prepareEdit(original, chosen);
const claimed = prepareEdit(original, chosen, false);
assert.equal(owned(held.save, "flea"), 30);
assert.equal(owned(held.save, "journal"), 236);
assert.equal(owned(held.save, "mementos"), 6);
assert.equal(held.save.playerData.nuuMementoAwarded, false);
assert(held.deferred.some(row => row.title === "猎人忆痕"));
assert.equal(owned(claimed.save, "mementos"), 7);
assert.equal(claimed.save.playerData.nuuMementoAwarded, true);
assert.equal(claimed.changes.filter(row => row.title === "猎人忆痕").length, 1);
assert.equal(prepareEdit(claimed.save, chosen, false).changes.length, 0);
for (const key of ["defeatedLaceTower", "CompletedRedMemory", "CompletedEndings", "respawnScene", "CaravanTroupeLocation"]) {
  assert.deepEqual(held.save.playerData[key], original.playerData[key]);
  assert.deepEqual(claimed.save.playerData[key], original.playerData[key]);
}
encodeCheck(held.save);
encodeCheck(claimed.save);

const upgrade = prepareEdit(original, select(row => row.category === "needle"));
assert.equal(upgrade.save.playerData.nailUpgrades, 4);
assert.equal(owned(upgrade.save, "needle"), 4);
const maskBatch = prepareEdit(original, select(row => row.category === "mask-shard"), false);
assert.equal(maskBatch.save.playerData.maxHealthBase, 10);
assert.equal(maskBatch.save.playerData.heartPieces, 0);
assert.equal(owned(maskBatch.save, "mask-shard"), 20);

const moved = structuredClone(original);
Object.assign(moved.playerData, { act3_wokeUp: true, SeenFleatopiaEmpty: true, CaravanTroupeLocation: 3 });
const fleaBatch = new Set(inspect(moved).filter(row => row.category === "flea" && row.operation).map(row => row.id));
const caravan = prepareEdit(moved, fleaBatch, false);
const rewards = caravan.changes.filter(row => row.detail.includes("商队奖励"));
assert.equal(rewards.length, 3);
assert.equal(prepareEdit(caravan.save, fleaBatch, false).changes.length, 0);
encodeCheck(caravan.save);

const resolvedHeart = structuredClone(original);
Object.assign(resolvedHeart.playerData, { act3_wokeUp: true, CompletedRedMemory: true,
  CollectedHeartFlower: true, CollectedHeartCoral: true, CollectedHeartHunter: true, CollectedHeartClover: false });
const displayHeart = prepareEdit(resolvedHeart, new Set(["memento:heart"]));
assert.equal(displayHeart.changes[0]?.title, "双生之心");
assert.equal(displayHeart.save.playerData.Collectables.savedData.find(entry => entry.Name === "Clover Heart")?.Data.Amount, 1);
assert.equal(prepareEdit(original, new Set(["memento:heart"])).changes.length, 0);

const steel = structuredClone(original);
steel.playerData.permadeathMode = 1;
assert.equal(inspect(steel).filter(row => row.category === "journal").length, 237);
const other = structuredClone(original);
other.playerData.version = "999.0.0";
assert(!canEdit(other));
assert.equal(prepareEdit(other, chosen, false).changes.length, 0);

assert.deepEqual(await readFile(input), bytes);
assert(!rows.some(row => row.operation?.seaPoint || row.category === "reelbugs"));
assert.equal(prepareEdit(original, new Set(["fish:Reelbug Flit", "tool:Deep Pearl"])).changes.length, 0);

// Optional second sample: the 106% 1.1.33339 profile with the fishing quest accepted.
if (process.argv[3]) {
  const seaBytes = await readFile(process.argv[3]);
  const sea = readSave(seaBytes);
  assert.equal(sea.playerData.version, "1.1.33339");
  assert(canEdit(sea));
  encodeCheck(sea);
  const seaRows = inspect(sea);
  const points = seaRows.filter(row => row.operation?.seaPoint);
  assert.equal(points.length, 7);
  assert.deepEqual(points.filter(row => row.state === "missing").map(row => row.id), ["tool:Deep Pearl"]);
  const finished = prepareEdit(sea, new Set(points.map(row => row.id)));
  assert.equal(finished.changes.length, 1);
  assert.equal(inspect(finished.save).filter(row => row.operation?.seaPoint && row.state === "owned").length, 7);
  assert.equal(finished.save.playerData.defeatedBlueAngel, false);
  assert.equal(finished.save.playerData.completionPercentage, 106);
  assert.equal(completionBreakdown(sea).score, 106);
  assert.deepEqual(completionBreakdown(sea).groups.at(-1).missing, ["深海珍珠"]);
  assert.equal(completionBreakdown(finished.save).score, 107);
  const journalIds = new Set(seaRows.filter(row => row.category === "journal").map(row => row.id));
  assert.equal(journalIds.size, 264);
  assert.equal(owned(prepareEdit(sea, journalIds).save, "journal"), 264);
  assert.equal(owned(sea, "memory-locket"), 22);
  assert.equal(seaRows.filter(row => row.operation?.type === "area-map").length, 34);

  const fish = seaRows.filter(row => row.category === "reelbugs");
  const fishIds = new Set(fish.map(row => row.id));
  assert.equal(fishIds.size, 60);
  const fullNet = prepareEdit(sea, fishIds);
  assert.equal(fullNet.changes.length, 60);
  assert.equal(owned(fullNet.save, "reelbugs"), 60);
  assert.equal(prepareEdit(fullNet.save, fishIds).changes.length, 0);
  const expected = structuredClone(sea);
  for (const { operation } of fish) {
    expected.playerData.Collectables.savedData.push({
      Name: operation.key, Data: { Amount: 1, AmountWhileHidden: 0, IsSeenMask: 0 },
    });
  }
  assert.deepEqual(fullNet.save, expected);
  encodeCheck(fullNet.save);

  const partial = structuredClone(sea);
  partial.playerData.ReelbugsDeposited.savedData.push({ Name: fish[0].operation.key, Data: { IsDeposited: true } });
  partial.playerData.Collectables.savedData.push(
    { Name: fish[1].operation.key, Data: { Amount: 3, IsSeenMask: 1 } },
    { Name: fish[2].operation.key, Data: { Amount: 0, IsSeenMask: 1, custom: 7 } });
  const filled = prepareEdit(partial, fishIds, false);
  assert.equal(filled.changes.length, 58);
  const net = filled.save.playerData.Collectables.savedData.filter(item => item.Name.startsWith("Reelbug "));
  assert.equal(net.length, 59);
  assert.equal(net[0].Data.Amount, 3);
  assert.deepEqual(net[1].Data, { Amount: 1, IsSeenMask: 1, custom: 7 });
  assert.deepEqual(filled.save.playerData.ReelbugsDeposited, partial.playerData.ReelbugsDeposited);
  assert.deepEqual(filled.save.playerData.QuestCompletionData, sea.playerData.QuestCompletionData);

  const starter = structuredClone(sea);
  starter.playerData.ToolEquips.savedData = starter.playerData.ToolEquips.savedData.filter(e => !e.Name.startsWith("Seafarer"));
  starter.playerData.upgradedSeafarerCrest = false;
  const evolved = prepareEdit(starter, new Map([["crest:equipped", "Seafarer_v2"]])).save;
  assert.equal(evolved.playerData.CurrentCrestID, "Seafarer_v2");
  assert.equal(evolved.playerData.upgradedSeafarerCrest, true);
  assert.equal(evolved.playerData.ToolEquips.savedData.find(e => e.Name === "Seafarer").Data.Slots.length, 7);
  assert.deepEqual(readSave(seaBytes), sea);
  assert.deepEqual(await readFile(process.argv[3]), seaBytes);
  console.log("Passed Sea of Sorrow version, crest, journal, tool, map and reelbug checks.");
}
console.log("Passed AES/OpenSSL cross-check, save round-trips, shard/needle upgrades, reward and bulk flows, Steel Soul, unknown versions and original file preservation.");
