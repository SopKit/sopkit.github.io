function corners(raw, width, height) {
  const rows = raw.trim().split(/\r?\n/).map(line => line.trim().split(/[,\s]+/).map(value => value ? Number(value) : NaN));
  if (rows.length !== 4 || rows.some(row => row.length !== 2 || row.some(value => !Number.isFinite(value) || value < 0 || value > 100))) {
    throw new Error('Enter four points as x and y percentages, from top left clockwise.');
  }
  const points = rows.map(([x, y]) => [x * (width - 1) / 100, y * (height - 1) / 100]);
  const positive = points.every(([x, y], index) => {
    const [nx, ny] = points[(index + 1) % 4], [mx, my] = points[(index + 2) % 4];
    return (nx - x) * (my - ny) - (ny - y) * (mx - nx) > 1e-6;
  });
  if (!positive) throw new Error('The points must form a clockwise quadrilateral without overlapping sides.');
  return points;
}

export function perspectiveCrop(source, coordinates, width, height) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners(coordinates, source.width, source.height);
  const distance = (x, y) => Math.hypot(x, y);
  let w = width, h = height;
  if (!w) w = Math.round(Math.max(distance(x1 - x0, y1 - y0), distance(x2 - x3, y2 - y3))) + 1;
  if (!h) h = Math.round(Math.max(distance(x3 - x0, y3 - y0), distance(x2 - x1, y2 - y1))) + 1;
  if (![w, h].every(Number.isInteger) || w < 2 || h < 2 || w > 4096 || h > 4096 || w * h > 16000000) {
    throw new Error('Use output dimensions from 2 to 4,096 pixels and at most 16 million pixels total.');
  }
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const denominator = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(denominator) < 1e-8) throw new Error('The corner coordinates do not define a usable quadrilateral.');
  const g = (sx * dy2 - dx2 * sy) / denominator, k = (dx1 * sy - sx * dy1) / denominator;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const output = new ImageData(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1), divisor = g * u + k * v + 1;
      const px = Math.max(0, Math.min(source.width - 1, (a * u + b * v + x0) / divisor));
      const py = Math.max(0, Math.min(source.height - 1, (d * u + e * v + y0) / divisor));
      const ix = Math.floor(px), iy = Math.floor(py);
      const fx = px - ix, fy = py - iy;
      const xNext = Math.min(ix + 1, source.width - 1), yNext = Math.min(iy + 1, source.height - 1);
      const p1 = (iy * source.width + ix) * 4, p2 = (iy * source.width + xNext) * 4;
      const p3 = (yNext * source.width + ix) * 4, p4 = (yNext * source.width + xNext) * 4;
      const target = (y * w + x) * 4;
      const a1 = (1 - fy) * (1 - fx) * source.data[p1 + 3], a2 = (1 - fy) * fx * source.data[p2 + 3];
      const a3 = fy * (1 - fx) * source.data[p3 + 3], a4 = fy * fx * source.data[p4 + 3];
      const alpha = a1 + a2 + a3 + a4;
      output.data[target + 3] = alpha;
      if (alpha > 0) for (let channel = 0; channel < 3; channel++) {
        output.data[target + channel] = (a1 * source.data[p1 + channel] + a2 * source.data[p2 + channel] +
          a3 * source.data[p3 + channel] + a4 * source.data[p4 + channel]) / alpha;
      }
    }
  }
  return output;
}

export function removeBorderColor(pixels, { shade, tolerance }) {
  const { width, height, data } = pixels;
  const size = width * height;
  if (size > 16000000) throw new Error('Use an image with at most 16 million pixels.');
  const threshold = Number(tolerance);
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 255) throw new Error('Use a tolerance from 0 to 255.');
  const color = [1, 3, 5].map(offset => parseInt(shade.slice(offset, offset + 2), 16));
  if (!/^#[a-f\d]{6}$/i.test(shade)) throw new Error('Choose a valid background color.');
  const seen = new Uint8Array(size);
  const queue = new Uint32Array(size);
  let count = 0;
  function offer(index) {
    if (seen[index]) return;
    seen[index] = 1;
    const start = index * 4;
    if (data[start + 3] !== 0 && color.some((channel, i) => Math.abs(data[start + i] - channel) > threshold)) return;
    data[start + 3] = 0;
    queue[count++] = index;
  }
  for (let x = 0; x < width; x++) { offer(x); offer((height - 1) * width + x); }
  for (let y = 1; y < height - 1; y++) { offer(y * width); offer(y * width + width - 1); }
  for (let index = 0; index < count; index++) {
    const current = queue[index], x = current % width;
    if (x > 0) offer(current - 1);
    if (x < width - 1) offer(current + 1);
    if (current >= width) offer(current - width);
    if (current < size - width) offer(current + width);
  }
  return pixels;
}
