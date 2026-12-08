const header = Uint8Array.of(0, 1, 0, 0, 0, 255, 255, 255, 255, 1, 0, 0, 0, 0, 0, 0, 0, 6, 1, 0, 0, 0);
const encoder = new TextEncoder();
const utf8 = new TextDecoder("utf-8", { fatal: true });
const ascii = new TextDecoder("ascii", { fatal: true });
const key = encoder.encode("UKu52ePUBwetZ9wNX88o54dnfKRu0T1l");

function timesTwo(value) {
  return ((value << 1) ^ (value & 128 ? 0x11b : 0)) & 255;
}

function multiply(left, right) {
  let product = 0;
  while (right) {
    if (right & 1) product ^= left;
    left = timesTwo(left);
    right >>= 1;
  }
  return product;
}

function rotation(value, amount) {
  return ((value << amount) | (value >>> (8 - amount))) & 255;
}

const forward = new Uint8Array(256);
const inverse = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  let reciprocal = i ? 1 : 0;
  let power = i;
  for (let exponent = 254; exponent; exponent >>= 1) {
    if (exponent & 1) reciprocal = multiply(reciprocal, power);
    power = multiply(power, power);
  }
  const value = reciprocal ^ rotation(reciprocal, 1) ^ rotation(reciprocal, 2)
    ^ rotation(reciprocal, 3) ^ rotation(reciprocal, 4) ^ 0x63;
  forward[i] = value;
  inverse[value] = i;
}
const tables = Object.fromEntries([2, 3, 9, 11, 13, 14].map(factor =>
  [factor, Uint8Array.from({ length: 256 }, (_, value) => multiply(value, factor))]));

const schedule = new Uint8Array(240);
schedule.set(key);
for (let offset = 32, constant = 1; offset < schedule.length; offset += 4) {
  let a = schedule[offset - 4];
  let b = schedule[offset - 3];
  let c = schedule[offset - 2];
  let d = schedule[offset - 1];
  if (offset % 32 === 0) {
    [a, b, c, d] = [forward[b] ^ constant, forward[c], forward[d], forward[a]];
    constant = timesTwo(constant);
  } else if (offset % 32 === 16) {
    [a, b, c, d] = [forward[a], forward[b], forward[c], forward[d]];
  }
  schedule[offset] = schedule[offset - 32] ^ a;
  schedule[offset + 1] = schedule[offset - 31] ^ b;
  schedule[offset + 2] = schedule[offset - 30] ^ c;
  schedule[offset + 3] = schedule[offset - 29] ^ d;
}

function crypt(blocks, decrypt) {
  const box = decrypt ? inverse : forward;
  const [a, b, c, d] = (decrypt ? [14, 11, 13, 9] : [2, 3, 1, 1])
    .map(factor => tables[factor] ?? Uint8Array.from({ length: 256 }, (_, value) => value));
  const result = new Uint8Array(blocks.length);
  const state = new Uint8Array(16);
  const shifted = new Uint8Array(16);
  const direction = decrypt ? -1 : 1;
  const first = decrypt ? 14 : 0;
  for (let offset = 0; offset < blocks.length; offset += 16) {
    for (let i = 0; i < 16; i++) state[i] = blocks[offset + i] ^ schedule[first * 16 + i];
    for (let step = 1; step <= 14; step++) {
      const round = first + step * direction;
      for (let i = 0; i < 16; i++) {
        const row = i % 4;
        const col = i >> 2;
        shifted[i] = box[state[4 * ((col + row * direction + 4) % 4) + row]];
        if (decrypt) shifted[i] ^= schedule[round * 16 + i];
      }
      if (step < 14) {
        for (let col = 0; col < 16; col += 4) {
          for (let row = 0; row < 4; row++) {
            state[col + row] = a[shifted[col + row]] ^ b[shifted[col + (row + 1) % 4]]
              ^ c[shifted[col + (row + 2) % 4]] ^ d[shifted[col + (row + 3) % 4]];
          }
        }
      } else {
        state.set(shifted);
      }
      if (!decrypt) {
        for (let i = 0; i < 16; i++) state[i] ^= schedule[round * 16 + i];
      }
    }
    result.set(state, offset);
  }
  return result;
}

function decodePayload(bytes) {
  if (bytes.length > 16 * 1024 * 1024) throw new Error("存档超过 16 MB。");
  if (bytes.length <= header.length + 2 || !header.every((value, i) => value === bytes[i])) {
    throw new Error("文件头不匹配。请选择《丝之歌》的 PC 槽位 .dat 存档。");
  }
  let offset = header.length;
  let length = 0;
  for (let shift = 0; ; shift += 7) {
    if (shift > 21) throw new Error("存档长度字段无效。");
    const part = bytes[offset++];
    length += (part & 127) * 2 ** shift;
    if (!(part & 128)) break;
  }
  if (offset + length + 1 !== bytes.length || bytes.at(-1) !== 11) {
    throw new Error("存档长度或结束标记无效。");
  }
  const base64 = ascii.decode(bytes.subarray(offset, offset + length));
  const cipher = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
  if (cipher.length === 0 || cipher.length % 16 !== 0) throw new Error("存档加密数据不完整。");
  const plain = crypt(cipher, true);
  const padding = plain.at(-1);
  if (padding < 1 || padding > 16 || !plain.subarray(-padding).every(value => value === padding)) {
    throw new Error("存档解码失败。");
  }
  return utf8.decode(plain.subarray(0, plain.length - padding));
}

export function readSave(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  const json = JSON.parse(decodePayload(bytes));
  if (!json?.playerData || !Array.isArray(json.sceneData?.persistentBools?.serializedList)
    || !json.playerData.EnemyJournalKillData || !Array.isArray(json.playerData.Tools?.savedData)
    || typeof json.playerData.version !== "string") {
    throw new Error("文件可以解码，但不符合《丝之歌》槽位存档结构。");
  }
  return json;
}

export function writeSave(json) {
  const clear = encoder.encode(JSON.stringify(json));
  const padding = 16 - clear.length % 16;
  const padded = new Uint8Array(clear.length + padding);
  padded.set(clear);
  padded.fill(padding, clear.length);
  const cipher = crypt(padded, false);
  let binary = "";
  for (let offset = 0; offset < cipher.length; offset += 16384) {
    binary += String.fromCharCode(...cipher.subarray(offset, offset + 16384));
  }
  const payload = encoder.encode(btoa(binary));
  const size = [];
  let length = payload.length;
  while (length >= 128) {
    size.push((length & 127) | 128);
    length >>>= 7;
  }
  size.push(length);
  const bytes = new Uint8Array(header.length + size.length + payload.length + 1);
  bytes.set(header);
  bytes.set(size, header.length);
  bytes.set(payload, header.length + size.length);
  bytes[bytes.length - 1] = 11;
  return bytes;
}
