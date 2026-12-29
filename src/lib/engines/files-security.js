import { lazy } from 'react';
import { area, text, number, pick, flag, files, output, utf, b64, bytes } from './common.js';

const requiredFile = values => {
  if (!values?.length) throw new Error('Choose a local file.');
  return values[0];
};
const multi = files('files', 'Choose local files', '', true);
const passwordField = label => ({ ...text('password', label), type: 'password', required: true });
const urlB64 = value => b64(value).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '');
const hmacKey = (secret, hash, usage) => {
  if (!secret) throw new Error('Enter a signing secret.');
  return crypto.subtle.importKey('raw', utf(secret), { name: 'HMAC', hash }, false, [usage]);
};
const zipCreate = {
  action: 'Create ZIP',
  fields: [{ ...files('files', 'Choose files or a folder', '', true), directory: true }, text('name', 'Archive name', 'files.zip'), pick('level', 'Compression', ['Normal', 'Store', 'Maximum'])],
  async run({ files, name = 'files.zip', level = 'Normal' }, { onProgress, signal } = {}) {
    requiredFile(files);
    const { makeZip, uniquePaths, zipName } = await import('@/lib/files/zip-write');
    // Files from a folder keep their place in it.
    const items = files.map(file => ({ path: file.webkitRelativePath || file.name, file, modified: file.lastModified }));
    const blob = await makeZip(items, { level, onProgress, signal });
    const before = files.reduce((sum, file) => sum + file.size, 0);
    const saved = before ? (1 - blob.size / before) * 100 : 0;
    const paths = uniquePaths(items.map(item => item.path));
    const change = saved >= 0.1 ? `, ${saved.toFixed(1)}% smaller` : saved <= -0.1 ? `, ${bytes(blob.size - before)} larger because these files cannot be packed tighter` : ', no size change';
    const text = [`${files.length} ${files.length === 1 ? 'file' : 'files'}, ${bytes(before)} before and ${bytes(blob.size)} as a ZIP${change}.`, '', ...paths.slice(0, 200), ...(paths.length > 200 ? [`and ${paths.length - 200} more`] : [])].join('\n');
    return [{ name: zipName(name), blob, text }];
  },
};
const archiveTools = {
  'zip-create': zipCreate,
  'file-type-detector': { Component: lazy(() => import('@/components/tools/workspaces/files/FileTypeDetector')) },
  'batch-rename': { Component: lazy(() => import('@/components/tools/workspaces/files/BatchRename')) },
  'duplicate-files': { action: 'Find duplicates', fields: [multi], async run({ files }, { onProgress, signal } = {}) {
    requiredFile(files);
    if (files.length < 2) throw new Error('Choose at least two files, or a whole folder.');
    const { duplicatesCsv, duplicatesText, findDuplicates } = await import('@/lib/files/same-content');
    const report = await findDuplicates(files, { onProgress, signal });
    const text = duplicatesText(report, files.length);
    return report.groups.length ? [{ name: 'duplicate-files.csv', text, blob: new Blob([duplicatesCsv(report)], { type: 'text/csv' }) }] : text;
  }},
  'file-compare': { action: 'Compare files', fields: [files('first', 'First file'), files('second', 'Second file')], async run({ first, second }, { onProgress, signal } = {}) {
    if (!first?.length || !second?.length) throw new Error('Choose a first and a second file.');
    const { compareFiles, comparisonText } = await import('@/lib/files/same-content');
    return comparisonText(first[0], second[0], await compareFiles(first[0], second[0], { onProgress, signal }));
  }},
};
const textCipher = { Component: lazy(() => import('@/components/tools/security/TextCipherTool')) };
const secretKey = {
  live: true,
  action: 'New key',
  fields: [number('length', 'Random bytes', 32, 1, 1024, 1)],
  run: async values => (await import('@/lib/security/random-values')).secretKeyResult(values),
};
const keyOutputs = keys => keys.flatMap(({ name, text: value }) => output(name, value));
export const filesSecurity = {
  ...archiveTools,
  'passphrase-generator': {
    live: true,
    action: 'New passphrase',
    fields: [number('count', 'Words', 6, 3, 20, 1), pick('separator', 'Between the words', ['Hyphen (-)', 'Space', 'Dot (.)', 'Underscore (_)', 'None']), flag('capitals', 'Capital first letters', false), flag('digit', 'Add a digit at the end', false)],
    async run(values) {
      const [{ EFF_WORDS }, { passphraseResult }] = await Promise.all([import('@/lib/security/eff-wordlist'), import('@/lib/security/random-values')]);
      return passphraseResult(EFF_WORDS, values);
    },
  },
  'random-string': {
    live: true,
    action: 'New random string',
    fields: [
      number('length', 'Length', 24, 1, 4096, 1), number('count', 'How many', 1, 1, 500, 1),
      pick('set', 'Characters', ['Letters and digits', 'Letters, digits and symbols', 'Lowercase letters and digits', 'Capital letters and digits', 'Letters only', 'Digits only']),
      text('custom', 'Or only these characters (optional)', ''),
    ],
    run: async values => (await import('@/lib/security/random-values')).randomStringResult(values),
  },
  'secret-generator': secretKey,
  'random-hex': {
    live: true,
    action: 'New random hex',
    fields: [number('length', 'Length', 32, 1, 2048, 1), pick('unit', 'Length counts', ['Bytes', 'Hex digits']), number('count', 'How many', 1, 1, 500, 1), flag('upper', 'Capital letters A to F', false), flag('prefix', 'Put 0x in front', false)],
    run: async values => (await import('@/lib/security/random-values')).randomHexResult(values),
  },
  'pin-generator': {
    live: true,
    action: 'New PIN',
    fields: [number('digits', 'Digits', 6, 3, 32, 1), number('count', 'How many', 1, 1, 500, 1), flag('skipEasy', 'Leave out easy PINs such as 1234, 1111 and 1990', true)],
    run: async values => (await import('@/lib/security/random-values')).pinResult(values),
  },
  'hash-generator': { Component: lazy(() => import('@/components/tools/security/HashGeneratorTool')) },
  'file-hash': {
    action: 'Calculate checksum',
    fields: [multi, pick('algorithm', 'Algorithm', ['SHA-256', 'SHA-512', 'SHA-384', 'SHA-1', 'MD5', 'SHA3-256', 'SHA3-512']), area('expected', 'Published checksum to compare with (optional)', '')],
    run: async (values, context) => (await import('@/lib/security/file-checksum')).checksumReport(values, context),
  },
  'jwt-decoder': { Component: lazy(() => import('@/components/tools/developer/JwtDecoderTool')) },
  'jwt-generator': { fields: [area('claims', 'Claims JSON', '{"sub":"sopkit-example","local":true}'), pick('algorithm', 'Algorithm', ['HS256', 'HS384', 'HS512']), passwordField('HMAC signing secret')], async run({ claims, algorithm, password }) {
    const parsed = JSON.parse(claims);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Claims must be an object.');
    const content = urlB64(utf(JSON.stringify({ alg: algorithm, typ: 'JWT' }))) + '.' + urlB64(utf(JSON.stringify(parsed)));
    const key = await hmacKey(password, 'SHA-' + algorithm.slice(2), 'sign');
    return content + '.' + urlB64(await crypto.subtle.sign('HMAC', key, utf(content)));
  }},
  'encrypt-text': textCipher,
  'decrypt-text': textCipher,
  'encrypt-file': {
    action: 'Encrypt file',
    note: 'Without the password the file cannot be opened again, not even by SopKit. Open the encrypted copy once in Decrypt File before you delete the original.',
    fields: [files('files', 'Choose the file to encrypt'), passwordField('Password'), { ...text('repeat', 'Repeat the password'), type: 'password', required: true }],
    run: async values => [await (await import('@/lib/security/file-cipher')).encryptFile(values.files[0], values.password, values.repeat)],
  },
  'decrypt-file': {
    action: 'Decrypt file',
    fields: [files('files', 'Choose the encrypted file', '.sopkitenc,.jellyenc,.json'), passwordField('Password')],
    run: async values => [await (await import('@/lib/security/file-cipher')).decryptFile(values.files[0], values.password)],
  },
  'totp-generator': { Component: lazy(() => import('@/components/tools/security/TotpTool')) },
  'rsa-key-generator': {
    action: 'Make RSA key pair',
    fields: [pick('size', 'Key size', ['2048', '3072', '4096']), pick('format', 'Format', ['PKCS#8 (BEGIN PRIVATE KEY)', 'PKCS#1 (BEGIN RSA PRIVATE KEY)'])],
    async run({ size, format }) {
      const { makeKeyPair, pemFiles } = await import('@/lib/security/keys');
      return keyOutputs(await pemFiles(await makeKeyPair('RSA ' + size), String(format).startsWith('PKCS#1') ? 'PKCS#1' : 'PKCS#8'));
    },
  },
  'key-pair-generator': {
    action: 'Make key pair',
    fields: [pick('type', 'Key type', ['Ed25519', 'ECDSA P-256', 'ECDSA P-384', 'RSA 2048', 'RSA 3072', 'RSA 4096']), pick('format', 'Format', ['PEM', 'JWK'])],
    async run({ type, format }) {
      const { makeKeyPair, pemFiles, jwkFiles } = await import('@/lib/security/keys');
      const pair = await makeKeyPair(type);
      return keyOutputs(await (format === 'JWK' ? jwkFiles(pair) : pemFiles(pair)));
    },
  },
  'ssh-key-generator': {
    action: 'Make SSH key pair',
    note: 'The private key has no passphrase, so anyone who gets the file can use it. After saving it, add one with ssh-keygen -p -f and the path of the key.',
    fields: [pick('type', 'Key type', ['Ed25519', 'ECDSA P-384', 'ECDSA P-256', 'RSA 4096', 'RSA 3072']), text('comment', 'Comment', 'you@your-computer')],
    async run({ type, comment }) {
      const { makeKeyPair, sshFiles } = await import('@/lib/security/keys');
      return keyOutputs(await sshFiles(await makeKeyPair(type), type, comment));
    },
  },
};
