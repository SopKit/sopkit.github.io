import { area, pick } from './common.js';

const themes = { Default: 'default', Neutral: 'neutral', Dark: 'dark' };
const flowchart = 'flowchart TD\n    A[Choose a local file] --> B[Process in the browser]\n    B --> C[Download the result]';
const sequence = `sequenceDiagram
    actor C as Customer
    participant W as Web shop
    participant P as Payment API
    C->>+W: Press Pay
    W->>+P: POST /charge
    alt card accepted
        P-->>W: 201 Created
        W-->>C: Show receipt
    else card refused
        P-->>-W: 402 Payment Required
        W-->>-C: Ask for another card
    end`;

function render(input, theme, sequenceOnly, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
      return;
    }
    const channel = new MessageChannel();
    const frame = document.createElement('iframe');
    const abort = () => finish(signal?.reason ?? new DOMException('Aborted', 'AbortError'));
    // The renderer says when it listens: the frame's load event can fire before React has mounted the page in it.
    const ready = ({ source, origin, data }) => {
      if (source !== frame.contentWindow || origin !== location.origin || data !== 'diagram-renderer-ready') return;
      window.removeEventListener('message', ready);
      source.postMessage({ input, theme, sequenceOnly }, location.origin, [channel.port2]);
    };
    const timeout = setTimeout(() => finish(new Error('The diagram renderer timed out. Try a smaller diagram.')), 20000);
    function finish(error, result) {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', abort);
      window.removeEventListener('message', ready);
      channel.port1.close();
      frame.remove();
      if (error) reject(error);
      else resolve(result);
    }
    channel.port1.onmessage = ({ data }) => finish(data.error ? new Error(data.error) : null, data);
    frame.title = 'Local diagram renderer';
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.sandbox = 'allow-scripts allow-same-origin';
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1200px;height:900px;border:0';
    window.addEventListener('message', ready);
    frame.onerror = () => finish(new Error('The local diagram renderer could not be loaded.'));
    frame.src = '/renderers/diagram/';
    signal?.addEventListener('abort', abort, { once: true });
    document.body.append(frame);
  });
}

async function rasterize(svg, width, height) {
  if (width > 8192 || height > 8192 || width * height > 16000000) {
    throw new Error('The diagram is too large for PNG export. Choose SVG or reduce the diagram size.');
  }
  const url = URL.createObjectURL(svg);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize canvas for PNG export.');
    ctx.drawImage(image, 0, 0, width, height);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('The browser could not export the diagram as PNG.');
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Mermaid lists every token it could have accepted; the line itself is more use to the writer. */
export function sequenceError(message, input) {
  const line = Number(message.match(/^(?:Parse|Lexical) error on line (\d+)/)?.[1]);
  if (!line) return message;
  const lines = input.split(/\r?\n/).map((text, index) => ({ text: text.trim(), number: index + 1 }));
  const read = lines.filter(({ text }) => !text.startsWith('%%'));
  while (read.length > 0 && !read[0].text) read.shift();
  const found = read[line - 1];
  if (!found?.text) return 'The diagram ends too early. Close every alt, loop, opt, par, rect and box with its own "end" line.';
  return `Line ${found.number} could not be read: ${found.text}\nA message is written as A->>B: text, with a colon before the text. Each alt, loop, opt, par, rect and box needs its own "end" line.`;
}

function onWhite(markup) {
  const [x, y] = markup.match(/viewBox="([-\d.]+)[\s,]+([-\d.]+)/).slice(1);
  return markup.replace(/^<svg[^>]*>/, `$&<rect x="${x}" y="${y}" width="100%" height="100%" fill="#fff"/>`);
}

function diagramEngine(sequenceOnly) {
  const name = sequenceOnly ? 'sequence-diagram' : 'mermaid-diagram';
  return {
    action: 'Render diagram',
    fields: [
      { ...area('input', 'Mermaid source', sequenceOnly ? sequence : flowchart), rows: 12 },
      pick('theme', 'Theme', Object.keys(themes)),
      pick('format', 'Download format', ['SVG', 'PNG']),
      ...(sequenceOnly
        ? [pick('scale', 'PNG size', ['1×', '2×', '3×'], '2×'), pick('background', 'Background', ['White', 'Transparent'])]
        : []),
    ],
    async run({ input, theme, format, scale = '1×', background }, { signal } = {}) {
      if (!input.trim() || input.length > 25000) {
        throw new Error('Enter Mermaid source with 1 to 25,000 characters.');
      }
      const { markup: drawn, width, height } = await render(input, themes[theme], sequenceOnly, signal).catch((error) => {
        throw sequenceOnly && error instanceof Error ? new Error(sequenceError(error.message, input)) : error;
      });
      // Dark text on no background disappears on a dark page; the Dark theme brings its own background.
      const markup = background === 'White' && theme !== 'Dark' ? onWhite(drawn) : drawn;
      const svg = new Blob([markup], { type: 'image/svg+xml' });
      if (format === 'PNG') {
        const times = Number.parseInt(scale, 10);
        return [{ name: `${name}.png`, blob: await rasterize(svg, width * times, height * times), preview: true }];
      }
      return [{ name: `${name}.svg`, text: markup, blob: svg, preview: true }];
    },
  };
}

export const diagrams = {
  'mermaid-diagram-editor': diagramEngine(false),
  'sequence-diagram-generator': diagramEngine(true),
};
