function vint(bytes, offset, identifier = false) {
  const first = bytes[offset];
  if (!first) return null;
  const length = Math.clz32(first) - 23;
  if (length < 1 || length > (identifier ? 4 : 8) || offset + length > bytes.length) return null;
  const marker = 1 << (8 - length);
  let value = BigInt(identifier ? first : first & (marker - 1));
  for (let index = offset + 1; index < offset + length; index++) value = (value << 8n) | BigInt(bytes[index]);
  const unknown = !identifier && value === (1n << BigInt(7 * length)) - 1n;
  return { length, value: unknown ? null : Number(value) };
}

function element(bytes, offset) {
  const id = vint(bytes, offset, true);
  if (!id) return null;
  const size = vint(bytes, offset + id.length);
  if (!size) return null;
  const start = offset + id.length + size.length;
  if (size.value !== null && !Number.isSafeInteger(start + size.value)) return null;
  return { id: id.value, start, end: size.value === null ? null : start + size.value, codeLength: id.length };
}

function encodedSize(value) {
  let length = 1;
  while (value >= 2 ** (7 * length) - 1) length++;
  const bytes = new Uint8Array(length);
  for (let index = length - 1; index >= 0; index--) {
    bytes[index] = value % 256;
    value = Math.floor(value / 256);
  }
  bytes[0] |= 1 << (8 - length);
  return bytes;
}

export async function fillWebmDuration(blob, milliseconds) {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) return blob;
  const bytes = new Uint8Array(await blob.slice(0, 65536).arrayBuffer());
  const header = element(bytes, 0);
  const segment = header?.end != null ? element(bytes, header.end) : null;
  if (header?.id !== 0x1a45dfa3 || segment?.id !== 0x18538067 || segment.end !== null) return blob;
  let info;
  for (let offset = segment.start; offset < bytes.length;) {
    const child = element(bytes, offset);
    if (!child || child.id === 0x114d9b74 || child.id === 0xbf) return blob;
    if (child.id === 0x1f43b675) break;
    if (child.end === null || child.end > bytes.length) return blob;
    if (child.id === 0x1549a966) info = { ...child, offset };
    offset = child.end;
  }
  if (!info) return blob;
  let scale = 1000000;
  for (let offset = info.start; offset < info.end;) {
    const field = element(bytes, offset);
    if (!field || field.end === null || field.end > info.end || field.id === 0x4489 || field.id === 0xbf) return blob;
    if (field.id === 0x2ad7b1) {
      scale = 0;
      for (let index = field.start; index < field.end; index++) scale = scale * 256 + bytes[index];
    }
    offset = field.end;
  }
  if (!Number.isSafeInteger(scale) || scale < 1) return blob;
  const duration = new Uint8Array([0x44, 0x89, 0x88, 0, 0, 0, 0, 0, 0, 0, 0]);
  new DataView(duration.buffer).setFloat64(3, milliseconds * 1000000 / scale);
  return new Blob([
    blob.slice(0, info.offset + info.codeLength), encodedSize(info.end - info.start + duration.length),
    blob.slice(info.start, info.end), duration, blob.slice(info.end),
  ], { type: blob.type });
}
