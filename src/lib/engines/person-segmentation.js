import { files, pick } from './common.js';

const accept = '.png,.jpg,.jpeg,.webp,.avif,.bmp,image/png,image/jpeg,image/webp,image/avif,image/bmp';
const cutout = 'Transparent PNG';
const mask = 'Grayscale mask PNG';

function renderPerson(file, grayscale, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const channel = new MessageChannel();
    const frame = document.createElement('iframe');
    let finished = false;
    const cancel = () => finish(signal.reason);
    const timer = setTimeout(() => finish(new Error('The local person segmentation did not finish in time.')), 45_000);
    function finish(error, data) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
      channel.port1.close();
      frame.remove();
      if (error) reject(error);
      else resolve(data);
    }
    channel.port1.onmessage = ({ data }) => {
      if (data.error) finish(new Error(data.error));
      else if (data.blob instanceof Blob) finish(null, data);
      else finish(new Error('The local person segmentation returned no image.'));
    };
    frame.title = 'Local person segmentation';
    frame.hidden = true;
    frame.sandbox = 'allow-scripts allow-same-origin';
    frame.onload = () => frame.contentWindow.postMessage({ file, grayscale }, location.origin, [channel.port2]);
    frame.onerror = () => finish(new Error('Could not open the local person segmentation runtime.'));
    frame.src = '/renderers/person-segmentation/';
    signal?.addEventListener('abort', cancel, { once: true });
    document.body.append(frame);
  });
}

export const personSegmentation = {
  'person-background-remover': {
    action: 'Extract person',
    fields: [files('files', 'Photo with a person (one still frame per image)', accept),
      pick('mode', 'Output', [cutout, mask])],
    async run({ files, mode = cutout }, { signal } = {}) {
      const input = files?.[0];
      if (!input?.size || input.size > 32 * 1024 * 1024) throw new Error('Choose a nonempty image up to 32 MiB.');
      const grayscale = mode === mask;
      const { blob, width, height, detected } = await renderPerson(input, grayscale, signal);
      const stem = input.name.replace(/\.[^.]+$/, '') || 'image';
      const description = grayscale ? 'White marks the estimated person and black marks the background.'
        : 'Estimated person cutout with a transparent background.';
      return [{ name: stem + (grayscale ? '-person-mask.png' : '-person.png'), blob,
        text: width + ' × ' + height + ' px · ' + (detected ? description : 'No prominent person detected in this image.') }];
    },
  },
};
