export async function tryDecodeHeic(file) {
  if (!/\.(heic|heif|heics|heifs)$/i.test(file.name ?? '') && !/^image\/hei[cf](?:-sequence)?$/i.test(file.type)) return null;
  const { heicTo } = await import('heic-to/csp');
  return heicTo({ blob: file, type: 'bitmap' });
}
