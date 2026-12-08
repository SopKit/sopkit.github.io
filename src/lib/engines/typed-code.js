import { output, pick, text, transform } from './common.js';

const targets = {
  'C#': ['csharp', 'cs'],
  Dart: ['dart', 'dart'],
  Go: ['go', 'go'],
  Java: ['java', 'java'],
  Kotlin: ['kotlin', 'kt'],
  Python: ['python', 'py'],
  Ruby: ['ruby', 'rb'],
  Rust: ['rust', 'rs'],
  Swift: ['swift', 'swift'],
  TypeScript: ['typescript', 'ts'],
};

export const jsonCodeGenerator = transform(async (input, { language, root }) => {
  const top = root.trim();
  if (!/^[A-Za-z][A-Za-z0-9_]{0,80}$/.test(top)) throw new Error('Enter a type name using letters, digits and underscores.');
  const target = targets[language];
  if (!target) throw new Error('Choose a supported programming language.');
  const [lang, extension] = target;
  const { InputData, jsonInputForTargetLanguage, quicktypeMultiFile } = await import('quicktype-core');
  const sourceInput = jsonInputForTargetLanguage(lang);
  await sourceInput.addSource({ name: top, samples: [input.replace(/^\ufeff/, '')] });
  const inputData = new InputData();
  inputData.addInput(sourceInput);
  const generated = await quicktypeMultiFile({
    inputData, lang, outputFilename: top + '.' + extension, inferMaps: false,
    rendererOptions: { 'just-types': true },
  });
  return [...generated].flatMap(([name, { lines }]) => output(name, lines.join('\n'), 'text/plain'));
}, '{"id":1,"title":"Browser workshop","topics":[{"name":"Images","local":true}]}', [
  pick('language', 'Programming language', Object.keys(targets), 'Go'),
  text('root', 'Top-level type', 'Root'),
]);
