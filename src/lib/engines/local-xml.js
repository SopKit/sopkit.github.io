const htmlNamespace = 'http://www.w3.org/1999/xhtml';
const parserNamespace = 'http://www.mozilla.org/newlayout/xml/parsererror.xml';

export function parseLocalXml(input) {
  if (/<!DOCTYPE/i.test(input)) throw new Error('Remove the XML DOCTYPE to continue.');
  const document = new DOMParser().parseFromString(input, 'application/xml');
  const firefoxError = document.getElementsByTagNameNS(parserNamespace, 'parsererror')[0];
  const chromiumError = [...document.getElementsByTagNameNS(htmlNamespace, 'parsererror')].find(element =>
    element.children.length === 3 && element.children[0].localName === 'h3' &&
    element.children[1].localName === 'div' && element.children[2].localName === 'h3' &&
    element.children[0].textContent.startsWith('This page contains the following errors'),
  );
  const error = firefoxError ?? chromiumError;
  if (error) throw new Error(error.textContent.trim());
  return document;
}
