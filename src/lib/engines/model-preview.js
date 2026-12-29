import { Box3, DoubleSide, LoadingManager, Matrix4, Mesh, MeshStandardMaterial, ShapeUtils, Vector2, Vector3 } from 'three';

const MiB = 1024 * 1024;
export const maxModelBytes = 200 * MiB;
const maxVertices = 12_000_000;
const maxTriangles = 4_000_000;
const maxMeshes = 4096;
const maxDimension = 1e12;
const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const integer = /^[+-]?\d+$/;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const bounded = value => Number.isFinite(value) && Math.abs(value) <= maxDimension;
const whole = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;

const asText = bytes => new TextDecoder().decode(bytes);

function geometryBudget(meshes, vertices, triangles) {
  if (meshes > maxMeshes || vertices > maxVertices || triangles > maxTriangles) {
    throw new Error('This model is too large for the browser: the limits are 4 million triangles, 12 million vertices and 4,096 parts.');
  }
}

function numberToken(token, description) {
  const value = Number(token);
  if (!numeric.test(token) || !bounded(value)) throw new Error('Invalid numeric ' + description + '.');
  return value;
}

const baseName = path => decodeURIComponent(path).split(/[\\/]/).pop().toLowerCase();

/** The JSON part of a GLB or glTF file, read only to give clear messages. The loader reads the file again. */
function gltfJson(bytes, format) {
  let source = bytes;
  if (format === 'GLB') {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (view.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67) throw new Error('This is not a GLB file.');
    if (view.getUint32(4, true) !== 2) throw new Error('This GLB is made for glTF 1.0. Export it again as glTF 2.0.');
    if (view.getUint32(8, true) > view.byteLength) throw new Error('The GLB file is cut off. Download or export it again.');
    source = bytes.subarray(20, 20 + view.getUint32(12, true));
  }
  let json;
  try { json = JSON.parse(asText(source)); } catch { throw new Error('The scene description in this ' + format + ' file is damaged.'); }
  if (!record(json) || !String(json.asset?.version ?? '').startsWith('2')) throw new Error('Use a file made for glTF 2.0.');
  return json;
}

/** Lets a loader read data inside the file and files that were dropped with it, and nothing else. */
function localManager(others, resources) {
  const manager = new LoadingManager();
  manager.setURLModifier(address => {
    if (/^(?:blob|data):/.test(address)) return address;
    const file = others.find(other => other.name.toLowerCase() === baseName(address));
    if (!file) throw new Error('Missing file: ' + baseName(address));
    const url = URL.createObjectURL(file);
    resources.urls.push(url);
    return url;
  });
  return manager;
}

async function parseGltf(bytes, format, others, resources, warnings) {
  const json = gltfJson(bytes, format);
  const required = Array.isArray(json.extensionsRequired) ? json.extensionsRequired : [];
  if (required.includes('KHR_draco_mesh_compression')) throw new Error('The shapes in this file are packed with Draco, which this viewer does not unpack. Export the model without mesh compression.');
  if (required.includes('KHR_texture_basisu')) throw new Error('The textures in this file are KTX2, which this viewer does not read. Export the model with PNG, JPEG or WebP textures.');
  const outside = (json.buffers ?? []).filter(entry => typeof entry.uri === 'string' && !entry.uri.startsWith('data:'));
  const missing = outside.map(entry => baseName(entry.uri)).filter(name => !others.some(other => other.name.toLowerCase() === name));
  if (missing.length) throw new Error('This model keeps its shapes in another file. Select ' + missing.slice(0, 3).join(', ') + ' together with it, or export the model as GLB.');
  const pictures = (json.images ?? []).filter(entry => typeof entry.uri === 'string' && !entry.uri.startsWith('data:')).map(entry => baseName(entry.uri))
    .filter(name => !others.some(other => other.name.toLowerCase() === name));
  if (pictures.length) warnings.push('Textures not found: ' + pictures.slice(0, 5).join(', ') + '. Select them together with the model to see them.');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const loader = new GLTFLoader(localManager(others, resources));
  if ([...required, ...(json.extensionsUsed ?? [])].some(name => name.endsWith('meshopt_compression'))) {
    loader.setMeshoptDecoder((await import('three/addons/libs/meshopt_decoder.module.js')).MeshoptDecoder);
  }
  let loaded;
  try { loaded = await loader.parseAsync(format === 'GLB' ? bytes.buffer : asText(bytes), ''); }
  catch (error) { throw new Error('The model could not be read: ' + String(error?.message ?? error).replace(/^THREE\.\w+: /, '')); }
  resources.roots.push(...loaded.scenes);
  resources.animations = loaded.animations;
  return loaded.scene;
}

async function parsePly(bytes, resources) {
  const { PLYLoader } = await import('three/addons/loaders/PLYLoader.js');
  let geometry;
  try { geometry = new PLYLoader().parse(bytes.buffer); } catch { throw new Error('This PLY file is damaged.'); }
  if (!geometry.getIndex()) throw new Error('This PLY file holds only points. The viewer shows models with faces.');
  const colors = geometry.hasAttribute('color');
  const result = new Mesh(geometry, new MeshStandardMaterial({ color: colors ? 0xffffff : 0xb9c9e8, vertexColors: colors, side: DoubleSide, flatShading: !geometry.hasAttribute('normal') }));
  resources.roots.push(result);
  return result;
}

async function parse3mf(bytes, resources) {
  const { ThreeMFLoader } = await import('three/addons/loaders/3MFLoader.js');
  let result;
  try { result = new ThreeMFLoader().parse(bytes.buffer); } catch { result = null; }
  if (!result) throw new Error('This 3MF file could not be read.');
  resources.roots.push(result);
  return result;
}

async function stlGeometry(bytes) {
  const { STLLoader } = await import('three/addons/loaders/STLLoader.js');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length >= 84) {
    const faces = view.getUint32(80, true);
    if (84 + 50 * faces === bytes.length) {
      if (!faces) throw new Error('The STL has no triangles.');
      geometryBudget(1, faces * 3, faces);
      return new STLLoader().parse(bytes.buffer);
    }
  }

  const text = asText(bytes).trim();
  if (/[\x00-\x08\x0b\x0e-\x1f]/.test(text)) {
    throw new Error('The STL binary triangle count does not match the file length.');
  }
  const solidHead = /solid(?:[^\r\n]*)\r?\n\s*/iy;
  const solidEnd = /endsolid(?=\s|$)(?:[^\r\n]*)(?:\r?\n\s*|$)/iy;
  const number = numeric.source.slice(1, -1);
  const vector = '(' + number + ')\\s+(' + number + ')\\s+(' + number + ')\\s+';
  const face = new RegExp('facet\\s+normal\\s+' + vector + 'outer\\s+loop\\s+' +
    ('vertex\\s+' + vector).repeat(3) + 'endloop\\s+endfacet(?:\\s+|$)', 'iy');
  const normalized = [];
  let cursor = 0, count = 0, solids = 0;
  while (cursor < text.length) {
    solidHead.lastIndex = cursor;
    const header = solidHead.exec(text);
    if (!header || !/^solid(?:\s|$)/i.test(header[0])) throw new Error('The STL is incomplete or has an invalid solid header.');
    if (++solids > maxMeshes) throw new Error('The STL has too many solids.');
    cursor = solidHead.lastIndex;
    normalized.push('solid');
    while (cursor < text.length) {
      solidEnd.lastIndex = cursor;
      if (solidEnd.exec(text)) {
        cursor = solidEnd.lastIndex;
        normalized.push('endsolid');
        break;
      }
      face.lastIndex = cursor;
      const match = face.exec(text);
      if (!match) throw new Error('Each ASCII STL facet needs one normal and three vertices.');
      count++;
      geometryBudget(solids, count * 3, count);
      const values = match.slice(1).map(token => numberToken(token, 'STL component'));
      normalized.push('facet normal ' + values.slice(0, 3).join(' '), 'outer loop',
        'vertex ' + values.slice(3, 6).join(' '), 'vertex ' + values.slice(6, 9).join(' '),
        'vertex ' + values.slice(9, 12).join(' '), 'endloop', 'endfacet');
      cursor = face.lastIndex;
    }
  }
  if (!count) throw new Error('The STL has no triangles.');
  if (normalized.at(-1) !== 'endsolid') throw new Error('The ASCII STL is missing an endsolid record.');
  return new STLLoader().parse(normalized.join('\n') + '\n');
}

async function parseStl(bytes, resources) {
  const geometry = await stlGeometry(bytes);
  const colors = geometry.hasAttribute('color');
  const opacity = colors ? geometry.alpha : 1;
  const material = new MeshStandardMaterial({
    color: colors ? 0xffffff : 0xb9c9e8,
    vertexColors: colors, flatShading: true, side: DoubleSide, opacity, transparent: opacity < 1,
  });
  const result = new Mesh(geometry, material);
  resources.roots.push(result);
  return result;
}

function objIndex(token, length, line) {
  const raw = Number(token);
  const index = raw < 0 ? length + raw + 1 : raw;
  if (!integer.test(token) || !whole(index, 1, length)) throw new Error('Invalid OBJ index on line ' + line + '.');
  return index;
}

function polygonTriangles(vertices, references, line) {
  if (references.length === 3) return [[0, 1, 2]];
  const points = references.map(value => vertices[Number(value.split('/')[0]) - 1]);
  const normal = new Vector3();
  for (let index = 0; index < points.length; index++) {
    const [x, y, z] = points[index];
    const [a, b, c] = points[(index + 1) % points.length];
    normal.x += (y - b) * (z + c);
    normal.y += (z - c) * (x + a);
    normal.z += (x - a) * (y + b);
  }
  const axes = normal.toArray().map(Math.abs);
  const drop = axes.indexOf(Math.max(...axes));
  const plane = points.map(point => {
    const [x, y] = point.filter((_, axis) => axis !== drop);
    return new Vector2(x, y);
  });
  const triangles = ShapeUtils.triangulateShape(plane, []);
  if (triangles.length !== references.length - 2) throw new Error('Could not triangulate the OBJ polygon on line ' + line + '.');
  // Earcut preserves the input vertex order, but can change the winding of the resulting triangles.
  const clockwise = ShapeUtils.isClockWise(plane);
  for (const triangle of triangles) {
    if (ShapeUtils.isClockWise(triangle.map(index => plane[index])) !== clockwise) triangle.reverse();
  }
  return triangles;
}

async function parseObj(bytes, others, resources, warnings) {
  const source = asText(bytes).replace(/\\\r?\n/g, ' ');
  const vertices = [], normalized = [];
  const uncolored = [];
  let uvCount = 0, normalCount = 0, triangles = 0, groups = 0, materialCount = 0;
  const skippedKinds = new Set();
  let externalMaterials = false, skippedNonSurfaces = false, hasColors = false;
  for (const [index, raw] of source.split(/\r?\n/).entries()) {
    const line = index + 1;
    const text = raw.split('#', 1)[0].trim();
    if (!text) continue;
    if (text.length > 65536) throw new Error('An OBJ record is longer than 65,536 characters.');
    const [kind, ...parts] = text.split(/\s+/);
    if (kind === 'v') {
      if (![3, 4, 6].includes(parts.length)) throw new Error('Invalid OBJ vertex on line ' + line + '.');
      const values = parts.map(token => numberToken(token, 'OBJ vertex on line ' + line));
      if (values.length === 4 && values[3] !== 1) throw new Error('Weighted OBJ vertices are unsupported.');
      if (values.length === 6 && values.slice(3).some(value => value < 0 || value > 1)) {
        throw new Error('OBJ vertex colors must be between zero and one.');
      }
      vertices.push(values.slice(0, 3));
      geometryBudget(groups, vertices.length, triangles);
      if (values.length === 6) hasColors = true;
      else uncolored.push(normalized.length);
      normalized.push('v ' + (values.length === 4 ? values.slice(0, 3) : values).join(' '));
    } else if (kind === 'vt' || kind === 'vn') {
      if (kind === 'vn' ? parts.length !== 3 : !whole(parts.length, 1, 3)) {
        throw new Error('Invalid OBJ vertex attributes on line ' + line + '.');
      }
      const values = parts.map(token => numberToken(token, 'OBJ attribute on line ' + line));
      if (kind === 'vt') {
        if (++uvCount > maxVertices) throw new Error('The OBJ has too many texture coordinates.');
        normalized.push('vt ' + values[0] + ' ' + (values[1] ?? 0));
      } else {
        if (++normalCount > maxVertices) throw new Error('The OBJ has too many normals.');
        normalized.push('vn ' + values.join(' '));
      }
    } else if (kind === 'f') {
      if (!whole(parts.length, 3, 256)) throw new Error('Use 3 to 256 vertices per OBJ polygon.');
      const references = parts.map(part => {
        const [position, uv, normal, extra] = part.split('/');
        if (extra !== undefined) throw new Error('Invalid OBJ face reference on line ' + line + '.');
        const vertex = objIndex(position, vertices.length, line);
        if (!uv && !normal) return String(vertex);
        return vertex + '/' + (uv ? objIndex(uv, uvCount, line) : '') +
          (normal ? '/' + objIndex(normal, normalCount, line) : '');
      });
      const formats = references.map(reference => reference.split('/').slice(1).map(Boolean).join(','));
      if (formats.some(format => format !== formats[0])) throw new Error('An OBJ face uses mismatched vertex attributes on line ' + line + '.');
      const faces = polygonTriangles(vertices, references, line);
      triangles += faces.length;
      geometryBudget(groups, triangles * 3, triangles);
      for (const triangle of faces) normalized.push('f ' + triangle.map(index => references[index]).join(' '));
    } else if (kind === 'o' || kind === 'g') {
      geometryBudget(++groups, vertices.length, triangles);
      normalized.push(kind + ' ' + parts.join(' '));
    } else if (kind === 'usemtl') {
      if (++materialCount > 4096) throw new Error('Use an OBJ with up to 4,096 material groups.');
      externalMaterials = true;
      normalized.push('usemtl ' + parts.join(' '));
    } else if (kind === 'mtllib' || kind === 'usemap') {
      externalMaterials = true;
    } else if (kind === 's') {
      normalized.push('s ' + (parts[0] ?? '1'));
    } else if (kind === 'l' || kind === 'p') {
      skippedNonSurfaces = true;
    } else {
      skippedKinds.add(kind.slice(0, 20));
    }
  }
  if (!triangles) throw new Error('The OBJ has no polygon faces.');
  if (hasColors) for (const index of uncolored) normalized[index] += ' 1 1 1';
  if (skippedNonSurfaces) warnings.push('Lines and points in the OBJ are not shown.');
  if (skippedKinds.size) warnings.push('Records that are not shapes were skipped: ' + [...skippedKinds].slice(0, 8).join(', ') + '.');
  const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js');
  const loader = new OBJLoader();
  const library = others.find(file => /\.mtl$/i.test(file.name));
  if (library) {
    const { MTLLoader } = await import('three/addons/loaders/MTLLoader.js');
    const materials = new MTLLoader(localManager(others, resources)).parse(await library.text(), '');
    const absent = new Set();
    for (const info of Object.values(materials.materialsInfo)) for (const [key, value] of Object.entries(info)) {
      if (!/^(?:map_|bump|disp|norm)/i.test(key)) continue;
      const name = baseName(String(value).trim().split(/\s+/).pop());
      if (others.some(other => other.name.toLowerCase() === name)) continue;
      absent.add(name);
      delete info[key];
    }
    if (absent.size) warnings.push('Textures not found: ' + [...absent].slice(0, 5).join(', ') + '.');
    materials.preload();
    loader.setMaterials(materials);
  } else if (externalMaterials) warnings.push('The colors are in a separate .mtl file. Select it and its textures together with the OBJ to see them.');
  const result = loader.parse(normalized.join('\n'));
  if (!library && !hasColors) result.traverse(node => { if (node.isMesh) node.material = new MeshStandardMaterial({ color: 0xb9c9e8, side: DoubleSide }); });
  resources.roots.push(result);
  return result;
}

/** Area and enclosed volume, from the corners of every triangle. The volume only means something for a closed shape. */
function measure(object) {
  let area = 0, volume = 0;
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), side = new Vector3(), other = new Vector3();
  const edges = new Map();
  let triangles = 0;
  object.traverse(node => {
    if (!node.isMesh) return;
    const position = node.geometry.getAttribute('position'), index = node.geometry.getIndex();
    const count = index?.count ?? position.count;
    const matrix = new Matrix4().copy(node.matrixWorld);
    const flip = matrix.determinant() < 0 ? -1 : 1;
    for (let i = 0; i + 2 < count; i += 3) {
      const corners = [a, b, c];
      corners.forEach((corner, n) => corner.fromBufferAttribute(position, index ? index.getX(i + n) : i + n).applyMatrix4(matrix));
      area += side.subVectors(b, a).cross(other.subVectors(c, a)).length() / 2;
      volume += flip * a.dot(side.crossVectors(b, c)) / 6;
      triangles++;
      if (triangles > 200_000) continue;
      // In a closed shape every edge is used once in each direction.
      const keys = corners.map(corner => corner.x.toPrecision(6) + ' ' + corner.y.toPrecision(6) + ' ' + corner.z.toPrecision(6));
      for (let n = 0; n < 3; n++) {
        const [from, to] = [keys[n], keys[(n + 1) % 3]];
        if (from === to) continue;
        const forward = from < to, key = forward ? from + '|' + to : to + '|' + from;
        edges.set(key, (edges.get(key) ?? 0) + (forward ? 1 : -1));
      }
    }
  });
  let closed = null;
  if (triangles <= 200_000) {
    closed = true;
    for (const balance of edges.values()) if (balance !== 0) { closed = false; break; }
  }
  return { area, volume: Math.abs(volume), closed };
}

export function inspectModel(object, format, fileBytes, warnings) {
  object.updateMatrixWorld(true);
  let meshCount = 0, vertexCount = 0, triangleCount = 0, moving = false;
  const materials = new Set(), textures = new Set();
  object.traverse(node => {
    if (!node.isMesh) return;
    const { geometry } = node;
    const position = geometry.getAttribute('position');
    if (!position?.count) return;
    meshCount++;
    vertexCount += position.count;
    triangleCount += Math.floor((geometry.getIndex()?.count ?? position.count) / 3);
    geometryBudget(meshCount, vertexCount, triangleCount);
    if (!geometry.hasAttribute('normal')) geometry.computeVertexNormals();
    moving ||= Boolean(node.isSkinnedMesh || node.morphTargetInfluences?.length);
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      if (!material) continue;
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  if (!meshCount || !triangleCount) throw new Error('The file has no surfaces to show.');
  const box = new Box3().setFromObject(object, true);
  if (![...box.min.toArray(), ...box.max.toArray()].every(bounded)) throw new Error('The model has coordinates that are not usable numbers.');
  const point = new Vector3();
  return {
    format, fileBytes, meshCount, vertexCount, triangleCount,
    materialCount: materials.size, textureCount: textures.size,
    ...(moving ? { area: null, volume: null, closed: null } : measure(object)),
    bounds: {
      min: box.min.toArray(), max: box.max.toArray(),
      size: box.getSize(point).toArray(), center: box.getCenter(point).toArray(),
    },
    units: format === 'GLB' || format === 'GLTF' ? 'meters' : format === '3MF' ? 'millimeters' : 'unspecified',
    warnings,
  };
}

function disposeResources(resources) {
  const geometries = new Set(), materials = new Set();
  for (const root of resources.roots) root.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    const entries = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of entries) if (material) materials.add(material);
  });
  for (const material of materials) {
    for (const value of Object.values(material)) if (value?.isTexture) resources.textures.add(value);
    material.dispose();
  }
  for (const geometry of geometries) geometry.dispose();
  for (const texture of resources.textures) texture.dispose();
  for (const url of resources.urls) URL.revokeObjectURL(url);
  resources.roots.length = 0;
  resources.textures.clear();
  resources.urls.length = 0;
}

/** Opens the first model among the given files. The others can be its .bin, .mtl and texture files. */
export async function loadModelPreview(files, { signal } = {}) {
  const list = Array.isArray(files) ? files : [files];
  const file = list.find(entry => /\.(?:glb|gltf|obj|stl|ply|3mf)$/i.test(entry.name));
  if (!file) throw new Error('Choose a GLB, glTF, STL, OBJ, PLY or 3MF file.');
  if (!file.size) throw new Error('This file is empty.');
  if (file.size > maxModelBytes) throw new Error('Choose a model file up to 200 MB.');
  const others = list.filter(entry => entry !== file);
  const format = /\.(\w+)$/.exec(file.name)[1].toUpperCase();
  const resources = { roots: [], textures: new Set(), urls: [], animations: [] };
  const dispose = () => disposeResources(resources);
  try {
    signal?.throwIfAborted();
    const bytes = new Uint8Array(await file.arrayBuffer());
    signal?.throwIfAborted();
    const warnings = [];
    const object = format === 'GLB' || format === 'GLTF' ? await parseGltf(bytes, format, others, resources, warnings)
      : format === 'STL' ? await parseStl(bytes, resources)
        : format === 'PLY' ? await parsePly(bytes, resources)
          : format === '3MF' ? await parse3mf(bytes, resources) : await parseObj(bytes, others, resources, warnings);
    signal?.throwIfAborted();
    const stats = inspectModel(object, format, file.size, warnings);
    return { name: file.name, object, stats, animations: resources.animations, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
