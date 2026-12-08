import { compareNumber, LosslessNumber, stringify } from 'lossless-json';
import { area, files, output, pick } from './common.js';
import { parseLocalXml } from './local-xml.js';
import { geojson } from './structured-data.js';

const gpxExample = `<gpx version="1.1" creator="SopKit" xmlns="http://www.topografix.com/GPX/1/1">
  <wpt lat="47.6062" lon="-122.3321"><name>Seattle</name></wpt>
</gpx>`;
const kmlExample = `<kml xmlns="http://www.opengis.net/kml/2.2">
  <Placemark><name>Paris</name><Point><coordinates>2.3522,48.8566,35</coordinates></Point></Placemark>
</kml>`;
const wktExample = 'SRID=4326;POINT (2.3522 48.8566)\nLINESTRING (2 48, 3 49)';
const geojsonExample = `{
  "type": "Feature",
  "properties": {"name": "Paris"},
  "geometry": {"type": "Point", "coordinates": [2.3522, 48.8566, 35]}
}`;

const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const gpxNamespaces = [null, 'http://www.topografix.com/GPX/1/0', 'http://www.topografix.com/GPX/1/1'];
const kmlNamespaces = [null, 'http://www.opengis.net/kml/2.2', 'http://earth.google.com/kml/2.0', 'http://earth.google.com/kml/2.1', 'http://earth.google.com/kml/2.2'];
const gxNamespace = 'http://www.google.com/kml/ext/2.2';
const collection = features => ({ type: 'FeatureCollection', features });
const geometries = geometries => ({ type: 'GeometryCollection', geometries });
const feature = (geometry, properties = {}) => ({ type: 'Feature', properties, geometry });
const saveGeojson = value => output('converted.geojson', stringify(value, null, 2), 'application/geo+json');

async function fileText(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const encoding = bytes[0] === 255 && bytes[1] === 254 ? 'utf-16le'
    : bytes[0] === 254 && bytes[1] === 255 ? 'utf-16be' : 'utf-8';
  try { return new TextDecoder(encoding, { fatal: true }).decode(bytes); }
  catch { throw new Error('Save the input file as UTF-8 or UTF-16 with a byte order mark.'); }
}

function converter(type, extensions, example, run, options = [], inputLabel = 'Or paste ' + type) {
  return {
    fields: [files('files', 'Open ' + type + ' file (optional)', extensions, false, false), area('input', inputLabel, example), ...options],
    async run(values) {
      const selected = values.files?.[0];
      const source = (selected ? await fileText(selected) : values.input).trim();
      if (!source) throw new Error('Open a ' + type + ' file or paste its contents.');
      return run(source, values);
    },
  };
}

function readXml(source, name, namespaces) {
  const document = parseLocalXml(source);
  const root = document.documentElement;
  if (root?.localName !== name || !namespaces.includes(root.namespaceURI)) {
    throw new Error('Use an XML document with a ' + name + ' root element.');
  }
  return document;
}

function coordinate(text) {
  if (!decimal.test(text) || !Number.isFinite(Number(text))) throw new Error('Use finite numeric coordinates.');
  const jsonNumber = text.replace(/^\+/, '').replace(/^(-?)\./, (_, sign) => sign + '0.')
    .replace(/^(-?)0+(?=\d)/, '$1').replace(/\.(?=e|$)/i, '.0');
  return new LosslessNumber(jsonNumber);
}

function checkGeographic([longitude, latitude]) {
  const magnitude = value => value.toString().replace(/^-/, '');
  if (compareNumber(magnitude(longitude), '180') > 0 || compareNumber(magnitude(latitude), '90') > 0) {
    throw new Error('Use longitude from −180 to 180 and latitude from −90 to 90.');
  }
}

function namedChildren(node, name) {
  return [...node.children].filter(child => child.localName === name && child.namespaceURI === node.namespaceURI);
}

const childText = (node, name) => namedChildren(node, name)[0]?.textContent.trim();

function gpxProperties(node) {
  const keys = ['name', 'desc', 'cmt', 'src', 'sym', 'type', 'time', 'number', 'fix', 'sat', 'hdop', 'vdop', 'pdop'];
  const properties = Object.fromEntries(keys.map(key => [key, childText(node, key)]).filter(([, value]) => value));
  const links = namedChildren(node, 'link').map(link => ({
    href: link.getAttribute('href'), text: childText(link, 'text'), type: childText(link, 'type'),
  }));
  const legacyUrl = childText(node, 'url');
  if (legacyUrl) links.push({ href: legacyUrl, text: childText(node, 'urlname') });
  if (links.length) properties.links = links;
  return properties;
}

function gpxPosition(node) {
  const position = ['lon', 'lat'].map(name => coordinate(node.getAttribute(name)?.trim() ?? ''));
  checkGeographic(position);
  const elevation = childText(node, 'ele');
  if (elevation !== undefined) position.push(coordinate(elevation));
  return position;
}

function gpxLine(node, segments, pointName) {
  const points = segments.map(segment => namedChildren(segment, pointName)).filter(points => points.length);
  if (!points.length) return null;
  const positions = points.map(segment => segment.map(gpxPosition));
  const segmentGeometry = coords => coords.length === 1
    ? { type: 'Point', coordinates: coords[0] } : { type: 'LineString', coordinates: coords };
  const geometry = positions.length === 1 ? segmentGeometry(positions[0])
    : positions.every(segment => segment.length >= 2)
      ? { type: 'MultiLineString', coordinates: positions } : geometries(positions.map(segmentGeometry));
  const properties = gpxProperties(node);
  const times = points.map(segment => segment.map(point => childText(point, 'time') || null));
  if (times.some(segment => segment.some(Boolean))) {
    properties.coordinateProperties = { times: times.length === 1 ? times[0] : times };
  }
  return feature(geometry, properties);
}

function gpxToGeojson(source) {
  const { documentElement: root } = readXml(source, 'gpx', gpxNamespaces);
  const converted = [];
  for (const node of root.children) {
    if (node.namespaceURI !== root.namespaceURI) continue;
    if (node.localName === 'wpt') converted.push(feature({ type: 'Point', coordinates: gpxPosition(node) }, gpxProperties(node)));
    if (node.localName === 'rte') converted.push(gpxLine(node, [node], 'rtept'));
    if (node.localName === 'trk') converted.push(gpxLine(node, namedChildren(node, 'trkseg'), 'trkpt'));
  }
  return saveGeojson(collection(converted.filter(Boolean)));
}

function renameKmlElement(element, name) {
  if (element.tagName === name) return element;
  const normalized = element.ownerDocument.createElementNS(element.namespaceURI, name);
  for (const attr of element.attributes) normalized.setAttributeNS(attr.namespaceURI, attr.name, attr.value);
  while (element.firstChild) normalized.append(element.firstChild);
  element.replaceWith(normalized);
  return normalized;
}

function validateKmlSequence(element) {
  const coordinates = namedChildren(element, 'coordinates');
  if (coordinates.length !== 1) throw new Error('Each KML Point, LineString or LinearRing needs one coordinates element.');
  const positions = coordinates[0].textContent.trim().split(/\s+/);
  const name = element.localName;
  if (name === 'Point' && positions.length !== 1) throw new Error('Each KML Point needs exactly one position.');
  if (name === 'LineString' && positions.length < 2) throw new Error('Each KML LineString needs at least two positions.');
  if (name === 'LinearRing' && new Set(positions.map(value => value.split(',').map(Number).join(','))).size < 3) {
    throw new Error('Each KML LinearRing needs at least three distinct vertices.');
  }
}

function validateKmlPolygon(polygon) {
  const outer = namedChildren(polygon, 'outerBoundaryIs');
  const inner = namedChildren(polygon, 'innerBoundaryIs');
  if (outer.length !== 1) throw new Error('Each KML Polygon needs exactly one outer boundary.');
  const boundaries = [...outer, ...inner];
  if (boundaries.some(node => namedChildren(node, 'LinearRing').length !== 1) ||
      polygon.getElementsByTagNameNS(polygon.namespaceURI, 'LinearRing').length !== boundaries.length) {
    throw new Error('Each KML Polygon boundary needs exactly one LinearRing.');
  }
  if (inner.length) polygon.insertBefore(outer[0], inner[0]);
}

function validateKmlTrack(track, namespace) {
  const positions = [...track.children].filter(child => child.localName === 'coord' &&
    [namespace, gxNamespace].includes(child.namespaceURI));
  const times = [...track.children].filter(child => child.localName === 'when' && child.namespaceURI === namespace);
  if (times.length && times.length !== positions.length) {
    throw new Error('Each KML Track position needs a corresponding timestamp when timestamps are present.');
  }
  for (const position of positions) {
    const values = position.textContent.trim().split(/\s+/);
    if (values.length !== 3) throw new Error('Use longitude, latitude and altitude in each KML Track position.');
    checkGeographic(values.map(coordinate));
    position.textContent = values.join(' ');
  }
}

async function kmlToGeojson(source) {
  const document = readXml(source, 'kml', kmlNamespaces);
  const namespace = document.documentElement.namespaceURI;
  for (const node of [...document.getElementsByTagName('*')]) {
    if (!node.isConnected) continue;
    const name = node.localName;
    if (node.namespaceURI !== namespace && node.namespaceURI !== gxNamespace) {
      node.remove();
      continue;
    }
    if (name === 'Track') validateKmlTrack(node, namespace);
    if (node.namespaceURI === gxNamespace) {
      // The converter prefers unprefixed coord elements, so give every Track position the same name.
      renameKmlElement(node, name === 'coord' ? name : 'gx:' + name);
      continue;
    }
    if (name === 'NetworkLink') throw new Error('Open the linked KML files separately to convert their local contents.');
    if (name === 'Model') throw new Error('KML 3D models cannot be converted to GeoJSON geometry.');
    const element = renameKmlElement(node, name);
    if (name === 'Polygon') validateKmlPolygon(element);
    if (['Point', 'LineString', 'LinearRing'].includes(name)) validateKmlSequence(element);
    if (name === 'coordinates') {
      const tuples = element.textContent.trim().split(/\s+/);
      for (const tuple of tuples) {
        const values = tuple.split(',');
        if (values.length < 2 || values.length > 3) throw new Error('Use comma-separated longitude, latitude and optional altitude in each KML position.');
        checkGeographic(values.map(coordinate));
      }
    }
  }
  const { kml } = await import('@tmcw/togeojson');
  const value = kml(document);
  const result = saveGeojson(value);
  await geojson(result[0].text);
  return result;
}

function checkDimensions(value, inherited = null) {
  if (value.properties?.m) throw new Error('WKT measure coordinates (M or ZM) cannot be represented as GeoJSON positions.');
  const required = value.properties?.z ? 3 : inherited;
  if (value.type === 'GeometryCollection') {
    return value.geometries.reduce((total, geometry) => total + checkDimensions(geometry, required), 0);
  }
  let dimension = required;
  function visit(coordinates) {
    if (!coordinates.length) throw new Error('Use geometries with coordinates. Only an empty GeometryCollection can be converted.');
    if (Array.isArray(coordinates[0])) {
      return coordinates.reduce((total, child) => total + visit(child), 0);
    }
    dimension ??= coordinates.length;
    if (![2, 3].includes(dimension) || coordinates.length !== dimension) {
      throw new Error('Use consistently dimensioned 2D coordinates or 3D coordinates with altitude in each geometry.');
    }
    return coordinates.length;
  }
  return visit(value.coordinates);
}

function checkExactRings(geometry) {
  if (geometry.type === 'GeometryCollection') {
    geometry.geometries.forEach(checkExactRings);
    return;
  }
  const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates
    : geometry.type === 'Polygon' ? [geometry.coordinates] : [];
  for (const polygon of polygons) {
    for (const ring of polygon) {
      const last = ring.at(-1);
      if (ring[0].some((value, index) => compareNumber(value.toString(), last[index].toString()) !== 0)) {
        throw new Error('The first and last positions of each polygon ring must be identical.');
      }
    }
  }
}

function geometryOnly(value, mapCoordinates = coordinates => coordinates) {
  return value.type === 'GeometryCollection'
    ? geometries(value.geometries.map(geometry => geometryOnly(geometry, mapCoordinates)))
    : { type: value.type, coordinates: mapCoordinates(value.coordinates) };
}

function wktEntries(source) {
  const entries = [];
  let depth = 0, start = 0, parts = [];
  for (const [index, raw] of source.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (!parts.length) start = index + 1;
    parts.push(line);
    for (const char of line) {
      if (char === '(') depth++;
      if (char === ')') depth--;
      if (depth < 0) throw new Error('Line ' + (index + 1) + ': Unexpected closing parenthesis.');
    }
    if (!depth && /(?:\)|\bEMPTY)$/i.test(line)) {
      entries.push({ start, wkt: parts.join(' ') });
      parts = [];
    }
  }
  if (parts.length) throw new Error('Line ' + start + ': Unclosed WKT geometry.');
  return entries;
}

function normalizeWkt(source) {
  const text = source.replace(/^SRID\s*=\s*(\d+)\s*;\s*/i, (_, srid) => {
    if (Number(srid) !== 4326) throw new Error('Reproject to EPSG:4326 before conversion. Use longitude then latitude.');
    return '';
  });
  const ordinates = [];
  const normalized = text.replace(/[^\s(),]+/g, token => {
    if (/^[A-Z]+$/i.test(token)) return token.toUpperCase();
    if (!decimal.test(token)) throw new Error('Invalid WKT token: ' + token.slice(0, 60) + '.');
    ordinates.push(coordinate(token));
    // Let the WKT parser validate the geometry using integer indexes for the exact coordinates.
    return String(ordinates.length);
  });
  return { normalized, ordinates };
}

async function wktToGeojson(source, { format }) {
  const { wktToGeoJSON } = await import('@terraformer/wkt');
  const entries = wktEntries(source);
  if (!entries.length) throw new Error('Enter at least one WKT geometry.');
  const result = [];
  for (const { start, wkt } of entries) {
    try {
      const { normalized, ordinates } = normalizeWkt(wkt);
      let geometry;
      try { geometry = wktToGeoJSON(normalized); }
      catch { throw new Error('Invalid WKT geometry. Use Point, LineString, Polygon, their Multi forms, or GeometryCollection.'); }
      if (checkDimensions(geometry) !== ordinates.length) throw new Error('Unexpected extra coordinates in the WKT geometry.');
      const restore = items => items.map(item => Array.isArray(item) ? restore(item) : ordinates[item - 1]);
      const exactGeometry = geometryOnly(geometry, restore);
      checkExactRings(exactGeometry);
      result.push(exactGeometry);
    } catch (error) {
      throw new Error('Line ' + start + ': ' + error.message);
    }
  }
  if (format === 'Geometry' && result.length !== 1) throw new Error('Choose a collection format for more than one geometry.');
  const value = format === 'Geometry' ? result[0]
    : format === 'GeometryCollection' ? geometries(result)
    : collection(result.map(geometry => feature(geometry)));
  const resultFile = saveGeojson(value);
  await geojson(resultFile[0].text);
  return resultFile;
}

function serializeWkt(value, serialize) {
  if (value.type !== 'GeometryCollection') return serialize(geometryOnly(value));
  if (!value.geometries.length) return 'GEOMETRYCOLLECTION EMPTY';
  const members = value.geometries.map(geometry => serializeWkt(geometry, serialize));
  return 'GEOMETRYCOLLECTION (' + members.join(', ') + ')';
}

async function wktCsv(rows, encode) {
  const { default: Papa } = await import('papaparse');
  const columns = [...new Set(rows.flatMap(row => Object.keys(row.properties ?? {})))];
  let geometryColumn = 'wkt';
  while (columns.includes(geometryColumn)) geometryColumn = '_' + geometryColumn;
  const header = [geometryColumn, ...columns];
  const records = rows.map(row => [row.geometry ? encode(row.geometry) : '', ...columns.map(column => {
    const value = row.properties && Object.hasOwn(row.properties, column) ? row.properties[column] : null;
    if (value == null) return '';
    if (value instanceof LosslessNumber) return value.toString();
    return typeof value === 'object' ? stringify(value) : value;
  })]);
  return output('geometries.csv', Papa.unparse([header, ...records]), 'text/csv');
}

async function geojsonToWkt(source, { format }) {
  const [value, { geojsonToWKT }] = await Promise.all([geojson(source), import('@terraformer/wkt')]);
  if (value.crs != null) throw new Error('Use RFC 7946 GeoJSON in EPSG:4326 without a legacy CRS member.');
  const rows = value.type === 'FeatureCollection' ? value.features : [value.type === 'Feature' ? value : feature(value)];
  const shapes = rows.flatMap(row => row.geometry ? [row.geometry] : []);
  shapes.forEach(geometry => {
    checkDimensions(geometryOnly(geometry));
    checkExactRings(geometry);
  });
  const encode = geometry => serializeWkt(geometry, geojsonToWKT);
  if (format === 'CSV with properties') return wktCsv(rows, encode);
  if (format === 'GeometryCollection') return output('geometries.wkt', encode(geometries(shapes)));
  if (!shapes.length) throw new Error('There are no feature geometries to export.');
  return output('geometries.wkt', shapes.map(encode).join('\n'));
}

export const geoConverters = {
  'gpx-to-geojson': converter('GPX', '.gpx,.xml,application/gpx+xml', gpxExample, gpxToGeojson),
  'kml-to-geojson': converter('KML', '.kml,.xml,application/vnd.google-earth.kml+xml', kmlExample, kmlToGeojson),
  'wkt-to-geojson': converter('WKT', '.wkt,.txt,text/plain', wktExample, wktToGeojson, [
    pick('format', 'Output shape', ['FeatureCollection', 'GeometryCollection', 'Geometry']),
  ], 'Or paste WKT in EPSG:4326 (longitude then latitude)'),
  'geojson-to-wkt': converter('GeoJSON', '.geojson,.json,application/geo+json', geojsonExample, geojsonToWkt, [
    pick('format', 'Output format (CSV keeps feature properties)', ['WKT per line', 'GeometryCollection', 'CSV with properties']),
  ]),
};
