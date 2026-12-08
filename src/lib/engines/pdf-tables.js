function validNumber(input, minimum, maximum, field) {
  const value = Number(input);
  if (!input || !Number.isFinite(value) || value < minimum || value > maximum) {
    throw new Error(field + ' must be between ' + minimum + ' and ' + maximum + '.');
  }
  return value;
}

function splitRows(items, tolerance) {
  const rows = [];
  for (const item of items.sort((a,b) => a.y - b.y || a.x - b.x)) {
    const previous = rows.at(-1);
    if (!previous || item.y - previous.y > tolerance) rows.push({ y:item.y, items:[item] });
    else previous.items.push(item);
  }
  return rows.map(({items}) => items.sort((a,b) => a.x - b.x));
}

function toCells(row, minimumGap) {
  const cells = [];
  for (const word of row) {
    const previous = cells.at(-1);
    if (!previous || word.x - previous.right >= minimumGap) {
      cells.push({ x:word.x, right:word.x + word.width, text:word.text });
    } else {
      previous.text += ' ' + word.text;
      previous.right = Math.max(previous.right,word.x + word.width);
    }
  }
  return cells;
}

function inferredStarts(rows) {
  const columns = [];
  const cells = rows.flatMap(row => row).sort((a,b) => a.x-b.x);
  for (const cell of cells) {
    if (!columns.length || cell.x - columns.at(-1) > 10) columns.push(cell.x);
  }
  if (columns.length > 200) throw new Error('Too many column starts were inferred. Enter column boundaries in points.');
  return columns.slice(1).map(x => x - .25);
}

export async function extractPdfTables(document, pdfjs, indices, values) {
  const tolerance = validNumber(values.rowTolerance || '3',.1,100,'Row tolerance');
  const minimumGap = validNumber(values.cellGap || '12',1,200,'Cell gap');
  const divisions = values.boundaries.trim() ? values.boundaries.trim().split(/[,\s]+/).map(Number) : [];
  if (divisions.length > 199 || divisions.some((value,index) => !Number.isFinite(value) || value <= 0 ||
      (index > 0 && value <= divisions[index - 1]))) throw new Error('Enter increasing positive column boundaries in points.');
  const sheets = [];
  for (const index of indices) {
    const page = await document.getPage(index + 1);
    const viewport = page.getViewport({ scale:1 });
    const content = await page.getTextContent();
    const words = content.items.flatMap(item => {
      if (!item.str?.trim() || !item.transform) return [];
      const [a,b,,,x,y] = pdfjs.Util.transform(viewport.transform,item.transform);
      if (a <= 0 || Math.abs(b) > a*.2) return [];
      return [{x,y,width:Math.abs(item.width),text:item.str.trim()}];
    });
    if (!words.length) continue;
    const rows = splitRows(words,tolerance);
    const cells = divisions.length
      ? rows
      : rows.map(row => toCells(row,minimumGap));
    const columns = divisions.length ? divisions : inferredStarts(cells);
    const data = cells.map(row => {
      const output = Array(columns.length + 1).fill('');
      for (const {x,text} of row) {
        const boundary = columns.findIndex(value => x < value);
        const cell = boundary < 0 ? columns.length : boundary;
        output[cell] += (output[cell] ? ' ' : '') + text;
      }
      return output;
    });
    sheets.push({sheet:'Page ' + (index + 1), data});
  }
  if (!sheets.length) throw new Error('No horizontal selectable text found on the chosen pages.');
  return sheets;
}
