function turn([ax, ay], [bx, by], [cx, cy]) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function hull(points) {
  const ordered = points.sort(([ax, ay], [bx, by]) => ax - bx || ay - by);
  function half(all) {
    const result = [];
    for (const point of all) {
      while (result.length > 1 && turn(result.at(-2), result.at(-1), point) <= 0) result.pop();
      result.push(point);
    }
    return result.slice(0, -1);
  }
  return [...half(ordered), ...half(ordered.reverse())];
}

function edgeStrength({ width, height, data }) {
  const gray = new Float32Array(width * height);
  for (let i = 0; i < gray.length; i++) {
    const pixel = i * 4;
    const alpha = data[pixel + 3] / 255;
    gray[i] = alpha * (.2126 * data[pixel] + .7152 * data[pixel + 1] + .0722 * data[pixel + 2]) + (1 - alpha) * 128;
  }
  const gradient = new Uint16Array(gray.length);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const gx = gray[i - width + 1] + 2 * gray[i + 1] + gray[i + width + 1] -
        gray[i - width - 1] - 2 * gray[i - 1] - gray[i + width - 1];
      const gy = gray[i + width - 1] + 2 * gray[i + width] + gray[i + width + 1] -
        gray[i - width - 1] - 2 * gray[i - width] - gray[i - width + 1];
      gradient[i] = Math.hypot(gx, gy) / 4;
    }
  }
  return gradient;
}

function quadFor(outline) {
  if (outline.length < 4) return null;
  const corners = outline.slice();
  while (corners.length > 4) {
    let smallest = Infinity;
    let remove = 0;
    for (let i = 0; i < corners.length; i++) {
      const area = turn(corners.at(i - 1), corners[i], corners[(i + 1) % corners.length]);
      if (area < smallest) {
        smallest = area;
        remove = i;
      }
    }
    corners.splice(remove, 1);
  }
  const start = corners.reduce((best, point, i) => point[0] + point[1] < corners[best][0] + corners[best][1] ? i : best, 0);
  return [...corners.slice(start), ...corners.slice(0, start)];
}

function candidate(quad, width, height, gradient, threshold) {
  const minimumSide = Math.min(width, height) * .17;
  const tolerance = 2;
  if (quad.some(([x, y]) => x < 3 || y < 3 || x >= width - 3 || y >= height - 3)) return 0;
  let score = 0;
  let area = 0;
  for (let side = 0; side < 4; side++) {
    const [x, y] = quad[side], [nx, ny] = quad[(side + 1) % 4];
    const dx = nx - x, dy = ny - y;
    const length = Math.hypot(dx, dy);
    if (length < minimumSide || turn(quad.at(side - 1), quad[side], quad[(side + 1) % 4]) < minimumSide ** 2 * .4) return 0;
    let supported = 0;
    const samples = 32;
    for (let j = 0; j < samples; j++) {
      const ratio = (j + .5) / samples;
      const px = x + ratio * dx, py = y + ratio * dy;
      let strength = 0;
      for (let offset = -tolerance; offset <= tolerance; offset++) {
        const xx = Math.round(px - offset * dy / length), yy = Math.round(py + offset * dx / length);
        strength = Math.max(strength, gradient[yy * width + xx]);
      }
      if (strength >= threshold) supported++;
    }
    if (supported < samples * .7) return 0;
    score += supported / samples;
    area += x * ny - nx * y;
  }
  const areaRatio = area / (2 * width * height);
  return areaRatio < .11 ? 0 : areaRatio * score;
}

export function detectDocumentEdges(pixels) {
  const { width, height } = pixels;
  if (Math.min(width, height) < 48) throw new Error('Use an image at least 48 pixels wide and tall.');
  const gradient = edgeStrength(pixels);
  let best = null, bestScore = 0;
  const queue = new Uint32Array(gradient.length);
  const deltas = [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1];
  for (const threshold of [16, 29, 48, 72]) {
    const seen = new Uint8Array(gradient.length);
    for (let start = width + 1; start < gradient.length - width - 1; start++) {
      if (seen[start] || gradient[start] < threshold) continue;
      seen[start] = 1;
      queue[0] = start;
      let length = 1;
      for (let i = 0; i < length; i++) {
        for (const delta of deltas) {
          const next = queue[i] + delta;
          if (!seen[next] && gradient[next] >= threshold) {
            seen[next] = 1;
            queue[length++] = next;
          }
        }
      }
      if (length < Math.min(width, height) || length > gradient.length * .55) continue;
      const outline = hull(Array.from(queue.subarray(0, length), offset => [offset % width, Math.floor(offset / width)]));
      const quad = quadFor(outline);
      if (!quad) continue;
      const score = candidate(quad, width, height, gradient, threshold);
      if (score > bestScore) {
        bestScore = score;
        best = quad;
      }
    }
  }
  if (!best) throw new Error('Could not find four clear page edges. Try a contrasting background or use Document Perspective Crop to enter the corners.');
  return best.map(([x, y]) => [x * 100 / (width - 1), y * 100 / (height - 1)]);
}
