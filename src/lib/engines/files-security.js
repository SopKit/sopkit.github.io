import { area, text, number, pick, flag, files, output, pretty, transform, utf, fromUtf, hex, b64, fromB64, bytes, secureRandom } from './common.js';

const requiredFile = values => {
  if (!values?.length) throw new Error('Choose a local file.');
  return values[0];
};
const stem = name => name.replace(/\.[^.]*$/, '');
const extension = name => /\.[^.]+$/.exec(name)?.[0] ?? '';
const safeName = name => name.replace(/[\\/\u0000-\u001f]/g, '_').trim() || 'file';
const zipInput = files('files', 'Choose ZIP archive', '.zip,application/zip');
const multi = files('files', 'Choose local files', '', true);
const passwordField = label => ({ ...text('password', label), type: 'password', required: true });
const sha = async (value, algorithm = 'SHA-256') => hex(await crypto.subtle.digest(algorithm, value));
const zipLibrary = async () => (await import('jszip')).default;
// Keep the format markers stable so exports work across app versions.
const envelope = 'SOPKIT-AES-GCM-1';
const acceptedEnvelopes = new Set([
  'SOPKIT-AES-GCM-1',
  'JELLYKIT-COMMUNITY-AES-GCM-1',
  'JELLYKIT-AES-GCM-1',
]);
const passwordAlphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_+=';
const separator = '-';
const wordlist = [
  'acorn', 'adobe', 'alpine', 'amber', 'anchor', 'apple', 'arch', 'atlas', 'autumn', 'azure', 'bamboo', 'basil', 'beacon', 'birch', 'bison', 'blossom',
  'boulder', 'breeze', 'brick', 'brook', 'brush', 'butter', 'cabin', 'cactus', 'canyon', 'cedar', 'chalk', 'charm', 'cherry', 'chess', 'circle', 'citrus',
  'cliff', 'clover', 'cloud', 'cobalt', 'cocoa', 'comet', 'coral', 'cotton', 'crane', 'creek', 'crisp', 'crown', 'cypress', 'daisy', 'dawn', 'delta',
  'denim', 'desert', 'dew', 'dill', 'dune', 'eagle', 'earth', 'echo', 'ember', 'fern', 'field', 'fiesta', 'finch', 'fir', 'fjord', 'flame', 'flax', 'flint',
  'flora', 'foam', 'fog', 'forest', 'fossil', 'fox', 'frost', 'garden', 'garnet', 'ginger', 'glade', 'globe', 'gold', 'grain', 'granite', 'grape',
  'grass', 'grove', 'harbor', 'harvest', 'haze', 'heron', 'hickory', 'hill', 'holly', 'honey', 'horizon', 'ivy', 'jade', 'jasmine', 'juniper', 'kelp',
  'kite', 'lake', 'larch', 'laurel', 'leaf', 'lemon', 'lichen', 'lilac', 'lily', 'lime', 'linen', 'lodge', 'lotus', 'lupine', 'mango', 'maple',
  'marble', 'marsh', 'meadow', 'mint', 'mist', 'moon', 'moss', 'mountain', 'navy', 'nectar', 'night', 'nutmeg', 'oak', 'oasis', 'oat', 'ocean', 'olive',
  'onyx', 'opal', 'orbit', 'orchard', 'orchid', 'otter', 'owl', 'palm', 'paper', 'peach', 'pearl', 'pecan', 'pepper', 'petal', 'pine', 'plaza',
  'plum', 'pond', 'poppy', 'prairie', 'prism', 'quartz', 'quill', 'rain', 'raven', 'reed', 'reef', 'ridge', 'river', 'robin', 'rose', 'ruby',
  'sage', 'sand', 'satin', 'sea', 'seed', 'shadow', 'shore', 'sierra', 'silver', 'sky', 'slate', 'smoke', 'snow', 'solar', 'sparrow', 'spruce',
  'star', 'stone', 'storm', 'stream', 'summit', 'sun', 'surf', 'swift', 'tamarind', 'teal', 'thistle', 'thorn', 'thrush', 'thunder', 'tide', 'tiger',
  'timber', 'topaz', 'trail', 'tulip', 'tundra', 'vale', 'valley', 'velvet', 'vine', 'violet', 'walnut', 'water', 'wave', 'wheat', 'willow', 'wind',
  'winter', 'wood', 'wren', 'yard', 'zebra', 'zinnia',
];
function randomBytes(length) {
  const size = Number(length);
  if (!Number.isInteger(size) || size < 1 || size > 1024) throw new Error('Enter 1 to 1,024 bytes.');
  return crypto.getRandomValues(new Uint8Array(size));
}
function randomIndex(max) {
  const values = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  do crypto.getRandomValues(values); while (values[0] >= limit);
  return values[0] % max;
}

async function safeDerive(password, salt, usage) {
  if (!password) throw new Error('Enter a password.');
  const material = await crypto.subtle.importKey('raw', utf(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, [usage]);
}
async function encrypt(payload, password, metadata) {
  const salt = randomBytes(16), iv = randomBytes(12);
  const key = await safeDerive(password, salt, 'encrypt');
  const authData = utf(JSON.stringify(metadata));
  const result = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: authData }, key, payload);
  return JSON.stringify({ format: envelope, salt: b64(salt), iv: b64(iv), metadata, ciphertext: b64(result) });
}
async function decrypt(payload, password) {
  let payloadObject;
  try { payloadObject = JSON.parse(payload); } catch { throw new Error('Enter an encrypted result in JSON format.'); }
  if (!acceptedEnvelopes.has(payloadObject?.format)) throw new Error('Unrecognized encryption format.');
  try {
    const { salt, iv, metadata, ciphertext } = payloadObject;
    const saltBytes = fromB64(salt), ivBytes = fromB64(iv);
    if (saltBytes.length !== 16 || ivBytes.length !== 12 || !metadata || typeof metadata !== 'object') throw new Error('Invalid header');
    const key = await safeDerive(password, saltBytes, 'decrypt');
    const value = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBytes, additionalData: utf(JSON.stringify(metadata)) }, key, fromB64(ciphertext));
    return { value, metadata };
  } catch { throw new Error('Decryption failed. Check the password and encrypted input.'); }
}
function tokenParts(value) {
  const segments = value.trim().split('.');
  if (segments.length !== 3 || !segments[0] || !segments[1]) throw new Error('Enter a three-part JWT.');
  const [header, claims, signature] = segments;
  return { header: JSON.parse(fromUtf(fromB64(header))), claims: JSON.parse(fromUtf(fromB64(claims))), signature, input: header + '.' + claims };
}
const jwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzb3BraXQtZXhhbXBsZSIsImxvY2FsIjp0cnVlfQ.SYSe9FcQuanC94C1OOA1Gm70MZHqY9A4DfVOA52TuyI';
const urlB64 = value => b64(value).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '');
const hmacKey = (secret, hash, usage) => {
  if (!secret) throw new Error('Enter a signing secret.');
  return crypto.subtle.importKey('raw', utf(secret), { name: 'HMAC', hash }, false, [usage]);
};

async function sniff(file) {
  const data = new Uint8Array(await file.slice(0, 40).arrayBuffer());
  const marker = hex(data);
  const formats = [
    [/^89504e470d0a1a0a/, 'image/png'], [/^ffd8ff/, 'image/jpeg'], [/^474946383[79]61/, 'image/gif'],
    [/^52494646........57454250/, 'image/webp'], [/^52494646........57415645/, 'audio/wav'],
    [/^255044462d/, 'application/pdf'], [/^504b(?:0304|0506|0708)/, 'ZIP container'],
    [/^1f8b08/, 'application/gzip'], [/^494433|^fff[2-9ab]/, 'audio/mpeg'], [/^664c6143/, 'audio/flac'],
    [/^1a45dfa3/, 'WebM or Matroska'], [/^........66747970/, 'ISO base media file'], [/^4f676753/, 'Ogg media'],
    [/^424d/, 'image/bmp'], [/^0061736d/, 'application/wasm'], [/^7f454c46/, 'ELF executable'],
  ];
  return formats.find(([pattern]) => pattern.test(marker))?.[1] || file.type || 'Unknown binary type';
}
const inspect = async file => ({ name: file.name, size: file.size, displaySize: bytes(file.size), browserType: file.type || 'Unknown', detectedType: await sniff(file), modified: new Date(file.lastModified).toISOString() });
const isZipFile = file => /\.zip$/i.test(file.name) || ['application/zip', 'application/x-zip-compressed'].includes(file.type);
const zipCreate = {
  fields: [multi, text('name', 'Archive name', 'files.zip'), pick('level', 'Compression', ['Normal', 'Store', 'Maximum'])],
  async run({ files, name = 'files.zip', level = 'Normal' }) {
    requiredFile(files);
    const Zip = await zipLibrary();
    const zip = new Zip();
    const names = new Set();
    for (const file of files) {
      let entryName = safeName(file.name);
      const base = stem(entryName), ext = extension(entryName);
      for (let i = 2; names.has(entryName); i++) entryName = `${base}-${i}${ext}`;
      names.add(entryName); zip.file(entryName, file);
    }
    const blob = await zip.generateAsync({ type: 'blob', compression: level === 'Store' ? 'STORE' : 'DEFLATE', compressionOptions: { level: level === 'Maximum' ? 9 : 6 } });
    return [{ name: safeName(name).replace(/\.zip$/i, '') + '.zip', blob }];
  },
};
const zipOpen = extract => ({
  fields: [zipInput, ...(extract ? [text('entry', 'Extract one file path (optional)', '')] : [])],
  async run({ files, entry }) {
    const file = requiredFile(files);
    const Zip = await zipLibrary();
    const zip = await Zip.loadAsync(await file.arrayBuffer());
    const all = Object.values(zip.files).filter(item => !item.dir);
    if (!all.length) return 'This archive contains no files.';
    if (!extract || !entry) return all.map(item => item.name).join('\n');
    const chosen = zip.file(entry);
    if (!chosen) throw new Error('The requested file path was not found inside the ZIP.');
    return [{ name: safeName(chosen.name.split('/').at(-1)), blob: await chosen.async('blob') }];
  },
});
async function zipInspectOrExtract(file, entry, extractAll) {
  const Zip = await zipLibrary();
  const zip = await Zip.loadAsync(await file.arrayBuffer());
  const all = Object.values(zip.files).filter(item => !item.dir);
  if (!all.length) return 'This archive contains no files.';
  const trimmed = (entry || '').trim();
  if (trimmed && trimmed !== '*') {
    const chosen = zip.file(trimmed) || all.find(item => item.name === trimmed || item.name.endsWith('/' + trimmed));
    if (!chosen) throw new Error('The requested file path was not found inside the ZIP.');
    return [{ name: safeName(chosen.name.split('/').at(-1)), blob: await chosen.async('blob') }];
  }
  if (!extractAll) {
    const entries = all.map(item => ({
      path: item.name,
      uncompressedBytes: typeof item._data?.uncompressedSize === 'number' ? item._data.uncompressedSize : null,
      compressedBytes: typeof item._data?.compressedSize === 'number' ? item._data.compressedSize : null,
      date: item.date ? item.date.toISOString() : null,
    }));
    const summary = entries.map(item => item.uncompressedBytes != null ? `${item.path} (${bytes(item.uncompressedBytes)})` : item.path).join('\n');
    return [{ name: 'zip-contents.json', text: summary, blob: new Blob([pretty(entries)], { type: 'application/json' }) }];
  }
  if (all.length > 500) throw new Error('Archive has more than 500 files. Extract a single file path instead.');
  let totalBytes = 0;
  const maxBytes = 256 * 1024 * 1024;
  const results = [];
  const used = new Set();
  for (const item of all) {
    const declared = typeof item._data?.uncompressedSize === 'number' ? item._data.uncompressedSize : 0;
    if (totalBytes + declared > maxBytes) throw new Error('Archive uncompressed size exceeds the 256 MB browser extraction limit.');
    const blob = await item.async('blob');
    totalBytes += blob.size;
    if (totalBytes > maxBytes) throw new Error('Archive uncompressed size exceeds the 256 MB browser extraction limit.');
    let name = safeName(item.name.split('/').at(-1));
    const base = stem(name), ext = extension(name);
    for (let i = 2; used.has(name); i++) name = `${base}-${i}${ext}`;
    used.add(name);
    results.push({ name, blob });
  }
  return results;
}
const zipStudio = {
  action: 'Run ZIP Studio',
  note: 'Choose a .zip archive to inspect or extract files, or choose multiple files to bundle into a new .zip archive.',
  fields: [
    multi,
    pick('mode', 'Operation', ['Auto (Inspect ZIP / Bundle files)', 'Inspect ZIP contents', 'Extract from ZIP', 'Create ZIP bundle']),
    text('entry', 'Extract single file path (optional, blank = list or extract all)', ''),
    text('name', 'Output archive name (when bundling)', 'files.zip'),
    pick('level', 'Compression (when bundling)', ['Normal', 'Store', 'Maximum']),
  ],
  async run({ files: selected, mode = 'Auto (Inspect ZIP / Bundle files)', entry = '', name = 'files.zip', level = 'Normal' }) {
    requiredFile(selected);
    if (mode === 'Create ZIP bundle') return zipCreate.run({ files: selected, name, level });
    if (mode === 'Inspect ZIP contents') return zipInspectOrExtract(selected[0], '', false);
    if (mode === 'Extract from ZIP') return zipInspectOrExtract(selected[0], entry, true);
    if (selected.length === 1 && isZipFile(selected[0])) {
      return zipInspectOrExtract(selected[0], entry, false);
    }
    return zipCreate.run({ files: selected, name, level });
  },
  actions: [
    {
      label: 'Inspect ZIP',
      run: ({ files: selected }) => zipInspectOrExtract(requiredFile(selected), '', false),
    },
    {
      label: 'Extract All Files',
      run: ({ files: selected, entry = '' }) => zipInspectOrExtract(requiredFile(selected), entry, true),
    },
    {
      label: 'Create ZIP Bundle',
      run: ({ files: selected, name = 'files.zip', level = 'Normal' }) => zipCreate.run({ files: selected, name, level }),
    },
  ],
};
const archiveTools = {
  'zip-studio': zipStudio,
  'zip-create': zipCreate,
  'zip-tool': zipOpen(true),
  'zip-browser': zipOpen(true),
  'file-inspector': { fields: [multi], async run({ files }) { requiredFile(files); return pretty(await Promise.all(files.map(inspect))); } },
  'file-type-detector': { fields: [multi], async run({ files }) { requiredFile(files); return (await Promise.all(files.map(async file => file.name + ': ' + await sniff(file)))).join('\n'); } },
  'file-size-analyzer': { fields: [multi], run({ files }) { requiredFile(files); return `Total: ${bytes(files.reduce((sum, file) => sum + file.size, 0))}\n` + files.map(file => file.name + ': ' + bytes(file.size)).join('\n'); } },
  'folder-inspector': { fields: [{ ...files('files', 'Choose a folder', '', true), directory: true }], run({ files }) {
    requiredFile(files);
    const paths = files.map(file => ({ path: file.webkitRelativePath || file.name, bytes: file.size }));
    return output('folder-inventory.json', pretty({ files: paths.length, bytes: files.reduce((total, file) => total + file.size, 0), paths }), 'application/json');
  }},
  'batch-rename': { fields: [multi, text('prefix', 'Prefix', 'file-'), number('start', 'Start at', 1, 0, 1000000000, 1), number('digits', 'Minimum digits', 3, 1, 16, 1)], async run({ files, prefix, start, digits }) {
    requiredFile(files);
    const first = Number(start), pad = Number(digits);
    if (!Number.isInteger(first) || first < 0 || !Number.isInteger(pad) || pad < 1 || pad > 16) throw new Error('Enter valid numbering parameters.');
    const Zip = await zipLibrary(); const zip = new Zip();
    files.forEach((file, i) => zip.file(safeName(prefix + String(first + i).padStart(pad, '0') + extension(file.name)), file));
    return [{ name: 'renamed-files.zip', blob: await zip.generateAsync({ type: 'blob' }) }];
  }},
  'duplicate-files': { fields: [multi], async run({ files }) {
    requiredFile(files);
    const groups = new Map();
    for (const file of files) { const digest = await sha(await file.arrayBuffer()); groups.set(digest, [...(groups.get(digest) ?? []), file.name]); }
    const duplicates = [...groups.values()].filter(names => names.length > 1);
    return duplicates.length ? duplicates.map(names => names.join(' = ')).join('\n') : 'No identical files.';
  }},
  'file-compare': { fields: [files('first', 'First file'), files('second', 'Second file')], async run({ first, second }) {
    const [a, b] = [requiredFile(first), requiredFile(second)];
    const [aHash, bHash] = await Promise.all([a.arrayBuffer().then(value => sha(value)), b.arrayBuffer().then(value => sha(value))]);
    return `${aHash === bHash ? 'Files are identical.' : 'Files differ.'}\n${a.name}: ${aHash}\n${b.name}: ${bHash}`;
  }},
  'hex-viewer': { fields: [files(), number('start', 'Byte offset', 0, 0, Number.MAX_SAFE_INTEGER, 1), number('length', 'Bytes to view', 256, 1, 65536, 1)], async run({ files, start, length }) {
    const file = requiredFile(files);
    const offset = Number(start), size = Number(length);
    if (!Number.isInteger(offset) || offset < 0 || !Number.isInteger(size) || size < 1 || size > 65536) throw new Error('Enter a valid byte offset and length (1–65,536).');
    if (offset >= file.size && file.size !== 0) throw new Error('The offset is beyond the end of the file.');
    const data = new Uint8Array(await file.slice(offset, offset + size).arrayBuffer());
    const lines = [];
    for (let i = 0; i < data.length; i += 16) {
      const row = data.slice(i, i + 16);
      const hexes = Array.from(row, byte => byte.toString(16).padStart(2, '0')).join(' ').padEnd(47, ' ');
      const ascii = Array.from(row, byte => byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '.').join('');
      lines.push((offset + i).toString(16).padStart(8, '0') + '  ' + hexes + '  ' + ascii);
    }
    return lines.join('\n');
  }},
};

const hashOptions = ['SHA-256', 'SHA-384', 'SHA-512', 'SHA-1'];
const jwtInspect = transform(async (input, { secret }) => {
  const { header, claims, signature, input: contents } = tokenParts(input);
  let verification = 'Signature unchecked';
  if (secret) {
    const bits = /^HS(256|384|512)$/.exec(header.alg)?.[1];
    if (!bits) verification = 'Verification supports HS256, HS384 and HS512.';
    else {
      const key = await hmacKey(secret, 'SHA-' + bits, 'verify');
      verification = await crypto.subtle.verify('HMAC', key, fromB64(signature), utf(contents)) ? 'Valid HMAC signature' : 'HMAC signature mismatch';
    }
  }
  return pretty({ header, claims, verification, ...(typeof claims.exp === 'number' ? { expired: Date.now() >= claims.exp * 1000 } : {}) });
}, jwt, [{ ...text('secret', 'HMAC verification secret (optional)'), type: 'password' }]);
const timeOtp = { fields: [text('secret', 'Base32 secret', 'JBSWY3DPEHPK3PXP'), number('digits', 'Digits', 6, 6, 8, 1), number('period', 'Period (seconds)', 30, 1, 600, 1), pick('hash', 'Algorithm', ['SHA-1', 'SHA-256', 'SHA-512'])],
  async run({ secret, digits, period, hash }) {
    const digitCount = Number(digits), stepSeconds = Number(period);
    if (!Number.isInteger(digitCount) || digitCount < 6 || digitCount > 8) throw new Error('Digits must be 6, 7, or 8.');
    if (!Number.isInteger(stepSeconds) || stepSeconds < 1 || stepSeconds > 600) throw new Error('Period must be 1 to 600 seconds.');
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const cleaned = secret.toUpperCase().replace(/\s+/g, '').replace(/=+$/g, '');
    if (!cleaned || !/^[A-Z2-7]+$/.test(cleaned)) throw new Error('Provide a Base32 secret.');
    let bitCount = 0, bits = 0; const result = [];
    for (const char of cleaned) { bits = bits << 5 | alphabet.indexOf(char); bitCount += 5; if (bitCount >= 8) result.push(bits >>> (bitCount -= 8) & 255); }
    const now = Math.floor(Date.now() / 1000);
    const buffer = new ArrayBuffer(8); new DataView(buffer).setBigUint64(0, BigInt(Math.floor(now / stepSeconds)));
    const key = await crypto.subtle.importKey('raw', new Uint8Array(result), { name: 'HMAC', hash }, false, ['sign']);
    const mac = await crypto.subtle.sign('HMAC', key, buffer), index = new Uint8Array(mac).at(-1) & 15;
    const code = (new DataView(mac).getUint32(index) & 0x7fffffff) % 10 ** digitCount;
    return `${String(code).padStart(digitCount, '0')}\nValid for ${stepSeconds - (now % stepSeconds)} seconds when generated.`;
  }};
function pem(type, data) {
  return '-----BEGIN ' + type + '-----\n' + (b64(data).match(/.{1,64}/g) ?? []).join('\n') + '\n-----END ' + type + '-----\n';
}
async function keyFiles(algorithm, usages) {
  const pair = await crypto.subtle.generateKey(algorithm, true, usages);
  const [publicBytes, privateBytes] = await Promise.all([crypto.subtle.exportKey('spki', pair.publicKey), crypto.subtle.exportKey('pkcs8', pair.privateKey)]);
  return [...output('public-key.pem', pem('PUBLIC KEY', publicBytes)), ...output('private-key.pem', pem('PRIVATE KEY', privateBytes))];
}
const rsaOptions = { name: 'RSA-OAEP', publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' };
const rsa = { fields: [pick('size', 'Key size', ['2048', '3072', '4096'])], run: ({ size }) => keyFiles({ ...rsaOptions, modulusLength: Number(size) }, ['encrypt', 'decrypt']) };
const encodePart = value => {
  const raw = typeof value === 'string' ? utf(value) : new Uint8Array(value);
  const typed = new Uint8Array(4 + raw.length);
  new DataView(typed.buffer).setUint32(0, raw.length); typed.set(raw, 4);
  return typed;
};
export const filesSecurity = {
  ...archiveTools,
  'password-generator': { fields: [number('length', 'Length', 24, 4, 512, 1), flag('upper', 'Uppercase letters', true), flag('lower', 'Lowercase letters', true), flag('digit', 'Digits', true), flag('symbol', 'Symbols', true)], run({ length, upper, lower, digit, symbol }) {
    const size = Number(length);
    const groups = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789', '!@#$%^&*()-_+='].filter((_, i) => [upper, lower, digit, symbol][i]);
    if (!groups.length || !Number.isInteger(size) || size < groups.length) throw new Error('Select character sets and enter a length that fits them.');
    const allowed = groups.join('');
    for (let attempt = 0; attempt < 10000; attempt++) {
      const value = secureRandom(size, allowed);
      if (groups.every(group => Array.from(value).some(char => group.includes(char)))) return value;
    }
    throw new Error('Increase the password length or reduce the number of enabled sets.');
  }},
  'passphrase-generator': { fields: [number('count', 'Words', 10, 4, 24, 1), text('separator', 'Separator', separator)], run: values => {
    const count = Number(values.count);
    if (!Number.isInteger(count) || count < 1 || count > 100) throw new Error('Enter 1 to 100 words.');
    return Array.from({ length: count }, () => wordlist[randomIndex(wordlist.length)]).join(values.separator);
  }},
  'random-string': { fields: [number('length', 'Length', 24, 1, 1024, 1), text('alphabet', 'Alphabet', passwordAlphabet)], run: ({ length, alphabet }) => secureRandom(Number(length), alphabet) },
  'secret-generator': { fields: [number('length', 'Random bytes', 32, 1, 1024, 1)], run: ({ length }) => urlB64(randomBytes(length)) },
  'random-hex': { fields: [number('length', 'Random bytes', 32, 1, 1024, 1)], run: ({ length }) => hex(randomBytes(length)) },
  'random-base64': { fields: [number('length', 'Random bytes', 32, 1, 1024, 1)], run: ({ length }) => b64(randomBytes(length)) },
  'pin-generator': { fields: [number('digits', 'Digits', 6, 1, 128, 1)], run: ({ digits }) => secureRandom(Number(digits), '0123456789') },
  'text-redactor': transform((input, { emails, numbers, terms }) => {
    let value = input;
    if (emails) value = value.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, '[redacted]');
    if (numbers) value = value.replace(/\b\d{3,}\b/g, '[redacted]');
    for (const term of terms.split(',').map(term => term.trim()).filter(Boolean)) value = value.replaceAll(term, '[redacted]');
    return value;
  }, 'Contact ada@example.com or reference 948501.', [flag('emails', 'Redact email addresses', true), flag('numbers', 'Redact number runs', true), text('terms', 'Additional terms, separated by commas', '')]),
  'hash-generator': transform(async (value, { algorithm, secret }) => {
    if (!secret) return sha(utf(value), algorithm);
    return hex(await crypto.subtle.sign('HMAC', await hmacKey(secret, algorithm, 'sign'), utf(value)));
  }, 'SopKit', [pick('algorithm', 'Algorithm', hashOptions), { ...text('secret', 'HMAC secret (optional)'), type: 'password' }]),
  'file-hash': { fields: [multi, pick('algorithm', 'Algorithm', hashOptions)], async run({ files, algorithm }) { requiredFile(files); return (await Promise.all(files.map(async file => `${await sha(await file.arrayBuffer(), algorithm)}  ${file.name}`))).join('\n'); } },
  'jwt-inspect': jwtInspect,
  'jwt-decoder': jwtInspect,
  'jwt-generator': { fields: [area('claims', 'Claims JSON', '{"sub":"sopkit-example","local":true}'), pick('algorithm', 'Algorithm', ['HS256', 'HS384', 'HS512']), passwordField('HMAC signing secret')], async run({ claims, algorithm, password }) {
    const parsed = JSON.parse(claims);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Claims must be an object.');
    const content = urlB64(utf(JSON.stringify({ alg: algorithm, typ: 'JWT' }))) + '.' + urlB64(utf(JSON.stringify(parsed)));
    const key = await hmacKey(password, 'SHA-' + algorithm.slice(2), 'sign');
    return content + '.' + urlB64(await crypto.subtle.sign('HMAC', key, utf(content)));
  }},
  'encrypt-text': { fields: [area('input', 'Text to encrypt', 'Local text'), passwordField('Password')], run: ({ input, password }) => encrypt(utf(input), password, { kind: 'text' }) },
  'decrypt-text': { fields: [area('input', 'Encrypted text', ''), passwordField('Password')], async run({ input, password }) { return fromUtf((await decrypt(input, password)).value); } },
  'encrypt-file': { fields: [files(), passwordField('Password')], async run({ files, password }) {
    const file = requiredFile(files);
    return output(file.name + '.encrypted.json', await encrypt(await file.arrayBuffer(), password, { kind: 'file', name: file.name, type: file.type }), 'application/json');
  }},
  'decrypt-file': { fields: [files('files', 'Choose encrypted file', '.sopkitenc,.jellyenc,.json'), passwordField('Password')], async run({ files, password }) {
    const file = requiredFile(files); const { value, metadata } = await decrypt(await file.text(), password);
    return [{ name: safeName(metadata.name || 'decrypted.txt'), blob: new Blob([value], { type: 'application/octet-stream' }) }];
  }},
  'totp-generator': timeOtp,
  'rsa-key-generator': rsa,
  'key-pair-generator': { fields: [pick('type', 'Key type', ['ECDSA P-256', 'Ed25519', 'RSA 3072'])], run: ({ type }) => {
    if (type === 'ECDSA P-256') return keyFiles({ name: 'ECDSA', namedCurve: 'P-256' }, ['sign', 'verify']);
    if (type === 'Ed25519') return keyFiles({ name: 'Ed25519' }, ['sign', 'verify']);
    return keyFiles({ ...rsaOptions, modulusLength: 3072 }, ['encrypt', 'decrypt']);
  }},
  'ssh-key-generator': { fields: [text('comment', 'Comment', 'sopkit@local')], async run({ comment }) {
    const pair = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
    const publicRaw = await crypto.subtle.exportKey('raw', pair.publicKey);
    const keyData = new Blob([encodePart('ssh-ed25519'), encodePart(publicRaw)]);
    const publicText = 'ssh-ed25519 ' + b64(await keyData.arrayBuffer()) + ' ' + comment.replace(/[\r\n]/g, ' ') + '\n';
    const secret = fromB64((await crypto.subtle.exportKey('jwk', pair.privateKey)).d);
    const check = crypto.getRandomValues(new Uint32Array(1))[0];
    const uint32 = value => {
      const field = new Uint8Array(4);
      new DataView(field.buffer).setUint32(0, value);
      return field;
    };
    const combined = new Uint8Array(64);
    combined.set(secret);
    combined.set(new Uint8Array(publicRaw), 32);
    const privateBlock = new Blob([
      uint32(check), uint32(check), encodePart('ssh-ed25519'), encodePart(publicRaw),
      encodePart(combined), encodePart(comment.replace(/[\r\n]/g, ' ')),
    ]);
    const padding = Uint8Array.from({ length: 8 - privateBlock.size % 8 }, (_, index) => index + 1);
    const packed = await new Blob([
      'openssh-key-v1\0', encodePart('none'), encodePart('none'), encodePart(''),
      uint32(1), encodePart(await keyData.arrayBuffer()),
      encodePart(await new Blob([privateBlock, padding]).arrayBuffer()),
    ]).arrayBuffer();
    return [...output('id_ed25519.pub', publicText), ...output('id_ed25519', pem('OPENSSH PRIVATE KEY', packed))];
  }},
};
