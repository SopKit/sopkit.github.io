import {
  Box3, DoubleSide, LinearFilter, LinearMipmapLinearFilter, LinearMipmapNearestFilter,
  LoadingManager, Mesh, MeshStandardMaterial, MirroredRepeatWrapping, NearestFilter,
  NearestMipmapLinearFilter, NearestMipmapNearestFilter, ClampToEdgeWrapping, RepeatWrapping,
  ShapeUtils, Texture, Vector2, Vector3,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

const MiB = 1024 * 1024;
export const maxModelBytes = 64 * MiB;
const maxVertices = 1500000;
const maxTriangles = 500000;
const maxMeshes = 1024;
const maxDimension = 1e12;
const maxTexturePixels = 16_000_000;
const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const integer = /^[+-]?\d+$/;
const glbExtensions = new Set([
  'KHR_materials_unlit', 'KHR_texture_transform', 'KHR_mesh_quantization',
  'KHR_materials_clearcoat', 'KHR_materials_emissive_strength', 'KHR_materials_ior',
  'KHR_materials_sheen', 'KHR_materials_specular',
]);
const componentSizes = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const itemSizes = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const filters = {
  9728: NearestFilter, 9729: LinearFilter,
  9984: NearestMipmapNearestFilter, 9985: LinearMipmapNearestFilter,
  9986: NearestMipmapLinearFilter, 9987: LinearMipmapLinearFilter,
};
const wrapping = { 33071: ClampToEdgeWrapping, 33648: MirroredRepeatWrapping, 10497: RepeatWrapping };
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const bounded = value => Number.isFinite(value) && Math.abs(value) <= maxDimension;
const whole = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;

function decodeText(bytes) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { throw new Error('Save the text model as UTF-8.'); }
}

function geometryBudget(meshes, vertices, triangles) {
  if (meshes > maxMeshes || vertices > maxVertices || triangles > maxTriangles) {
    throw new Error('Use up to 1,024 meshes, 1.5 million vertices and 500,000 triangles.');
  }
}

function numberToken(token, description) {
  const value = Number(token);
  if (!numeric.test(token) || !bounded(value)) throw new Error('Invalid numeric ' + description + '.');
  return value;
}

function checkExtensions(json) {
  const use = json.extensionsUsed ?? [];
  const required = json.extensionsRequired ?? [];
  for (const names of [use, required]) {
    if (!Array.isArray(names) || names.length > 32 || names.some(name => typeof name !== 'string')) {
      throw new Error('Invalid GLB extension list.');
    }
  }
  const check = name => {
    if (!glbExtensions.has(name)) throw new Error('Unsupported GLB extension: ' + name.slice(0, 100) + '.');
  };
  [...use, ...required].forEach(check);
  const stack = [json];
  while (stack.length) {
    const item = stack.pop();
    if (!record(item) && !Array.isArray(item)) continue;
    if (item.extensions !== undefined) {
      if (!record(item.extensions)) throw new Error('Invalid GLB extension data.');
      for (const name of Object.keys(item.extensions)) {
        check(name);
        if (!use.includes(name)) throw new Error('Declare each GLB extension in extensionsUsed.');
      }
    }
    for (const [key, value] of Object.entries(item)) if (key !== 'extras') stack.push(value);
  }
}

function table(json, name, maximum, optional = true) {
  const list = json[name];
  if (list === undefined && optional) return [];
  if (!Array.isArray(list) || !list.length || list.length > maximum || list.some(item => !record(item))) {
    throw new Error('Invalid or oversized GLB ' + name + ' list.');
  }
  return list;
}

function item(list, index, label) {
  if (!whole(index, 0, list.length - 1)) throw new Error('Invalid GLB ' + label + ' index.');
  return list[index];
}

function glbContainer(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2 ||
      view.getUint32(8, true) !== view.byteLength || view.getUint32(16, true) !== 0x4e4f534a) {
    throw new Error('Select a complete glTF 2.0 binary GLB file.');
  }
  const jsonSize = view.getUint32(12, true);
  const next = 20 + jsonSize;
  if (jsonSize < 4 || jsonSize > 4 * MiB || jsonSize % 4 || next > bytes.length) throw new Error('Invalid or oversized GLB JSON chunk.');
  let json;
  try { json = JSON.parse(decodeText(bytes.subarray(20, next))); }
  catch { throw new Error('The GLB JSON chunk is invalid.'); }
  if (!record(json) || json.asset?.version !== '2.0' || (json.asset.minVersion != null && json.asset.minVersion !== '2.0')) {
    throw new Error('Use a GLB made for glTF 2.0.');
  }
  if (next === bytes.length) return { json, binary: new Uint8Array() };
  if (next + 8 > bytes.length) throw new Error('The GLB binary chunk is incomplete.');
  const size = view.getUint32(next, true);
  if (view.getUint32(next + 4, true) !== 0x004e4942 || size % 4 || next + 8 + size !== bytes.length) {
    throw new Error('Use a GLB with one embedded binary chunk.');
  }
  return { json, binary: bytes.subarray(next + 8) };
}

function checkBuffers(json, binary) {
  const buffers = table(json, 'buffers', 1);
  if (buffers.some(buffer => Object.hasOwn(buffer, 'uri'))) {
    throw new Error('GLB buffers must be embedded in the binary chunk. External and data URI resources are unsupported.');
  }
  const length = buffers[0]?.byteLength ?? 0;
  if (!whole(length, 0, binary.length) || binary.length - length > 3) throw new Error('Invalid GLB buffer length.');
  let copiedBytes = 0;
  const views = table(json, 'bufferViews', 4096).map(view => {
    const start = view.byteOffset ?? 0;
    const stride = view.byteStride;
    if (!buffers.length || view.buffer !== 0 || !whole(start, 0, length) ||
        !whole(view.byteLength, 1, length - start) || (stride != null && (!whole(stride, 4, 252) || stride % 4))) {
      throw new Error('A GLB bufferView reaches outside the binary buffer or has an invalid stride.');
    }
    copiedBytes += view.byteLength;
    if (copiedBytes > 96 * MiB) throw new Error('The GLB buffer views exceed 96 MiB in total.');
    return { start, length: view.byteLength, stride };
  });
  let accessorBytes = 0;
  const accessors = table(json, 'accessors', 4096).map(accessor => {
    if (accessor.sparse != null) throw new Error('Sparse GLB accessors are unsupported.');
    const { componentType, type, count, bufferView } = accessor;
    const componentSize = typeof componentType === 'number' && Object.hasOwn(componentSizes, componentType) ? componentSizes[componentType] : 0;
    const width = typeof type === 'string' && Object.hasOwn(itemSizes, type) ? itemSizes[type] : 0;
    const offset = accessor.byteOffset ?? 0;
    if (!componentSize || !width || !whole(count, 1, maxVertices) || !whole(offset, 0, length) || offset % componentSize ||
        (accessor.normalized != null && typeof accessor.normalized !== 'boolean') ||
        (accessor.normalized && [5125, 5126].includes(componentType))) {
      throw new Error('Invalid GLB accessor component type, shape, count or offset.');
    }
    const size = componentSize * width;
    accessorBytes += count * size;
    if (accessorBytes > 96 * MiB) throw new Error('The GLB accessors exceed 96 MiB in total.');
    if (bufferView === undefined) {
      if (offset) throw new Error('A GLB accessor byte offset requires a bufferView.');
      return { accessor, size, offset, width };
    }
    const view = item(views, bufferView, 'accessor bufferView');
    const end = view.stride && view.stride !== size
      ? (Math.floor(offset / view.stride) + count) * view.stride
      : offset + count * size;
    if ((view.start + offset) % componentSize || end > view.length ||
        (view.stride && (view.stride < size || offset % view.stride + size > view.stride))) {
      throw new Error('A GLB accessor reaches outside its bufferView or is misaligned.');
    }
    return { accessor, view, size, offset, width };
  });
  return { views, accessors };
}

function textureSize(bytes, mime) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (mime === 'image/png' && bytes.length >= 33 && view.getUint32(0) === 0x89504e47 &&
      view.getUint32(4) === 0x0d0a1a0a && view.getUint32(8) === 13 && view.getUint32(12) === 0x49484452) {
    return [view.getUint32(16), view.getUint32(20)];
  }
  if (mime === 'image/jpeg' && bytes.length >= 10 && view.getUint16(0) === 0xffd8) {
    for (let offset = 2; offset + 4 < bytes.length;) {
      if (bytes[offset++] !== 0xff) break;
      while (offset < bytes.length && bytes[offset] === 0xff) offset++;
      const marker = bytes[offset++];
      if (offset + 2 > bytes.length || marker === 0xda || marker === 0xd9) break;
      const length = view.getUint16(offset);
      if (length < 2 || offset + length > bytes.length) break;
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && length >= 8) {
        return [view.getUint16(offset + 5), view.getUint16(offset + 3)];
      }
      offset += length;
    }
  }
  throw new Error('A GLB texture does not match its embedded PNG or JPEG format.');
}

function checkTextures(json, binary, views) {
  let totalPixels = 0;
  const images = table(json, 'images', 32).map(image => {
    if (Object.hasOwn(image, 'uri')) throw new Error('GLB texture images must be embedded. External and data URI resources are unsupported.');
    if (!['image/png', 'image/jpeg'].includes(image.mimeType)) throw new Error('Use embedded PNG or JPEG textures.');
    const { start, length, stride } = item(views, image.bufferView, 'image bufferView');
    if (stride) throw new Error('A GLB image bufferView cannot have a vertex stride.');
    const bytes = binary.subarray(start, start + length);
    const [width, height] = textureSize(bytes, image.mimeType);
    if (!whole(width, 1, 4096) || !whole(height, 1, 4096) || (totalPixels += width * height) > maxTexturePixels) {
      throw new Error('Use textures up to 4,096 pixels per side and 16 million pixels in total.');
    }
    return { bytes, width, height, mime: image.mimeType, name: image.name };
  });
  const samplers = table(json, 'samplers', 128);
  const textures = table(json, 'textures', 128);
  let texturePixels = 0;
  for (const texture of textures) {
    const image = item(images, texture.source, 'texture source');
    texturePixels += image.width * image.height;
    if (texturePixels > maxTexturePixels) throw new Error('The GLB texture references exceed 16 million pixels in total.');
    if (texture.sampler != null) item(samplers, texture.sampler, 'texture sampler');
  }
  const materials = table(json, 'materials', maxMeshes);
  const pending = materials.slice();
  while (pending.length) {
    for (const [name, value] of Object.entries(pending.pop())) {
      if (name === 'extras') continue;
      if (name.endsWith('Texture')) {
        if (!record(value) || (value.texCoord !== undefined && !whole(value.texCoord, 0, 3))) {
          throw new Error('Invalid GLB material texture coordinates.');
        }
        item(textures, value.index, 'material texture');
      }
      if (record(value)) pending.push(value);
    }
  }
  return { images, textures, samplers };
}

function checkPrimitives(json, binary, accessors) {
  const materials = table(json, 'materials', 1024);
  const data = new DataView(binary.buffer, binary.byteOffset, binary.byteLength);
  const checkedIndices = new Map();
  let totalPrimitives = 0, totalVertices = 0, totalTriangles = 0;
  return table(json, 'meshes', maxMeshes, false).map(mesh => {
    if (mesh.weights != null) throw new Error('GLB morph targets are unsupported.');
    const totals = { meshes: 0, vertices: 0, triangles: 0 };
    for (const primitive of table(mesh, 'primitives', maxMeshes, false)) {
      if (++totalPrimitives > maxMeshes) throw new Error('Use a GLB with up to 1,024 mesh primitives.');
      if (primitive.targets != null) throw new Error('GLB morph targets are unsupported.');
      if (!record(primitive.attributes) || Object.keys(primitive.attributes).length > 16) {
        throw new Error('Each GLB primitive needs up to 16 vertex attributes.');
      }
      const { accessor: positions } = item(accessors, primitive.attributes.POSITION, 'position accessor');
      if (positions.type !== 'VEC3') throw new Error('GLB vertex positions must contain three coordinates.');
      for (const index of Object.values(primitive.attributes)) {
        if (item(accessors, index, 'vertex attribute').accessor.count !== positions.count) {
          throw new Error('GLB primitive attributes must match the vertex count.');
        }
      }
      if (primitive.material != null) item(materials, primitive.material, 'material');
      const mode = primitive.mode ?? 4;
      if (![4, 5, 6].includes(mode)) throw new Error('Use triangle meshes. GLB points and lines are unsupported.');
      let drawCount = positions.count;
      if (primitive.indices != null) {
        const { accessor, view, offset, size } = item(accessors, primitive.indices, 'index accessor');
        if (accessor.type !== 'SCALAR' || ![5121, 5123, 5125].includes(accessor.componentType) ||
            accessor.normalized || !view || view.stride) throw new Error('Invalid GLB triangle indices.');
        drawCount = accessor.count;
        let highest = checkedIndices.get(primitive.indices);
        if (highest === undefined) {
          highest = 0;
          for (let i = 0; i < drawCount; i++) {
            const start = view.start + offset + i * size;
            const index = size === 1 ? data.getUint8(start) : size === 2 ? data.getUint16(start, true) : data.getUint32(start, true);
            highest = Math.max(highest, index);
          }
          checkedIndices.set(primitive.indices, highest);
        }
        if (highest >= positions.count) throw new Error('A GLB triangle index reaches outside its vertices.');
      }
      if (drawCount < 3 || (mode === 4 && drawCount % 3)) throw new Error('A GLB primitive has incomplete triangles.');
      totals.meshes++;
      totals.vertices += positions.count;
      const triangleCount = mode === 4 ? drawCount / 3 : drawCount - 2;
      totals.triangles += triangleCount;
      totalVertices += positions.count;
      totalTriangles += triangleCount;
      geometryBudget(totalPrimitives, totalVertices, totalTriangles);
    }
    return totals;
  });
}

function checkScenes(json, meshes) {
  if (json.skins != null || json.animations != null) throw new Error('Use a static GLB without skeletal skinning or animation.');
  if (json.cameras != null) table(json, 'cameras', 128);
  const nodes = table(json, 'nodes', 4096, false);
  const scenes = table(json, 'scenes', 16, false);
  item(scenes, json.scene ?? 0, 'default scene');
  const parents = new Set();
  for (const node of nodes) {
    if (node.skin != null || node.weights != null) throw new Error('Skeletal skinning and morph targets are unsupported.');
    if (node.mesh != null) item(meshes, node.mesh, 'node mesh');
    if (node.camera != null) item(json.cameras ?? [], node.camera, 'node camera');
    for (const [key, size] of [['matrix', 16], ['rotation', 4], ['translation', 3], ['scale', 3]]) {
      const value = node[key];
      if (value !== undefined && (!Array.isArray(value) || value.length !== size || !value.every(bounded))) {
        throw new Error('Invalid GLB node transform.');
      }
    }
    if (node.matrix && (node.rotation || node.translation || node.scale || node.matrix[3] !== 0 ||
        node.matrix[7] !== 0 || node.matrix[11] !== 0 || node.matrix[15] !== 1)) {
      throw new Error('Use valid affine GLB node transforms.');
    }
    if (node.children === undefined) continue;
    if (!Array.isArray(node.children) || node.children.length > nodes.length) throw new Error('Invalid GLB child nodes.');
    for (const child of node.children) {
      item(nodes, child, 'child node');
      if (parents.has(child)) throw new Error('Each GLB node can have only one parent.');
      parents.add(child);
    }
  }
  const visited = new Uint8Array(nodes.length);
  function visit(index, depth) {
    if (depth > 64 || visited[index] === 1) throw new Error('GLB node hierarchy is cyclic or has more than 64 levels.');
    if (visited[index] === 2) return;
    visited[index] = 1;
    for (const child of nodes[index].children ?? []) visit(child, depth + 1);
    visited[index] = 2;
  }
  nodes.forEach((_, index) => {
    if (!parents.has(index)) visit(index, 1);
  });
  if (visited.some(state => state !== 2)) throw new Error('The GLB node hierarchy is cyclic.');

  let meshCount = 0, vertices = 0, triangles = 0;
  for (const scene of scenes) {
    if (!Array.isArray(scene.nodes) || !scene.nodes.length || scene.nodes.length > nodes.length ||
        new Set(scene.nodes).size !== scene.nodes.length) throw new Error('Invalid GLB scene root nodes.');
    const stack = scene.nodes.slice();
    for (const root of stack) {
      item(nodes, root, 'scene root');
      if (parents.has(root)) throw new Error('A GLB scene root cannot also be a child node.');
    }
    let count = 0;
    while (stack.length) {
      const node = nodes[stack.pop()];
      stack.push(...(node.children ?? []));
      if (node.mesh == null) continue;
      const mesh = meshes[node.mesh];
      meshCount += mesh.meshes;
      vertices += mesh.vertices;
      triangles += mesh.triangles;
      count += mesh.meshes;
      geometryBudget(meshCount, vertices, triangles);
    }
    if (!count) throw new Error('Every GLB scene needs at least one triangle mesh.');
  }
}

async function parseGlb(bytes, resources, signal) {
  const { json, binary } = glbContainer(bytes);
  checkExtensions(json);
  const { views, accessors } = checkBuffers(json, binary);
  const { images, textures, samplers } = checkTextures(json, binary, views);
  checkScenes(json, checkPrimitives(json, binary, accessors));
  const decoded = [];
  for (const image of images) {
    signal?.throwIfAborted();
    let bitmap;
    try {
      bitmap = await createImageBitmap(new Blob([image.bytes], { type: image.mime }),
        { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'none' });
    } catch { throw new Error('An embedded GLB texture could not be decoded.'); }
    resources.images.add(bitmap);
    if (bitmap.width !== image.width || bitmap.height !== image.height) {
      throw new Error('An embedded GLB texture disagrees with its declared dimensions.');
    }
    decoded.push(bitmap);
  }
  signal?.throwIfAborted();
  const manager = new LoadingManager();
  manager.setURLModifier(() => { throw new Error('The model viewer only loads resources embedded in the file.'); });
  const loader = new GLTFLoader(manager);
  loader.register(() => ({
    name: 'LocalEmbeddedTextures',
    loadTexture(index) {
      const def = item(textures, index, 'material texture');
      const image = images[def.source];
      const sampler = samplers[def.sampler] ?? {};
      const texture = new Texture(decoded[def.source]);
      texture.name = def.name || image.name || '';
      texture.flipY = false;
      texture.magFilter = filters[sampler.magFilter] ?? LinearFilter;
      texture.minFilter = filters[sampler.minFilter] ?? LinearMipmapLinearFilter;
      texture.wrapS = wrapping[sampler.wrapS] ?? RepeatWrapping;
      texture.wrapT = wrapping[sampler.wrapT] ?? RepeatWrapping;
      texture.generateMipmaps = ![NearestFilter, LinearFilter].includes(texture.minFilter);
      texture.needsUpdate = true;
      resources.textures.add(texture);
      return Promise.resolve(texture);
    },
  }));
  const loaded = await loader.parseAsync(bytes.buffer, '');
  resources.roots.push(...loaded.scenes);
  return loaded.scene;
}

function stlGeometry(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length >= 84) {
    const faces = view.getUint32(80, true);
    if (84 + 50 * faces === bytes.length) {
      if (!faces) throw new Error('The STL has no triangles.');
      geometryBudget(1, faces * 3, faces);
      return new STLLoader().parse(bytes.buffer);
    }
  }

  let text;
  try { text = decodeText(bytes).trim(); }
  catch { throw new Error('The STL may be truncated or have an invalid binary triangle count. Text STL must use UTF-8.'); }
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
    if (++solids > maxMeshes) throw new Error('Use an STL with up to 1,024 solids.');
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

function parseStl(bytes, resources) {
  const geometry = stlGeometry(bytes);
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

function parseObj(bytes, resources, warnings) {
  const source = decodeText(bytes).replace(/\\\r?\n/g, ' ');
  const vertices = [], normalized = [];
  const uncolored = [];
  let uvCount = 0, normalCount = 0, triangles = 0, groups = 0, materialCount = 0;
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
        if (++uvCount > maxVertices) throw new Error('Use up to 1.5 million OBJ texture coordinates.');
        normalized.push('vt ' + values[0] + ' ' + (values[1] ?? 0));
      } else {
        if (++normalCount > maxVertices) throw new Error('Use up to 1.5 million OBJ normals.');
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
      throw new Error('Unsupported OBJ record on line ' + line + ': ' + kind.slice(0, 40) + '.');
    }
  }
  if (!triangles) throw new Error('The OBJ has no polygon faces.');
  if (hasColors) for (const index of uncolored) normalized[index] += ' 1 1 1';
  if (externalMaterials) warnings.push('External OBJ material libraries and texture references are ignored. Embedded vertex colors are supported.');
  if (skippedNonSurfaces) warnings.push('OBJ lines and points are skipped.');
  const result = new OBJLoader().parse(normalized.join('\n'));
  resources.roots.push(result);
  return result;
}

function verifyAttribute(attribute, size, label) {
  if (attribute && attribute.itemSize !== size) throw new Error('Invalid model ' + label + ' dimensions.');
}

function inspectModel(object, format, fileBytes, warnings) {
  object.updateMatrixWorld(true);
  let meshCount = 0, vertexCount = 0, triangleCount = 0;
  const box = new Box3(), point = new Vector3();
  const checked = new Set();
  object.traverse(node => {
    if (!node.isMesh) return;
    const { geometry } = node;
    const position = geometry.getAttribute('position');
    const indices = geometry.getIndex();
    const length = indices?.count ?? position?.count ?? 0;
    if (!position || position.itemSize !== 3 || !length || length % 3) throw new Error('The model contains an incomplete triangle mesh.');
    meshCount++;
    vertexCount += position.count;
    triangleCount += length / 3;
    geometryBudget(meshCount, vertexCount, triangleCount);
    if (!checked.has(geometry)) {
      for (const [name, attribute] of Object.entries(geometry.attributes)) {
        if (attribute.count !== position.count) throw new Error('Model vertex attribute counts do not match.');
        if (name === 'normal') verifyAttribute(attribute, 3, name);
        if (name === 'tangent') verifyAttribute(attribute, 4, name);
        if (name === 'uv' || /^uv\d+$/.test(name)) verifyAttribute(attribute, 2, name);
        if (name === 'color' && ![3, 4].includes(attribute.itemSize)) throw new Error('Invalid model color dimensions.');
        const values = attribute.isInterleavedBufferAttribute ? attribute.data.array : attribute.array;
        if (!values.every(bounded)) throw new Error('The model contains nonfinite or excessively large vertex data.');
      }
      if (!geometry.hasAttribute('normal')) geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      checked.add(geometry);
    }
    for (let index = 0; index < length; index++) {
      const vertex = indices ? indices.getX(index) : index;
      if (!whole(vertex, 0, position.count - 1)) throw new Error('A model triangle references a missing vertex.');
      point.fromBufferAttribute(position, vertex).applyMatrix4(node.matrixWorld);
      if (!bounded(point.x) || !bounded(point.y) || !bounded(point.z)) throw new Error('The model contains nonfinite or excessively large coordinates.');
      box.expandByPoint(point);
    }
  });
  if (!meshCount) throw new Error('The selected model has no mesh geometry.');
  return {
    format, fileBytes, meshCount, vertexCount, triangleCount,
    bounds: {
      min: box.min.toArray(), max: box.max.toArray(),
      size: box.getSize(point).toArray(), center: box.getCenter(point).toArray(),
    },
    units: format === 'GLB' ? 'meters' : 'unspecified',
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
  for (const image of resources.images) image.close();
  resources.roots.length = 0;
  resources.textures.clear();
  resources.images.clear();
}

export async function loadModelPreview(file, { signal } = {}) {
  if (!file?.size) throw new Error('Choose a nonempty GLB, STL or OBJ file.');
  if (file.size > maxModelBytes) throw new Error('Choose a model file up to 64 MiB.');
  const format = /\.(glb|obj|stl)$/i.exec(file.name)?.[1].toUpperCase();
  if (!format) throw new Error('Choose a self-contained .glb, .stl or .obj file. Export separate-resource glTF as GLB.');
  const resources = { roots: [], textures: new Set(), images: new Set() };
  const dispose = () => disposeResources(resources);
  try {
    signal?.throwIfAborted();
    const bytes = new Uint8Array(await file.arrayBuffer());
    signal?.throwIfAborted();
    const warnings = [];
    const object = format === 'GLB' ? await parseGlb(bytes, resources, signal)
      : format === 'STL' ? parseStl(bytes, resources) : parseObj(bytes, resources, warnings);
    signal?.throwIfAborted();
    const stats = inspectModel(object, format, file.size, warnings);
    return { object, stats, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
