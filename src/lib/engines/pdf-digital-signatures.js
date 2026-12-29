import { fromBER, ObjectIdentifier, OctetString } from 'asn1js';
import { AlgorithmIdentifier, Certificate, ContentInfo, CryptoEngine, IssuerAndSerialNumber, RSASSAPSSParams, SignedData } from 'pkijs';
import {
  PDFArray, PDFContext, PDFDict, PDFDocument, PDFHexString,
  PDFName, PDFNumber, PDFObjectParser, PDFRawStream, PDFString,
} from 'pdf-lib';
import { APP_NAME } from './brand';
import { hex, output, pretty } from './common.js';

const detachedFormats = new Set(['adbe.pkcs7.detached', 'ETSI.CAdES.detached']);
const dataType = '1.2.840.113549.1.7.1';
const contentTypeAttribute = '1.2.840.113549.1.9.3';
const messageDigestAttribute = '1.2.840.113549.1.9.4';
const subjectKeyIdentifier = '2.5.29.14';
const rsa = '1.2.840.113549.1.1.1';
const rsaPss = '1.2.840.113549.1.1.10';
const mgf1 = '1.2.840.113549.1.1.8';
const ec = '1.2.840.10045.2.1';
const digestNames = {
  '2.16.840.1.101.3.4.2.1': 'SHA-256',
  '2.16.840.1.101.3.4.2.2': 'SHA-384',
  '2.16.840.1.101.3.4.2.3': 'SHA-512',
};
const signatureAlgorithms = {
  [rsa]: { key: rsa },
  [rsaPss]: { key: rsa },
  '1.2.840.113549.1.1.11': { key: rsa, hash: 'SHA-256' },
  '1.2.840.113549.1.1.12': { key: rsa, hash: 'SHA-384' },
  '1.2.840.113549.1.1.13': { key: rsa, hash: 'SHA-512' },
  '1.2.840.10045.4.3.2': { key: ec, hash: 'SHA-256' },
  '1.2.840.10045.4.3.3': { key: ec, hash: 'SHA-384' },
  '1.2.840.10045.4.3.4': { key: ec, hash: 'SHA-512' },
};
const distinguishedNames = {
  '2.5.4.3': 'CN', '2.5.4.6': 'C', '2.5.4.7': 'L', '2.5.4.8': 'ST',
  '2.5.4.10': 'O', '2.5.4.11': 'OU', '1.2.840.113549.1.9.1': 'emailAddress',
};
const whitespace = /[\x00\t\n\f\r ]/g;
const isWhitespace = byte => byte === 0 || byte === 32 || (byte >= 9 && byte <= 13 && byte !== 11);
const pdfSyntax = new TextDecoder('windows-1252');
const contentsLimit = 1024 * 1024;
const signatureLimit = 32;
const limits = [
  'Checked (integrity): whether the signed bytes of this file still match the signature, with the public key of the certificate inside the file.',
  'Checked (coverage): whether the signature covers the whole file, or whether something was added after signing.',
  'Not checked (certificate chain): who issued the certificate and whether that issuer can be trusted. The name in a certificate proves nothing by itself.',
  'Not checked (revocation): whether the certificate was withdrawn. That needs a request to the issuer (CRL or OCSP), and this page sends none.',
  'Not checked: time stamps, and whether changes made after signing were allowed by the signer.',
];

// pdf-lib's EncryptedPDFError is compiled to ES5, so instanceof does not recognise it.
const isEncryptedError = error => /is encrypted/i.test(error?.message ?? '');
const get = (dictionary, name) => dictionary instanceof PDFDict ? dictionary.get(PDFName.of(name)) : undefined;
const resolve = (dictionary, name) => dictionary instanceof PDFDict ? dictionary.lookup(PDFName.of(name)) : undefined;
const pdfName = object => object instanceof PDFName ? object.decodeText() : null;
const pdfText = object => object instanceof PDFString || object instanceof PDFHexString ? object.decodeText() : null;
const arrayItems = object => object instanceof PDFArray ? object.asArray() : [];
const equalBytes = (left, right) => left.length === right.length && left.every((byte, index) => byte === right[index]);
const failed = (integrity, detail) => ({ integrity, detail });

function findSignatures(pdf, includeUnreferenced = false) {
  const candidates = new Map();
  const emptySignatureFields = [];
  const visited = new Set();
  const acroForm = resolve(pdf.catalog, 'AcroForm');
  const fields = arrayItems(resolve(acroForm, 'Fields')).reverse().map(ref => ({ ref, parentType: null, parentName: '' }));
  const add = (value, label, active) => {
    const dictionary = pdf.context.lookup(value);
    const key = dictionary ?? value;
    if (!candidates.has(key)) candidates.set(key, { dictionary, label, active });
  };
  while (fields.length) {
    const { ref, parentName, parentType } = fields.pop();
    const field = pdf.context.lookup(ref);
    if (!(field instanceof PDFDict) || visited.has(field)) continue;
    visited.add(field);
    const label = [parentName, pdfText(resolve(field, 'T'))].filter(Boolean).join('.');
    const type = pdfName(resolve(field, 'FT')) ?? parentType;
    const children = arrayItems(resolve(field, 'Kids'));
    const value = get(field, 'V');
    if (type === 'Sig' && value) add(value, label || null, true);
    if (type === 'Sig' && !value && !children.length && get(field, 'FT')) emptySignatureFields.push(label || null);
    for (const child of children.reverse()) fields.push({ ref: child, parentName: label, parentType: type });
  }
  const certification = get(resolve(pdf.catalog, 'Perms'), 'DocMDP');
  if (certification) add(certification, null, true);
  if (includeUnreferenced) {
    for (const [ref, object] of pdf.context.enumerateIndirectObjects()) {
      if (object instanceof PDFDict && (['Sig', 'DocTimeStamp'].includes(pdfName(get(object, 'Type'))) ||
          get(object, 'ByteRange') && get(object, 'SubFilter') && get(object, 'Contents'))) {
        add(ref, null, false);
      }
    }
  }
  return { candidates: [...candidates.values()], emptySignatureFields };
}

function byteRangeOf(dictionary) {
  const range = get(dictionary, 'ByteRange');
  return range instanceof PDFArray && range.size() === 4
    ? range.asArray().map(value => value instanceof PDFNumber ? value.asNumber() : null) : [];
}

function contentsHex(dictionary) {
  const value = get(dictionary, 'Contents');
  if (!(value instanceof PDFHexString) || value.asString().length > contentsLimit * 2) return null;
  return value.asString().replace(whitespace, '').toLowerCase();
}

function signatureKey(dictionary) {
  return [pdfName(get(dictionary, 'SubFilter')), ...byteRangeOf(dictionary), contentsHex(dictionary)].join(':');
}

function revisionEnd(bytes, end) {
  let marker = end;
  while (marker > 0 && isWhitespace(bytes[marker - 1])) marker--;
  const tail = pdfSyntax.decode(bytes.subarray(Math.max(marker - 1024, 0), marker));
  const match = /(?:^|[\r\n])startxref[\x00\t\n\f\r ]+(\d+)[\x00\t\n\f\r ]+%%EOF$/.exec(tail);
  if (!match) return null;
  const offset = Number(match[1]);
  const footer = marker - match[0].length;
  if (!Number.isSafeInteger(offset) || offset <= 0 || offset >= footer) return null;
  const header = pdfSyntax.decode(bytes.subarray(offset, Math.min(offset + 96, footer)));
  if (/^xref\s+\d+\s+\d+\s+\d{10}\s+\d{5}\s+[nf](?=\s)/.test(header)) return { offset, footer };
  const object = /^\d+\s+\d+\s+obj(?=[\x00\t\n\f\r <])/.exec(header);
  if (!object) return null;
  try {
    const stream = PDFObjectParser.forBytes(bytes.subarray(offset + object[0].length, footer), PDFContext.create()).parseObject();
    return stream instanceof PDFRawStream && pdfName(get(stream.dict, 'Type')) === 'XRef' ? { offset, footer } : null;
  } catch { return null; }
}

function decodeContents(bytes, dictionary, firstEnd, secondStart) {
  const gap = pdfSyntax.decode(bytes.subarray(firstEnd, secondStart));
  const skipped = /^<([\x00\t\n\f\r 0-9a-f]+)>$/i.exec(gap);
  const prefix = pdfSyntax.decode(bytes.subarray(Math.max(0, firstEnd - 1024), firstEnd));
  const key = /\/([0-9a-z#]+)(?:[\x00\t\n\f\r ]|%[^\r\n]*[\r\n])*$/i.exec(prefix);
  if (!skipped || !key || PDFName.of(key[1]).decodeText() !== 'Contents') {
    throw new Error('The byte range excludes data other than the signature Contents hex string.');
  }
  const payload = skipped[1].replace(whitespace, '').toLowerCase();
  if (!payload || payload.length % 2 || payload !== contentsHex(dictionary)) {
    throw new Error('The excluded bytes do not match the signature Contents.');
  }
  const values = new Uint8Array(payload.length / 2);
  for (let index = 0; index < values.length; index++) values[index] = Number.parseInt(payload.slice(index * 2, index * 2 + 2), 16);
  return values;
}

function checkCoverage(bytes, candidate, latestRevision) {
  const { dictionary } = candidate;
  const byteRange = byteRangeOf(dictionary);
  const [offset, firstEnd, secondStart, secondLength] = byteRange;
  const end = secondStart + secondLength;
  if (byteRange.length !== 4 || !byteRange.every(Number.isSafeInteger) || offset !== 0 || firstEnd <= 0 ||
      secondStart <= firstEnd || secondLength <= 0 || !Number.isSafeInteger(end) || end > bytes.length) {
    throw new Error('The signature needs two ordered byte ranges that start at byte zero and stay inside the file.');
  }
  if (secondStart - firstEnd > contentsLimit * 2 + 2) throw new Error('The excluded signature Contents exceeds the supported size.');
  const signedRevision = revisionEnd(bytes, end);
  if (!signedRevision || signedRevision.footer < secondStart ||
      signedRevision.offset >= firstEnd && signedRevision.offset < secondStart) {
    throw new Error('The signed byte range does not end at a PDF revision boundary.');
  }
  const contents = decodeContents(bytes, dictionary, firstEnd, secondStart);
  const coverage = end === bytes.length ? 'whole-file'
    : latestRevision?.offset >= end ? 'earlier-revision'
      : bytes.subarray(end).every(isWhitespace) ? 'trailing-whitespace' : 'unsigned-trailing-data';
  return { byteRange, end, contents, coverage };
}

function detachedCms(bytes) {
  const parsed = fromBER(bytes, { parseEmbedded: false });
  if (parsed.offset <= 0 || bytes.subarray(parsed.offset).some(byte => byte !== 0)) {
    throw new Error('Invalid CMS data or nonzero padding in the signature Contents.');
  }
  const content = new ContentInfo({ schema: parsed.result });
  if (content.contentType !== ContentInfo.SIGNED_DATA) return null;
  const cms = new SignedData({ schema: content.content });
  if (cms.encapContentInfo.eContentType !== dataType || cms.encapContentInfo.eContent !== undefined) return null;
  if (!cms.signerInfos.length || cms.signerInfos.length > signatureLimit) throw new Error('The CMS must contain 1 to 32 signer records.');
  return cms;
}

function matchedCertificates(cms, signer) {
  const { sid } = signer;
  return (cms.certificates ?? []).filter(certificate => {
    if (!(certificate instanceof Certificate)) return false;
    if (sid instanceof IssuerAndSerialNumber) {
      return certificate.issuer.isEqual(sid.issuer) && certificate.serialNumber.isEqual(sid.serialNumber);
    }
    if (sid.idBlock.tagClass !== 3 || sid.idBlock.tagNumber !== 0 || sid.idBlock.isConstructed) return false;
    const extension = certificate.extensions?.find(item => item.extnID === subjectKeyIdentifier);
    if (!extension) return false;
    const parsed = fromBER(extension.extnValue.getValue(), { requireFullInput: true });
    return parsed.offset > 0 && parsed.result instanceof OctetString &&
      equalBytes(new Uint8Array(parsed.result.getValue()), sid.valueBlock.valueHexView);
  });
}

const nameAttributes = name => name.typesAndValues.map(attribute => ({
  type: distinguishedNames[attribute.type] ?? attribute.type,
  value: typeof attribute.value.valueBlock.value === 'string' ? attribute.value.valueBlock.value : attribute.value.valueBlock.toString(),
}));

async function describeCertificate(certificate, crypto) {
  return {
    subject: nameAttributes(certificate.subject), issuer: nameAttributes(certificate.issuer),
    serialNumber: hex(certificate.serialNumber.valueBlock.valueHexView),
    validFrom: certificate.notBefore.value.toISOString(), validUntil: certificate.notAfter.value.toISOString(),
    sha256: hex(await crypto.digest('SHA-256', certificate.toSchema().toBER(false))),
    trust: 'not-evaluated',
  };
}

function signedAttributes(signer) {
  if (!signer.signedAttrs) return null;
  const { attributes, encodedValue } = signer.signedAttrs;
  const oneValue = oid => {
    const entries = attributes.filter(attribute => attribute.type === oid);
    return entries.length === 1 && entries[0].values.length === 1 ? entries[0].values[0] : null;
  };
  const contentType = oneValue(contentTypeAttribute);
  const digest = oneValue(messageDigestAttribute);
  if (!(contentType instanceof ObjectIdentifier) || contentType.valueBlock.toString() !== dataType || !(digest instanceof OctetString)) {
    throw new Error('The signed CMS attributes must include exactly one matching content type and one message digest.');
  }
  if (fromBER(encodedValue, { encodingRules: 'DER', parseEmbedded: false }).offset < 0) {
    throw new Error('The signed CMS attributes are not valid DER.');
  }
  return { messageDigest: new Uint8Array(digest.getValue()), encodedValue };
}

function validatePssParameters(signer, digestOid) {
  const schema = signer.signatureAlgorithm.algorithmParams;
  if (!schema) return failed('malformed', 'The RSA-PSS signature parameters are missing.');
  const params = new RSASSAPSSParams({ schema });
  if (params.hashAlgorithm.algorithmId !== digestOid || !Number.isSafeInteger(params.saltLength) || params.saltLength < 0) {
    return failed('malformed', 'The RSA-PSS digest or salt length is inconsistent.');
  }
  if (params.maskGenAlgorithm.algorithmId !== mgf1 || params.trailerField !== 1) {
    return failed('unsupported', 'This browser cannot verify these RSA-PSS mask or trailer settings.');
  }
  const maskDigest = new AlgorithmIdentifier({ schema: params.maskGenAlgorithm.algorithmParams });
  if (maskDigest.algorithmId !== digestOid) {
    return failed('unsupported', 'This browser requires RSA-PSS and MGF1 to use the same digest.');
  }
}

async function verifySigner(cms, signer, data, crypto, digests) {
  const digestOid = signer.digestAlgorithm.algorithmId;
  const hash = digestNames[digestOid];
  const oid = signer.signatureAlgorithm.algorithmId;
  const algorithm = signatureAlgorithms[oid];
  if (digestOid === '1.3.14.3.2.26') return failed('unsupported', 'It was made with SHA-1, an old method that is no longer considered safe. This page only checks SHA-256, SHA-384 and SHA-512.');
  if (!hash || !algorithm) return failed('unsupported', `The digest or signature algorithm is unsupported (${digestOid}, ${oid}).`);
  if ((algorithm.hash && algorithm.hash !== hash) || !cms.digestAlgorithms.some(item => item.algorithmId === digestOid)) {
    return failed('malformed', 'The CMS digest and signature algorithm identifiers do not agree.');
  }
  if (oid === rsaPss) {
    const problem = validatePssParameters(signer, digestOid);
    if (problem) return problem;
  }
  const certificates = matchedCertificates(cms, signer);
  if (!certificates.length) return failed('unsupported', 'The CMS does not include the signer certificate needed for verification.');
  if (certificates.length !== 1) return failed('malformed', 'More than one embedded certificate matches the signer identifier.');
  const [certificate] = certificates;
  if (certificate.subjectPublicKeyInfo.algorithm.algorithmId !== algorithm.key) {
    return failed('malformed', 'The signer certificate key type does not match the signature algorithm.');
  }
  const details = { digest: hash, signatureAlgorithm: oid, certificate: await describeCertificate(certificate, crypto) };
  let attributes;
  try { attributes = signedAttributes(signer); }
  catch (error) { return { ...details, ...failed('malformed', error.message) }; }
  if (attributes) {
    if (!digests.has(hash)) digests.set(hash, new Uint8Array(await crypto.digest(hash, data)));
    if (attributes.messageDigest.length !== digests.get(hash).length) {
      return { ...details, ...failed('malformed', 'The signed CMS message digest has an incorrect length.') };
    }
    if (!equalBytes(attributes.messageDigest, digests.get(hash))) {
      return { ...details, ...failed('invalid', 'The signed message digest does not match the PDF bytes.') };
    }
  }
  try {
    const valid = await crypto.verifyWithPublicKey(attributes?.encodedValue ?? data, signer.signature,
      certificate.subjectPublicKeyInfo, signer.signatureAlgorithm, hash);
    return valid ? { ...details, integrity: 'verified' }
      : { ...details, ...failed('invalid', 'The CMS signature does not match the signer certificate and signed data.') };
  } catch {
    return { ...details, ...failed('unsupported', 'This browser could not verify the embedded signature with its certificate key.') };
  }
}

async function inspectSignature(candidate, bytes, latestRevision, revisionCandidates, crypto) {
  const { dictionary, label, active } = candidate;
  const subFilter = pdfName(get(dictionary, 'SubFilter'));
  const details = {
    field: label, referencedInCurrentDocument: active, subFilter,
    claimedSignerName: pdfText(get(dictionary, 'Name')), claimedSigningTime: pdfText(get(dictionary, 'M')),
    certificateTrust: 'not-evaluated',
  };
  if (!subFilter || !get(dictionary, 'Contents')) return { ...details, ...failed('malformed', 'The signature is missing SubFilter or Contents.') };
  if (!detachedFormats.has(subFilter) || !(get(dictionary, 'Contents') instanceof PDFHexString)) {
    return { ...details, ...failed('unsupported', 'This signature format or Contents encoding is outside the supported detached CMS formats.') };
  }
  let checked;
  try { checked = checkCoverage(bytes, candidate, latestRevision); }
  catch (error) { return { ...details, ...failed('malformed', error.message) }; }
  const { byteRange, end, contents, coverage } = checked;
  const result = { ...details, byteRange, signedRevisionLength: end, unsignedBytesAfterSignature: bytes.length - end, coverage };
  try {
    const original = await revisionCandidates(end);
    if (!original.has(signatureKey(dictionary))) {
      return { ...result, ...failed('malformed', 'The signature is absent from the fields or certification entry of its signed revision.') };
    }
  } catch {
    return { ...result, ...failed('malformed', 'The signed PDF revision could not be opened safely.') };
  }
  let cms;
  try { cms = detachedCms(contents); }
  catch { return { ...result, ...failed('malformed', 'The signature Contents is not a valid detached CMS container.') }; }
  if (!cms) return { ...result, ...failed('unsupported', 'The CMS does not contain a detached PDF signature.') };
  const [, firstEnd, secondStart, secondLength] = byteRange;
  const data = new Uint8Array(firstEnd + secondLength);
  data.set(bytes.subarray(0, firstEnd));
  data.set(bytes.subarray(secondStart, end), firstEnd);
  const signers = [], digests = new Map();
  for (const signer of cms.signerInfos) {
    try { signers.push(await verifySigner(cms, signer, data.buffer, crypto, digests)); }
    catch { signers.push(failed('malformed', 'A CMS signer or its embedded certificate could not be read.')); }
  }
  const integrity = ['invalid', 'malformed', 'unsupported'].find(status => signers.some(signer => signer.integrity === status)) ?? 'verified';
  return { ...result, integrity, signers };
}

const plainName = attributes => attributes.map(({ type, value }) => `${type}=${value}`).join(', ') || '(empty)';
const plainDate = iso => iso.slice(0, 10);

/** "D:20261230101500+05'30'" as "2026-12-30 10:15 (UTC+05:30)". */
function plainTime(value) {
  const match = /^D:(\d{4})(\d\d)(\d\d)(\d\d)?(\d\d)?(?:\d\d)?(?:(Z)|([+-]\d\d)'?(\d\d)?)?/.exec(value ?? '');
  if (!match) return value;
  const [, year, month, day, hour = '00', minute = '00', zulu, offset, rest = '00'] = match;
  return `${year}-${month}-${day} ${hour}:${minute}${offset ? ` (UTC${offset}:${rest})` : zulu ? ' (UTC)' : ''}`;
}

function certificateLines({ subject, issuer, validFrom, validUntil }) {
  const [owner, maker] = [plainName(subject), plainName(issuer)];
  const now = new Date().toISOString();
  return [
    `Name in the certificate: ${owner}`,
    owner === maker ? 'Issued by: itself (self-signed). Anyone can make a certificate like this with any name.' : `Issued by: ${maker} (not verified here)`,
    `Certificate dates: ${plainDate(validFrom)} to ${plainDate(validUntil)}${now > validUntil ? ', now expired (what counts is whether it was in force on the day of signing)' : now < validFrom ? ', not valid yet' : ''}`,
  ];
}

function reportOutput(file, report) {
  const integrityLabels = {
    verified: 'signed content is unchanged', invalid: 'DOES NOT MATCH: the content was changed, or the signature is not from this certificate',
    malformed: 'damaged signature, could not be checked', unsupported: 'a kind of signature this page cannot check',
  };
  const coverageLabels = {
    'whole-file': 'Covers the whole file.', 'earlier-revision': 'Covers an earlier version of the file. Something was added or changed after signing.',
    'trailing-whitespace': 'Covers the whole file except some blank characters at the end.',
    'unsigned-trailing-data': 'Data that is not signed follows the signature.',
  };
  const lines = report.signatures.length
    ? report.signatures.flatMap((signature, index) => [
      `${index + 1}. ${signature.field || 'PDF signature'}: ${integrityLabels[signature.integrity]}`,
      signature.referencedInCurrentDocument ? null : 'The current version of the document no longer refers to this signature.',
      signature.coverage && coverageLabels[signature.coverage], signature.detail,
      signature.claimedSigningTime && `Signing time stated in the file: ${plainTime(signature.claimedSigningTime)} (from the signer's computer, not proven)`,
      ...(signature.signers ?? []).flatMap(signer => [...(signer.certificate ? certificateLines(signer.certificate) : []), signer.detail]), '',
    ]) : [report.detail, ''];
  const name = file.name.replace(/\.[^.]+$/, '') + '-signature-report.json';
  const [download] = output(name, pretty(report), 'application/json');
  return [{ ...download, text: [...lines.filter(line => typeof line === 'string'), ...limits].join('\n') }];
}

export async function pdfDigitalSignatures(file, { signal } = {}) {
  const report = { status: 'unsigned', signatureCount: 0, signatures: [], certificateTrust: 'not-evaluated', limits };
  const finish = (status, detail) => reportOutput(file, { ...report, status, detail });
  if (!globalThis.crypto?.subtle) return finish('unsupported', 'Use a secure browser context to verify digital signatures.');
  if (file.size > 256 * 1024 * 1024) return finish('unsupported', 'Use a PDF no larger than 256 MiB for local signature verification.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const latestRevision = revisionEnd(bytes, bytes.length);
  const open = async source => {
    signal?.throwIfAborted();
    const pdf = await PDFDocument.load(source, { updateMetadata: false, throwOnInvalidObject: true });
    pdf.getPageCount();
    return pdf;
  };
  let pdf;
  try { pdf = await open(bytes); }
  catch (error) {
    signal?.throwIfAborted();
    return isEncryptedError(error) ? finish('unsupported', 'This PDF is protected with a password or with permissions, so the signature cannot be read here. Do not unlock it first: a saved copy has other bytes, and its signature no longer matches. Use Adobe Acrobat Reader instead.')
      : finish('malformed', 'The PDF is damaged or incomplete and could not be read.');
  }
  const { candidates, emptySignatureFields } = findSignatures(pdf, true);
  report.emptySignatureFields = emptySignatureFields;
  if (!candidates.length) return latestRevision ? finish('unsigned', emptySignatureFields.length ? 'This PDF has an empty signature field, but nobody has signed it digitally.' : 'No digital signature was found. A drawn, typed or scanned signature is only a picture and cannot be checked.')
    : finish('malformed', 'No valid PDF revision boundary was found.');
  if (candidates.length > signatureLimit) return finish('unsupported', 'This verifier supports at most 32 signature dictionaries per file.');
  const currentKeys = new Set(candidates.filter(candidate => candidate.active).map(candidate => signatureKey(candidate.dictionary)));
  let cachedRevision;
  let cachedKeys;
  async function revisionCandidates(end) {
    if (end === bytes.length) return currentKeys;
    if (end !== cachedRevision) {
      const { candidates: earlier } = findSignatures(await open(bytes.subarray(0, end)));
      cachedKeys = new Set(earlier.map(candidate => signatureKey(candidate.dictionary)));
      cachedRevision = end;
    }
    return cachedKeys;
  }
  const crypto = new CryptoEngine({ name: APP_NAME, crypto: globalThis.crypto });
  for (const candidate of candidates) {
    signal?.throwIfAborted();
    report.signatures.push(await inspectSignature(candidate, bytes, latestRevision, revisionCandidates, crypto));
  }
  report.signatureCount = report.signatures.length;
  return finish('signatures-found');
}
