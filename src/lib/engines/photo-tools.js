// Batch transform, caption bar, rounded corners, square canvas, splitter and
// combiner. The interactive photo tools (crop, rotate, text, redact, editor)
// are React components in src/components/tools/image.
import { blur } from '@/lib/image/photo-adjust';
import { fontString, wrapText } from '@/lib/image/text-draw';

const SAME = 'Same as original';
const FONT_LABELS = { Sans: 'sans', Serif: 'serif', Typewriter: 'mono', 'Heavy (Impact)': 'heavy', Handwriting: 'hand' };

/** Browsers write JPEG, PNG and WebP; HEIC photos become JPEG, everything else PNG. */
const formatOf = file => /jpe?g|hei[cf]/i.test(file.type) || /\.(jpe?g|jfif|hei[cf])$/i.test(file.name) ? 'JPEG' :
  /webp/i.test(file.type) || /\.webp$/i.test(file.name) ? 'WebP' : 'PNG';

export function createPhotoTools({ imageFiles, filesOrThrow, decodeImage, canvas, context, cropTo, rotateImage, imageResult,
  filename, number, choice, color, flag, field }) {
  const saveFields = [choice('format', 'Save as', [SAME, 'JPEG', 'PNG', 'WebP']), number('quality', 'Quality of JPEG and WebP (%)', 92, 1, 100)];

  /** Reads a number field and names it when the value cannot be used. */
  function amount(values, definition) {
    const value = Number(values[definition.name]);
    if (values[definition.name] === '' || !Number.isFinite(value) || value < definition.min || value > definition.max) {
      throw new Error(definition.label + ': enter a number from ' + definition.min + ' to ' + definition.max + '.');
    }
    return value;
  }

  const wanted = (values, file) => !values.format || values.format === SAME ? formatOf(file) : values.format;

  /** One result per picture. A picture that fails is named at the end and does not stop the others. */
  function eachPhoto(action, fields, draw, suffix, pickFormat = wanted) {
    return {
      action, fields: [imageFiles(true), ...fields, ...saveFields],
      async run(values, { signal, onProgress } = {}) {
        const files = filesOrThrow(values.files), results = [], problems = [];
        for (const [index, file] of files.entries()) {
          signal?.throwIfAborted();
          if (files.length > 1) onProgress?.(index / files.length * 100, 'Picture ' + (index + 1) + ' of ' + files.length);
          let image;
          try {
            image = await decodeImage(file);
            const result = draw(image, values, file);
            results.push(await imageResult(result, filename(file.name) + suffix, pickFormat(values, file), { quality: values.quality, background: values.background }));
          } catch (error) {
            if (files.length === 1) throw error;
            problems.push(file.name + ': ' + error.message);
          } finally {
            image?.close?.();
          }
        }
        if (!results.length) throw new Error(problems.join(' '));
        return problems.length ? [...results, { name: 'Not done', text: problems.join('\n') }] : results;
      },
    };
  }

  /* ----------------------------- transform ------------------------------- */

  const crop = { x: number('x', 'Cut from the left (px)', 0), y: number('y', 'Cut from the top (px)', 0),
    width: number('width', 'Crop width in px (0 = all)', 0), height: number('height', 'Crop height in px (0 = all)', 0) };
  const angle = number('angle', 'Turn clockwise (degrees)', 0, -360, 360);
  const frame = number('padding', 'Frame width (px)', 0, 0, 500);
  const transform = eachPhoto('Change all photos', [
    choice('ratio', 'Crop to shape', ['Free', '1:1', '4:5', '3:4', '2:3', '9:16', '4:3', '3:2', '16:9']), crop.x, crop.y, crop.width, crop.height,
    angle, flag('horizontal', 'Flip left-right'), flag('vertical', 'Flip top-bottom'), frame, color('background', 'Frame color', '#ffffff'),
  ], (image, values) => {
    const [x, y, width, height] = Object.values(crop).map(definition => amount(values, definition));
    const degrees = amount(values, angle), border = Math.round(amount(values, frame));
    if (!(x || y || width || height || degrees % 360 || border || values.horizontal || values.vertical || values.ratio !== 'Free')) {
      throw new Error('Nothing to change yet. Pick a shape, a turn, a flip or a frame first.');
    }
    if (x >= image.width || y >= image.height) {
      throw new Error('the picture is only ' + image.width + ' × ' + image.height + ' px, so the crop starts outside it.');
    }
    const turned = rotateImage(cropTo(image, { x, y, width, height, ratio: values.ratio }), { ...values, angle: degrees });
    if (!border) return turned;
    const result = canvas(turned.width + border * 2, turned.height + border * 2), ctx = context(result);
    ctx.fillStyle = values.background;
    ctx.fillRect(0, 0, result.width, result.height);
    ctx.drawImage(turned, border, border);
    return result;
  }, '-changed');

  /* ------------------------------ caption --------------------------------- */

  const textSize = number('textSize', 'Text size (% of the picture width)', 4, 1, 20);
  const caption = eachPhoto('Add caption', [
    field('caption', 'Caption', 'textarea', 'A caption'), choice('position', 'Position', ['Below the picture', 'Above the picture']),
    textSize, choice('align', 'Align', ['Center', 'Left', 'Right']), choice('font', 'Font', Object.keys(FONT_LABELS)),
    color('background', 'Bar color', '#ffffff'), color('textColor', 'Text color', '#1d1825'),
  ], (image, values) => {
    const text = String(values.caption ?? '').trim();
    if (!text) throw new Error('Type the caption first.');
    const size = Math.max(8, Math.round(image.width * amount(values, textSize) / 100));
    const pad = Math.round(size * .9);
    const font = fontString({ font: FONT_LABELS[values.font] ?? 'sans', size, bold: values.font !== 'Heavy (Impact)', italic: false });
    const measure = context(canvas(1, 1));
    measure.font = font;
    const lines = wrapText(text, Math.max(size, image.width - pad * 2), line => measure.measureText(line).width);
    const line = Math.round(size * 1.35);
    const bar = lines.length * line + pad * 2;
    const isAbove = values.position === 'Above the picture';
    const result = canvas(image.width, image.height + bar), ctx = context(result);
    ctx.drawImage(image, 0, isAbove ? bar : 0);
    ctx.fillStyle = values.background;
    ctx.fillRect(0, isAbove ? 0 : image.height, result.width, bar);
    ctx.font = font;
    ctx.fillStyle = values.textColor;
    ctx.textBaseline = 'middle';
    ctx.textAlign = values.align.toLowerCase();
    const x = { Center: image.width / 2, Left: pad, Right: image.width - pad }[values.align];
    lines.forEach((words, index) => ctx.fillText(words, x, (isAbove ? 0 : image.height) + pad + (index + .5) * line));
    return result;
  }, '-caption');

  /* -------------------------- rounded corners ----------------------------- */

  const radius = number('radius', 'Corner radius', 10, 0, 5000);
  const isClear = values => values.fill === 'Transparent';
  /** A clear area needs PNG or WebP, so a JPEG photo is saved as PNG. */
  const clearFormat = (values, file) => {
    const format = wanted(values, file);
    return isClear(values) && format === 'JPEG' ? 'PNG' : format;
  };
  const checkClear = values => {
    if (isClear(values) && values.format === 'JPEG') throw new Error('JPEG has no transparency. Choose PNG or WebP, or fill the area with a color.');
  };
  const round = eachPhoto('Round the corners', [
    radius, choice('unit', 'Radius is in', ['% of the shorter side', 'pixels']),
    choice('fill', 'Corners', ['Transparent', 'Solid color']), color('background', 'Corner color', '#ffffff'),
  ], (image, values) => {
    checkClear(values);
    const typed = amount(values, radius), half = Math.min(image.width, image.height) / 2;
    const result = canvas(image.width, image.height), ctx = context(result);
    if (!isClear(values)) {
      ctx.fillStyle = values.background;
      ctx.fillRect(0, 0, result.width, result.height);
    }
    ctx.beginPath();
    ctx.roundRect(0, 0, result.width, result.height, Math.min(half, values.unit === 'pixels' ? typed : half * 2 * typed / 100));
    ctx.clip();
    ctx.drawImage(image, 0, 0);
    return result;
  }, '-rounded', clearFormat);

  /* ------------------------------- square --------------------------------- */

  const space = number('space', 'Extra space around (% of the square)', 0, 0, 40);
  /** A blurred copy that covers the square. It is blurred small and enlarged, which looks the same and is fast. */
  function softCopy(image, side) {
    const small = canvas(160, 160), ctx = context(small);
    const scale = 160 / Math.min(image.width, image.height);
    ctx.drawImage(image, 80 - image.width * scale / 2, 80 - image.height * scale / 2, image.width * scale, image.height * scale);
    const pixels = ctx.getImageData(0, 0, 160, 160);
    blur(pixels.data, 160, 160, 6);
    ctx.putImageData(pixels, 0, 0);
    const result = canvas(side, side), wide = context(result);
    wide.imageSmoothingQuality = 'high';
    // Four pixels are cut on each side: the blur has less to mix there.
    wide.drawImage(small, 4, 4, 152, 152, 0, 0, side, side);
    return result;
  }
  const square = eachPhoto('Make square', [
    choice('fill', 'Fill the space with', ['Transparent', 'Solid color', 'Blurred photo']), color('background', 'Color', '#ffffff'), space,
  ], (image, values) => {
    checkClear(values);
    const side = Math.round(Math.max(image.width, image.height) / (1 - amount(values, space) / 50));
    const result = values.fill === 'Blurred photo' ? softCopy(image, side) : canvas(side, side), ctx = context(result);
    if (values.fill === 'Solid color') {
      ctx.fillStyle = values.background;
      ctx.fillRect(0, 0, side, side);
    }
    ctx.drawImage(image, Math.floor((side - image.width) / 2), Math.floor((side - image.height) / 2));
    return result;
  }, '-square', clearFormat);

  /* -------------------------- split and combine --------------------------- */

  const columns = number('columns', 'Columns', 3, 1, 20), rows = number('rows', 'Rows', 3, 1, 20);
  const split = {
    action: 'Split picture', fields: [imageFiles(), columns, rows, ...saveFields],
    async run(values, { signal, onProgress } = {}) {
      const [file] = filesOrThrow(values.files);
      const [across, down] = [amount(values, columns), amount(values, rows)].map(Math.floor);
      if (across * down < 2) throw new Error('Choose at least two columns or two rows.');
      const image = await decodeImage(file), results = [];
      try {
        if (image.width < across || image.height < down) throw new Error('This picture has fewer pixels than that. Use fewer columns or rows.');
        for (let row = 0; row < down; row++) {
          for (let column = 0; column < across; column++) {
            signal?.throwIfAborted();
            onProgress?.((row * across + column) / (across * down) * 100, 'Cutting');
            // Rounded edges are shared by neighbours, so no pixel is lost or used twice.
            const x = Math.round(column * image.width / across), y = Math.round(row * image.height / down);
            const width = Math.round((column + 1) * image.width / across) - x, height = Math.round((row + 1) * image.height / down) - y;
            results.push(await imageResult(cropTo(image, { x, y, width, height }), filename(file.name) + '-row' + (row + 1) + '-col' + (column + 1), wanted(values, file), values));
          }
        }
        return results;
      } finally {
        image.close?.();
      }
    },
  };

  const gap = number('gap', 'Gap (px)', 0, 0, 1000);
  const combine = {
    action: 'Join pictures',
    fields: [imageFiles(true), choice('direction', 'Place them', ['Side by side', 'On top of each other']),
      choice('sizes', 'Different sizes', ['Shrink to the smallest', 'Enlarge to the largest', 'Leave as they are']),
      gap, color('background', 'Gap and background color', '#ffffff'), ...saveFields],
    async run(values, { signal } = {}) {
      const files = filesOrThrow(values.files);
      if (files.length < 2) throw new Error('Choose at least two pictures to join.');
      const isRow = values.direction !== 'On top of each other', space = amount(values, gap), images = [];
      try {
        for (const file of files) {
          signal?.throwIfAborted();
          images.push(await decodeImage(file));
        }
        const across = image => isRow ? image.height : image.width;
        const goal = values.sizes === 'Leave as they are' ? 0 :
          (values.sizes === 'Enlarge to the largest' ? Math.max : Math.min)(...images.map(across));
        const sizes = images.map(image => {
          const scale = goal ? goal / across(image) : 1;
          return { width: Math.max(1, Math.round(image.width * scale)), height: Math.max(1, Math.round(image.height * scale)) };
        });
        const total = key => sizes.reduce((sum, size) => sum + size[key], 0) + space * (sizes.length - 1);
        const widest = key => Math.max(...sizes.map(size => size[key]));
        const result = canvas(isRow ? total('width') : widest('width'), isRow ? widest('height') : total('height')), ctx = context(result);
        ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = values.background;
        ctx.fillRect(0, 0, result.width, result.height);
        let offset = 0;
        images.forEach((image, index) => {
          const { width, height } = sizes[index];
          ctx.drawImage(image, isRow ? offset : Math.round((result.width - width) / 2), isRow ? Math.round((result.height - height) / 2) : offset, width, height);
          offset += (isRow ? width : height) + space;
        });
        const kinds = new Set(files.map(formatOf));
        const format = values.format === SAME ? (kinds.size === 1 ? [...kinds][0] : 'PNG') : values.format;
        return [await imageResult(result, 'joined-' + files.length + '-pictures', format, values)];
      } finally {
        images.forEach(image => image.close?.());
      }
    },
  };

  return {
    'image-transform': transform, 'add-caption': caption, 'rounded-corners': round,
    'image-pad-square': square, 'image-split': split, 'image-combine': combine,
  };
}
