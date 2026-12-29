import { countValues, describeHistogram, histogramCsv } from '@/lib/image/histogram';
import { csvCell, megapixels, printSize, ratioLabel, svgSize } from '@/lib/image/dimensions';
import { layoutSprites, spriteCss, spriteJson } from '@/lib/image/sprite-layout';
import { sniffFormat, stripMetadata } from '@/lib/image/strip-metadata';

const fileSize = size => size < 1024 ? size + ' bytes' : size < 1048576 ? (size / 1024).toFixed(1) + ' KB' : (size / 1048576).toFixed(2) + ' MB';

/** True for a JPG whose EXIF tag turns it by a quarter turn, so width and height swap on screen. */
async function isTurned(file) {
  try {
    return stripMetadata(new Uint8Array(await file.arrayBuffer())).orientation >= 5;
  } catch {
    // A cut-off JPG still shows; it only cannot be checked for the tag.
    return false;
  }
}

/** One strip per channel on white, so the picture reads the same in light and dark mode. */
function drawHistogram(canvas, context, histogram, isLog) {
  const strips = [['Brightness', histogram.brightness, '#4b5563'], ['Red', histogram.red, '#dc2626'],
    ['Green', histogram.green, '#15803d'], ['Blue', histogram.blue, '#2563eb']];
  if (histogram.alpha[255] < histogram.total) strips.push(['Alpha (opacity)', histogram.alpha, '#7c3aed']);
  const left = 24, bar = 4, plot = 150, step = plot + 62;
  const chart = canvas(left * 2 + 256 * bar, strips.length * step + 12);
  const ctx = context(chart);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, chart.width, chart.height);
  const scale = value => isLog ? Math.log1p(value) : value;
  strips.forEach(([label, bins, color], index) => {
    const base = index * step + 36 + plot;
    const highest = Math.max(1, ...bins);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, left, base - plot - 12);
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('tallest bar: ' + highest.toLocaleString('en-US') + (highest === 1 ? ' pixel' : ' pixels'), left + 256 * bar, base - plot - 12);
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(left, base - plot, 256 * bar, plot);
    ctx.fillStyle = color;
    bins.forEach((count, value) => {
      if (!count) return;
      const height = Math.max(1, scale(count) / scale(highest) * plot);
      ctx.fillRect(left + value * bar, base - height, bar, height);
    });
    ctx.fillStyle = '#111827';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const value of [0, 64, 128, 192, 255]) ctx.fillText(String(value), left + (value + .5) * bar, base + 18);
  });
  return chart;
}

export function createInspectTools({ imageFiles, pick, number, flag, choice, filesOrThrow, decodeImage, canvas, context, imageData, drawSource, imageResult, filename, withImages }) {
  return {
    'image-histogram': {
      action: 'Draw the histogram',
      fields: [imageFiles(), choice('scale', 'Height of the bars', ['Linear', 'Logarithmic (shows rare values)']),
        flag('alpha', 'Count fully transparent pixels too')],
      async run({ files, alpha, scale }) {
        const file = filesOrThrow(files)[0];
        const picture = await decodeImage(file);
        try {
          const { data, width, height } = imageData(drawSource(picture));
          const histogram = countValues(data, alpha);
          const name = filename(file.name) + '-histogram';
          const chart = await imageResult(drawHistogram(canvas, context, histogram, scale !== 'Linear'), name, 'PNG');
          return [{ ...chart, text: describeHistogram(histogram, width, height) },
            { name: name + '.csv', blob: new Blob([histogramCsv(histogram)], { type: 'text/csv' }) }];
        } finally {
          picture.close?.();
        }
      },
    },

    'sprite-sheet-generator': {
      action: 'Make the sprite sheet',
      fields: [imageFiles(true), number('columns', 'Columns', 4, 1, 64), number('gap', 'Space between images (px)', 2, 0, 100),
        number('side', 'Shrink images to at most (px, 0 = keep their size)', 0, 0, 2048)],
      run: values => withImages(values.files, async (images, files) => {
        const [columns, gap, maxSide] = ['columns', 'gap', 'side'].map(name => Number(values[name]));
        if (![columns, gap, maxSide].every(value => Number.isInteger(value) && value >= 0) || columns < 1) {
          throw new Error('Use whole numbers for columns, space and size, with at least one column.');
        }
        const sheet = layoutSprites(images.map((image, index) => ({ name: files[index].name, width: image.width, height: image.height })),
          { columns, gap, maxSide });
        const surface = canvas(sheet.width, sheet.height);
        const ctx = context(surface);
        ctx.imageSmoothingQuality = 'high';
        sheet.frames.forEach(({ x, y, width, height }, index) => ctx.drawImage(images[index], x, y, width, height));
        const css = spriteCss(sheet), json = spriteJson(sheet);
        const picture = await imageResult(surface, 'sprites', 'PNG');
        return [{ ...picture, text: files.length + ' images · sheet ' + sheet.width + ' × ' + sheet.height + ' px · cell ' + sheet.cellWidth + ' × ' + sheet.cellHeight + ' px' },
          { name: 'sprites.css', text: css, blob: new Blob([css], { type: 'text/css' }) },
          { name: 'sprites.json', text: json, blob: new Blob([json], { type: 'application/json' }) }];
      }),
    },

    'image-dimensions': {
      action: 'Show dimensions',
      fields: [imageFiles(true)],
      async run({ files }) {
        const reports = [], rows = [['file', 'width', 'height', 'ratio', 'megapixels', 'bytes'].join(',')];
        for (const file of filesOrThrow(files)) {
          let image;
          try {
            const vector = file.type === 'image/svg+xml' || /\.svg$/i.test(file.name) ? svgSize(await file.text()) : null;
            const notes = [];
            if (!vector) image = await decodeImage(file);
            const { width, height } = vector ?? image;
            if (!width || !height) throw new Error('This picture has no size of its own.');
            if (vector) notes.push('An SVG has no fixed pixels: this is the size it asks for, and it can be drawn at any other.');
            else if (sniffFormat(new Uint8Array(await file.slice(0, 32).arrayBuffer())) === 'jpeg') {
              if (await isTurned(file)) notes.push('Stored as ' + height + ' × ' + width + ' and turned by a rotation tag. Some programs and upload forms ignore that tag.');
            }
            const ratio = ratioLabel(width, height);
            reports.push([file.name, width + ' × ' + height + ' px', 'Aspect ratio ' + ratio, megapixels(width, height) + ' megapixels',
              ...vector ? [] : ['Printed at 300 DPI: ' + printSize(width, height)], 'File size ' + fileSize(file.size), ...notes].join('\n'));
            rows.push([file.name, width, height, ratio, megapixels(width, height), file.size].map(csvCell).join(','));
          } catch (error) {
            if (files.length === 1) throw error;
            reports.push(file.name + '\n' + (error?.message ?? 'Could not be opened.'));
          } finally {
            image?.close?.();
          }
        }
        return [{ name: 'image-dimensions.csv', text: reports.join('\n\n'), blob: new Blob([rows.join('\n') + '\n'], { type: 'text/csv' }) }];
      },
    },

    'gif-frames': {
      action: 'Extract frames',
      fields: [pick('image/gif,.gif', false, 'Animated GIF'), number('limit', 'Maximum frames', 60, 1, 500)],
      async run(values, { signal, onProgress } = {}) {
        const [file] = filesOrThrow(values.files);
        const limit = Number(values.limit);
        if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new Error('Enter a whole number of frames from 1 to 500.');
        const { parseGIF, decompressFrame } = await import('gifuct-js');
        let gif;
        try {
          gif = parseGIF(await file.arrayBuffer());
        } catch {
          throw new Error('This file is not a GIF, or it is damaged.');
        }
        const all = gif.frames.filter(item => item.image);
        if (!all.length) throw new Error('No frames were found in this GIF.');
        const loop = gif.frames.find(item => /^(NETSCAPE2\.0|ANIMEXTS1\.0)$/.test(item.application?.id ?? ''))?.application.blocks;
        const base = canvas(gif.lsd.width, gif.lsd.height);
        const ctx = context(base);
        const chosen = all.slice(0, limit);
        const digits = String(chosen.length).length;
        const results = [], timing = [];
        for (const [index, frame] of chosen.entries()) {
          signal?.throwIfAborted();
          const { dims, patch, disposalType, delay } = decompressFrame(frame, gif.gct, true);
          const before = disposalType === 3 ? imageData(base) : null;
          const tile = canvas(dims.width, dims.height);
          context(tile).putImageData(new ImageData(new Uint8ClampedArray(patch), dims.width, dims.height), 0, 0);
          ctx.drawImage(tile, dims.left, dims.top);
          const picture = await imageResult(base, filename(file.name) + '-' + String(index + 1).padStart(digits, '0'), 'PNG');
          const ms = delay ?? 0;
          timing.push({ file: picture.name, delayMs: ms });
          results.push({ ...picture, text: 'Frame ' + (index + 1) + ' of ' + all.length + ' · shown for ' + ms + ' ms' });
          if (disposalType === 2) ctx.clearRect(dims.left, dims.top, dims.width, dims.height);
          if (before) ctx.putImageData(before, 0, 0);
          onProgress?.((index + 1) / chosen.length * 100, 'Frame ' + (index + 1) + ' of ' + chosen.length);
        }
        const plays = !loop ? 1 : loop[1] + loop[2] * 256;
        const report = { file: file.name, width: gif.lsd.width, height: gif.lsd.height, framesInFile: all.length, framesExported: chosen.length,
          loop: !loop ? 'plays once' : plays === 0 ? 'loops forever' : 'repeats ' + plays + ' times', totalMs: timing.reduce((sum, { delayMs }) => sum + delayMs, 0), frames: timing };
        const summary = all.length + (all.length === 1 ? ' frame' : ' frames') + ' in the file, ' + gif.lsd.width + ' × ' + gif.lsd.height + ' px, ' + report.loop +
          (chosen.length < all.length ? '\nOnly the first ' + chosen.length + ' were exported. Raise "Maximum frames" to get the rest.' : '');
        return [{ name: filename(file.name) + '-timing.json', text: summary, blob: new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }) }, ...results];
      },
    },
  };
}
