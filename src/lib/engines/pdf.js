import {
  PDFDocument, PDFArray, PDFDict, PDFHexString, PDFName, PDFString, StandardFonts,
  beginText, endText, popGraphicsState, pushGraphicsState, setFontAndSize, setTextMatrix, setTextRenderingMode, showText, TextRenderingMode,
} from 'pdf-lib'
import { zipSync } from 'fflate'
import { lazy } from 'react'
import { loadPdfJs } from '@/lib/pdfjs'
import { explained, lockPdf } from '@/lib/pdf/engine-guards'
import { copyDetails, keepPages } from '@/lib/pdf/keep-pages'
import { dropHiddenPages, dropOrphans } from '@/lib/pdf/drop-hidden-pages'
import { openPdf } from '@/lib/pdf/open-pdf'
import { createFields, getAcroForm, listFields, setFieldValues } from './pdf-forms.js'

const pagesField = (label = 'Pages (blank means all)') => ({name:'pages', label, type:'text'})
const pdfFile = (name = 'files', label = 'PDF file', multiple = false) => ({name, label, type:'file', accept:'.pdf,application/pdf', multiple})
const textField = (name, label, value = '') => ({name, label, type:'text', default:value})
const passwordField = (name, label) => ({name, label, type:'password', default:''})
const area = (name, label, value = '') => ({name, label, type:'textarea', default:value})
const numberField = (name, label, value) => ({name, label, type:'number', default:value})
const select = (name, label, options, value = options[0]) => ({name, label, type:'select', options, default:value})
const checkbox = (name, label, value = false) => ({name, label, type:'checkbox', default:value})
const colorField = (name, label, value) => ({name, label, type:'color', default:value})

const pdfType = 'application/pdf'
const stem = (name = 'document.pdf') => name.replace(/\.[^.]+$/, '')
const matchName = key => PDFName.of(key)
const pagePaper = {
  'A4': [595.28, 841.89], 'Letter': [612, 792], 'A3': [841.89, 1190.55],
  'A5': [419.53, 595.28], 'Legal': [612, 1008],
}
const papers = Object.keys(pagePaper)
const positions = ['Bottom center','Bottom right','Bottom left','Top center','Top right','Top left','Center']

function requireFile(files, name = 'PDF') {
  if (!files?.length) throw new Error(`Choose a ${name} file first.`)
  return files[0]
}

function range(input, length, { unique = true, defaultAll = true } = {}) {
  const value = String(input ?? '').trim()
  if (!value) {
    if (!defaultAll) throw new Error('Enter one or more page numbers or ranges.')
    return Array.from({length}, (_, index) => index)
  }
  const indices = []
  for (const token of value.split(/[\s,;]+/)) {
    const bounds = token.match(/^(\d+)(?:[-–](\d+))?$/)
    if (!bounds) throw new Error(`Invalid page range "${token}". Use numbers or ranges such as 2, 4-6.`)
    const start = Number(bounds[1])
    const end = Number(bounds[2] ?? start)
    if (start < 1 || start > length || end < 1 || end > length) {
      throw new Error(`Page range "${token}" falls outside 1–${length}.`)
    }
    const step = start <= end ? 1 : -1
    for (let index = start; index !== end + step; index += step) indices.push(index - 1)
  }
  return unique ? [...new Set(indices)] : indices
}

const readPdf = files => openPdf(files?.[0])
const result = (name, data, type = pdfType, extras = {}) => ({name, blob: new Blob([data], {type}), ...extras})
const finish = async (pdf, file, suffix) => {
  // pdf-lib saves every object it read, so contents that were removed or replaced must be dropped here.
  await dropOrphans(pdf)
  return [result(`${stem(file?.name)}-${suffix}.pdf`, await pdf.save())]
}

// A new file with only these pages. Nothing of the other pages may stay inside it.
const outputPages = (source, indices) => keepPages(source, indices)
// The same for tools that change one document, which keeps its title, author and language.
const sameDocument = async (source, indices) => copyDetails(source, await keepPages(source, indices))

async function readBookmarks(document, recurse = true) {
  const convert = async entries => Promise.all(entries.map(async bookmark => {
    let page = null
    try {
      const destination = typeof bookmark.dest === 'string' ? await document.getDestination(bookmark.dest) : bookmark.dest
      const target = destination?.[0]
      const index = Number.isInteger(target) ? target : target ? await document.getPageIndex(target) : null
      if (Number.isInteger(index) && index >= 0 && index < document.numPages) page = index + 1
    } catch { /* Named and damaged destinations can be unresolved. */ }
    return {title:bookmark.title, page, ...(bookmark.url ? {url:bookmark.url} : {}),
      ...(recurse && bookmark.items?.length ? {children:await convert(bookmark.items)} : {})}
  }))
  return convert(await document.getOutline() ?? [])
}
function writeBookmarks(pdf, entries) {
  const type = matchName('Outlines')
  if (!Array.isArray(entries)) throw new Error('Enter a JSON array of bookmarks.')
  if (entries.length === 0) { pdf.catalog.delete(type); return }
  const root = pdf.context.obj({Type:'Outlines'})
  const rootRef = pdf.context.register(root)
  let total = 0
  function write(items,parent,parentRef,depth) {
    if (!Array.isArray(items)) throw new Error('Bookmark children must be an array.')
    if (depth > 64 || total+items.length > 10000) throw new Error('Use at most 10,000 bookmarks and 64 nested levels.')
    total += items.length
    const nodes = items.map(item => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Each bookmark must be an object.')
      const {title,page,children,url} = item
      if (typeof title !== 'string' || !title.trim()) throw new Error('Each bookmark needs a nonempty title.')
      if (page != null && (!Number.isInteger(page) || page < 1 || page > pdf.getPageCount())) throw new Error('Choose a valid bookmark page number.')
      const dict = pdf.context.obj({Title:PDFHexString.fromText(title),Parent:parentRef})
      if (page != null) {
        if (url != null) throw new Error('Choose a page or an external URL for each bookmark.')
        dict.set(matchName('Dest'),pdf.context.obj([pdf.getPage(page-1).ref,'Fit']))
      } else if (url != null) {
        let link
        try {
          if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) throw new Error()
          link = new URL(url)
          if (!['http:','https:'].includes(link.protocol) || link.username || link.password) throw new Error()
        } catch { throw new Error('Enter an absolute HTTP or HTTPS bookmark URL without credentials.') }
        dict.set(matchName('A'),pdf.context.obj({S:'URI',URI:PDFString.of(link.href.replace(/[\\()]/g,'\\$&'))}))
      }
      return {dict,ref:pdf.context.register(dict),children}
    })
    if (!nodes.length) return 0
    parent.set(matchName('First'),nodes[0].ref)
    parent.set(matchName('Last'),nodes.at(-1).ref)
    let descendants = nodes.length
    nodes.forEach(({dict,ref,children},index) => {
      if (index > 0) dict.set(matchName('Prev'),nodes[index-1].ref)
      if (index+1 < nodes.length) dict.set(matchName('Next'),nodes[index+1].ref)
      if (children !== undefined) descendants += write(children,dict,ref,depth+1)
    })
    parent.set(matchName('Count'),pdf.context.obj(descendants))
    return descendants
  }
  write(entries,root,rootRef,1)
  pdf.catalog.set(type,rootRef)
}

async function browserDocument(files, password) {
  const pdfjs = await loadPdfJs()
  return {
    pdfjs,
    loading: pdfjs.getDocument({
      data: new Uint8Array(await requireFile(files).arrayBuffer()),
      password: password || undefined,
      useSystemFonts: true,
      useWasm: false,
      useWorkerFetch: false,
      enableHWA: true,
    }),
  }
}

async function withBrowserPdf(files, operation, password) {
  const {loading, pdfjs} = await browserDocument(files, password)
  try {
    return await operation(await loading.promise, pdfjs)
  } finally {
    await loading.destroy()
  }
}

async function decodePdfBase64({files, input, filename}) {
  const {base64ToPdf, pdfFileName} = await import('@/lib/pdf/base64-pdf')
  const file = files?.[0]
  const name = pdfFileName(filename, file?.name)
  const {bytes, text} = await base64ToPdf(file ? await file.text() : input ?? '', name, async data => {
    const {loading} = await browserDocument([new File([data], name, {type:pdfType})])
    try {
      const {numPages} = await loading.promise
      return {numPages}
    } finally {
      await loading.destroy()
    }
  })
  return [{name:'Result', text}, result(name, bytes)]
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)
  if (canvas.width < 1 || canvas.height < 1 || canvas.width * canvas.height > 64e6 ||
      canvas.width > 16384 || canvas.height > 16384) {
    throw new Error('These dimensions exceed the canvas limit. Reduce DPI or page size.')
  }
  return canvas
}

function canvasBlob(canvas, type = 'image/png', quality = .92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob || blob.type !== type) {
        reject(new Error(`This browser could not encode ${type} at the selected size.`))
        return
      }
      resolve(blob)
    }, type, quality)
  })
}

async function pageCanvas(pdfDocument, pageNumber, dpi = 96) {
  const page = await pdfDocument.getPage(pageNumber)
  const scale = Number(dpi) / 72
  if (!Number.isFinite(scale) || scale < 1 / 9 || scale > 1200 / 72) {
    throw new Error('Choose a resolution from 8 to 1200 DPI.')
  }
  const viewport = page.getViewport({scale})
  const canvas = makeCanvas(viewport.width, viewport.height)
  await page.render({canvas, canvasContext:canvas.getContext('2d'), viewport}).promise
  return {page, canvas, viewport}
}

// Opens a PDF for viewing and explains password and damage errors in plain words.
async function viewPdf(file, what, password, passwordLabel, operation) {
  const {readPdfBytes, explainViewerError} = await import('@/lib/pdf/open-pdf')
  await readPdfBytes(file, what)
  try {
    return await withBrowserPdf([file], operation, password)
  } catch (error) {
    throw explainViewerError(error, file.name, passwordLabel)
  }
}

async function adjustPdfColors(values) {
  const file = values.files?.[0]
  const {readPdfBytes, parsePageList, numberBetween, pagesWord} = await import('@/lib/pdf/open-pdf')
  await readPdfBytes(file)
  const brightness = numberBetween(values.brightness, 'Brightness', 0, 200) / 100
  const contrast = numberBetween(values.contrast, 'Contrast', 0, 300) / 100
  const plain = brightness === 1 && contrast === 1
  if (values.effect === 'Brightness and contrast' && plain) throw new Error('Change Brightness or Contrast first. Both are at 100%, which leaves the pages as they are.')
  const name = `${stem(file.name)}-${values.effect === 'Invert colors' ? 'inverted' : values.effect === 'Grayscale' ? 'grayscale' : 'adjusted'}.pdf`
  if (values.keepText && values.effect !== 'Brightness and contrast' && plain) {
    const pdf = await openPdf(file).catch(error => {
      throw /is locked/.test(error.message) ? new Error(`${error.message} Or switch off "Keep text selectable" and get the pages as pictures.`) : error
    })
    const pages = parsePageList(values.pages, pdf.getPageCount())
    const {recolorPages} = await import('@/lib/pdf/page-colors')
    const {flattened} = recolorPages(pdf, pages, values.effect === 'Invert colors' ? 'invert' : 'grayscale')
    await dropOrphans(pdf)
    return [result(name, await pdf.save(), pdfType, {
      text:`Changed ${pages.length} of ${pagesWord(pdf.getPageCount())}. Text can still be selected and links still work.${flattened ? ' Form fields and comments became part of the page.' : ''}`,
    })]
  }
  const {adjustPixels} = await import('@/lib/pdf/page-colors')
  return viewPdf(file, undefined, values.password, 'Open password', async document => {
    const output = await PDFDocument.create()
    const pages = new Set(parsePageList(values.pages, document.numPages))
    const others = pages.size < document.numPages ? await openPdf(file) : null
    const copies = others ? await output.copyPages(others, others.getPageIndices().filter(index => !pages.has(index))) : []
    for (let index = 0; index < document.numPages; index++) {
      if (!pages.has(index)) {
        output.addPage(copies.shift())
        continue
      }
      const {canvas, viewport} = await pageCanvas(document, index + 1, values.dpi)
      try {
        const ctx = canvas.getContext('2d')
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
        adjustPixels(pixels.data, values.effect, brightness, contrast)
        ctx.putImageData(pixels, 0, 0)
        // PNG is smaller and sharper for text pages, JPEG for photos and scans.
        const [png, jpeg] = [await canvasBlob(canvas), await canvasBlob(canvas, 'image/jpeg', .9)]
        const image = png.size <= jpeg.size ? await output.embedPng(await png.arrayBuffer()) : await output.embedJpg(await jpeg.arrayBuffer())
        const width = viewport.width / viewport.scale, height = viewport.height / viewport.scale
        output.addPage([width, height]).drawImage(image, {x:0, y:0, width, height})
      } finally {
        canvas.width = 0
      }
    }
    await dropHiddenPages(output)
    return [result(name, await output.save(), pdfType, {
      text:`Changed ${pages.size} of ${pagesWord(document.numPages)}. The changed pages are now pictures at ${Number(values.dpi)} DPI, so their text can no longer be selected and links do not work.`,
    })]
  })
}

async function extractText(pdfDocument, indices = range('', pdfDocument.numPages)) {
  return Promise.all(indices.map(async index => {
    const page = await pdfDocument.getPage(index + 1)
    const {items} = await page.getTextContent()
    return items.reduce((output, item) => typeof item.str === 'string'
      ? output + item.str + (item.hasEOL ? '\n' : ' ')
      : output, '').trim()
  }))
}
/** One page per PNG or JPG: the size of the picture, or the largest fit on paper turned the same way. */
async function picturesToPdf(pictures, paperName, signal) {
  const output = await PDFDocument.create()
  for (const picture of pictures) {
    signal?.throwIfAborted()
    const data = await picture.arrayBuffer()
    const image = picture.type === 'image/png' ? await output.embedPng(data) : await output.embedJpg(data)
    const paper = [...(pagePaper[paperName] ?? [image.width, image.height])]
    if (pagePaper[paperName] && (image.width > image.height) !== (paper[0] > paper[1])) paper.reverse()
    const [width, height] = paper
    const fitted = image.scaleToFit(width, height)
    output.addPage(paper).drawImage(image, {x:(width - fitted.width) / 2, y:(height - fitted.height) / 2, ...fitted})
  }
  return output.save()
}

function addOcrLayer(page, viewport, font, blocks) {
  const fontKey = page.node.newFontDictionary(font.name, font.ref)
  const operators = [pushGraphicsState(), beginText(), setFontAndSize(fontKey, 1), setTextRenderingMode(TextRenderingMode.Invisible)]
  const allowed = new Set(font.getCharacterSet())
  let words = 0
  for (const block of blocks ?? []) {
    for (const paragraph of block.paragraphs) {
      for (const line of paragraph.lines) {
        for (const {text, bbox} of line.words) {
          if (!text.trim() || bbox.x1 <= bbox.x0 || bbox.y1 <= bbox.y0) continue
          const label = Array.from(text.trim(), character => allowed.has(character.codePointAt(0)) ? character : '?').join('')
          const unitWidth = font.widthOfTextAtSize(label, 1)
          if (unitWidth <= 0) continue
          const [x,y] = viewport.convertToPdfPoint(bbox.x0, bbox.y1)
          const [xx,xy] = viewport.convertToPdfPoint(bbox.x1, bbox.y1)
          const [yx,yy] = viewport.convertToPdfPoint(bbox.x0, bbox.y0)
          operators.push(setTextMatrix((xx - x) / unitWidth, (xy - y) / unitWidth, yx - x, yy - y, x, y), showText(font.encodeText(label)))
          words++
        }
      }
    }
  }
  if (words) {
    operators.push(endText(), popGraphicsState())
    for (let index = 0; index < operators.length; index += 2048) page.pushOperators(...operators.slice(index, index + 2048))
  }
  return words
}

function whenTextMissing(value, label) {
  if (!String(value ?? '').trim()) throw new Error(`Enter ${label}.`)
  return String(value)
}

function tool(fields, run) {
  return {fields, run}
}

const pad = (value, digits) => String(value).padStart(digits, '0')
const single = (fields, run) => tool([pdfFile(), ...fields], run)
const edits = (suffix, fields, edit) => single(fields, async values => {
  const pdf = await readPdf(values.files)
  return finish(await edit(pdf, values) || pdf, requireFile(values.files), suffix)
})
const browserTool = (fields, run) => single(fields, values => viewPdf(values.files[0], 'the PDF', values.password, 'Open password', (document, pdfjs) => run(document, values, pdfjs)))
const selectPages = (values, pdf, options) => range(values.pages, pdf.getPageCount(), options)
const minMax = (value, min, max, label) => {
  const number = Number(value)
  if (!Number.isFinite(number) || number < min || number > max) throw new Error(`${label} must be between ${min} and ${max}.`)
  return number
}

async function drawStamps(pdf, values, getMessage) {
  const {parsePosition, parseColor, assertPrintable, stampLine, turnedAround, visibleBox, turnOf, displaySize} = await import('@/lib/pdf/page-stamps')
  const font = await pdf.embedFont(StandardFonts[values.font || 'Helvetica'])
  const size = minMax(values.size ?? 12, 4, 240, 'Font size')
  const color = parseColor(values.color || '#1f2937')
  const opacity = minMax(values.opacity ?? 100, 0, 100, 'Opacity') / 100
  const angle = Number(values.angle) || 0
  selectPages(values, pdf).forEach((pageIndex, stampIndex) => {
    const page = pdf.getPage(pageIndex)
    const message = String(getMessage(pageIndex, stampIndex))
    if (!message) return
    assertPrintable(font, message, 'The text')
    if (!angle && opacity === 1) {
      stampLine(page, font, message, {...parsePosition(values.position || 'Bottom center'), size, color, margin:24})
      return
    }
    const {width, height} = displaySize(visibleBox(page), turnOf(page))
    const {edge, side} = parsePosition(values.position || 'Center')
    const textWidth = font.widthOfTextAtSize(message, size)
    const u = side === 'left' ? 24 + textWidth / 2 : side === 'right' ? width - 24 - textWidth / 2 : width / 2
    const v = edge === 'top' ? height - 24 - size / 2 : edge === 'bottom' ? 24 + size / 2 : height / 2
    page.drawText(message, {...turnedAround(page, u, v, textWidth, size * .7, angle), font, size, color, opacity})
  })
}

async function qpdf(input, args) {
  const script = new URL('/vendor/qpdf/qpdf.js', location.origin).href
  const wasm = new URL('/vendor/qpdf/qpdf.wasm', location.origin).href
  const workerSource = function () {
    self.onmessage = async ({data}) => {
      const logs = []
      try {
        importScripts(data.script)
        const qpdfModule = await self.Module({
          locateFile: filename => filename.endsWith('.wasm') ? data.wasm : filename,
          print: message => logs.push(message),
          printErr: message => logs.push(message),
          noExitRuntime:true,
        })
        qpdfModule.FS.writeFile('/input.pdf', new Uint8Array(data.input))
        const status = qpdfModule.callMain(data.args)
        if (status && status !== 3) throw new Error(logs.join('\n') || `PDF command exited with status ${status}.`)
        const output = qpdfModule.FS.readFile('/output.pdf')
        self.postMessage({output}, [output.buffer])
      } catch (error) {
        self.postMessage({error:logs.join('\n') || error.message})
      }
    }
  }
  const workerURL = URL.createObjectURL(new Blob([`(${workerSource.toString()})()`], {type:'text/javascript'}))
  let worker
  try {
    worker = new Worker(workerURL)
    const bytes = await input.arrayBuffer()
    return await new Promise((resolve, reject) => {
      worker.onmessage = ({data}) => data.error ? reject(new Error(data.error)) : resolve(data.output)
      worker.onerror = event => reject(new Error(event.message || 'The PDF worker failed to start.'))
      worker.postMessage({script, wasm, input:bytes, args}, [bytes])
    })
  } finally {
    worker?.terminate()
    URL.revokeObjectURL(workerURL)
  }
}

const protection = [
  passwordField('newPassword', 'New open password'),
  passwordField('ownerPassword', 'Owner password (optional)'),
  select('printing', 'Printing', ['Full', 'Low resolution', 'None'], 'Full'),
  checkbox('copying', 'Allow copying', true),
  checkbox('editing', 'Allow editing', true),
]

function protectionArgs(values, restrict = false) {
  const user = restrict ? '' : whenTextMissing(values.newPassword, 'a new open password')
  const owner = values.ownerPassword || Array.from(crypto.getRandomValues(new Uint8Array(20)), byte => byte.toString(16).padStart(2, '0')).join('')
  if (owner === user) throw new Error('Choose different open and owner passwords.')
  const printing = {'Full':'full', 'Low resolution':'low', 'None':'none'}[values.printing] || 'full'
  return ['--encrypt', user, owner, '256', `--print=${printing}`, `--extract=${values.copying ? 'y' : 'n'}`,
    `--modify=${values.editing ? 'all' : 'none'}`, '--']
}

async function checkPdfResult(values, args, suffix) {
  const file = requireFile(values.files)
  const bytes = await qpdf(file, [...args, '/input.pdf', '/output.pdf'])
  return [result(`${stem(file.name)}-${suffix}.pdf`, bytes)]
}

const stampFields = [
  pagesField(), select('position', 'Position', positions), numberField('size', 'Font size (pt)', 12),
  colorField('color', 'Color', '#29364a'),
]
// The visitor's own calendar day. toISOString would give yesterday until 05:30 in India.
const today = () => {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`
}
const dateStyles = {
  '30/12/2026': ([y, m, d]) => `${d}/${m}/${y}`,
  '30 December 2026': ([y, m, d]) => `${Number(d)} ${monthName(m)} ${y}`,
  '12/30/2026': ([y, m, d]) => `${m}/${d}/${y}`,
  'December 30, 2026': ([y, m, d]) => `${monthName(m)} ${Number(d)}, ${y}`,
  '2026-12-30': parts => parts.join('-'),
}
const monthName = month => new Date(Date.UTC(2000, Number(month) - 1, 1)).toLocaleDateString('en-GB', {month:'long', timeZone:'UTC'})
const documentFields = [select('paper', 'Paper size', papers), numberField('size', 'Font size (pt)', 11)]
const tableFields = [
  select('keep','Keep',['Tables only','All text on the page']),
  select('decimal','Decimal mark in the PDF',['Detect','Point: 1,234.50','Comma: 1.234,50']),
  checkbox('join','Join a table that runs over several pages',true),
  textField('boundaries','Column edges in points from the left (optional)'),
  passwordField('password','Open password (optional)'),
]
const readTables = async (document, values, pdfjs, onProgress) => {
  const {parseBoundaries, readTables:read} = await import('@/lib/pdf/table-export')
  const {parsePageList} = await import('@/lib/pdf/open-pdf')
  return read(document, pdfjs, parsePageList(values.pages, document.numPages),
    {keep:values.keep, join:values.join, boundaries:parseBoundaries(values.boundaries)}, onProgress)
}
// Opens the PDF, reads the page list and passes on the file name without its ending.
const chosenPages = async (values, use) => {
  const {parsePageList} = await import('@/lib/pdf/open-pdf')
  return viewPdf(values.files?.[0], 'a PDF file', values.password, 'Open password', (document, pdfjs) =>
    use(document, parsePageList(values.pages, document.numPages), stem(values.files[0].name), pdfjs))
}
const pictureTool = (format, fields) => ({action:`Convert to ${format}`, ...single([pagesField(), ...fields, passwordField('password','Open password (optional)')], async (values, runtime) => {
  const {pdfToPictures} = await import('@/lib/pdf/page-pictures')
  return chosenPages(values, (document, pages, name) => pdfToPictures(document, pages, name, {...values, format:format.toLowerCase()}, runtime))
})})

const bytesLabel = bytes => bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024
  ? `${(bytes / 1024).toFixed(2)} KiB` : `${(bytes / (1024 * 1024)).toFixed(2)} MiB`

const boundsField = name => numberField(name, `${name[0].toUpperCase()}${name.slice(1)} (pt)`, 0)
const marginFields = ['left','right','top','bottom'].map(boundsField)
const validInset = (value, label) => minMax(value || 0, 0, 5000, label)
const coordinates = [boundsField('left'), boundsField('top'), numberField('width','Width (pt)',0), numberField('height','Height (pt)',0)]
function region(values, canvas, scale) {
  const x = Math.round(validInset(values.left, 'Left') * scale)
  const y = Math.round(validInset(values.top, 'Top') * scale)
  const width = Math.min(canvas.width - x, Math.round(Number(values.width) * scale) || canvas.width - x)
  const height = Math.min(canvas.height - y, Math.round(Number(values.height) * scale) || canvas.height - y)
  if (width <= 0 || height <= 0) throw new Error('Draw or enter a region inside the page.')
  return {x, y, width, height}
}

function findForeground(canvas, tolerance = 245) {
  const {width, height} = canvas
  const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data
  let left = width, right = 0, top = height, bottom = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      if (pixels[i + 3] < 12 || Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) >= tolerance) continue
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  }
  if (left > right) return null
  return {left, right, top, bottom}
}

async function makeRedacted(values) {
  const {searchable, runPieces, letterPieces, phraseBoxes, annotationHas, mapBox} = await import('@/lib/pdf/redact-text')
  const queries = String(values.search || '').split(/\n+/).filter(line => searchable(line))
  const single = Number(values.width) && Number(values.height) ? [{x:Number(values.left) || 0, y:Number(values.top) || 0, width:Number(values.width), height:Number(values.height)}] : []
  // Areas drawn on the page picture, measured in points from its top left corner.
  const areas = values.areas ?? {}
  const drawn = Object.values(areas).some(list => list.length)
  if (!queries.length && !single.length && !drawn) throw new Error('Type the text to remove or mark an area first.')
  const file = values.files?.[0]
  return viewPdf(file, undefined, values.password, 'Open password', async (pdfDocument, pdfjs) => {
    const selected = new Set(range(values.pages, pdfDocument.numPages))
    const output = await PDFDocument.create()
    const report = [], withoutText = [], found = new Map(queries.map(query => [query, 0]))
    let hits = 0, marked = 0
    for (let pageIndex = 0; pageIndex < pdfDocument.numPages; pageIndex++) {
      const {page, canvas, viewport} = await pageCanvas(pdfDocument, pageIndex + 1, values.dpi)
      const context = canvas.getContext('2d')
      const cover = ({left, top, right, bottom}, edge) => context.fillRect(Math.floor(left - edge), Math.floor(top - edge), Math.ceil(right - left + edge * 2), Math.ceil(bottom - top + edge * 2))
      context.fillStyle = '#000'
      for (const {x, y, width, height} of [...(selected.has(pageIndex) ? single : []), ...(areas[pageIndex] ?? [])]) {
        cover({left:x * viewport.scale, top:y * viewport.scale, right:(x + width) * viewport.scale, bottom:(y + height) * viewport.scale}, 0)
        marked++
      }
      if (queries.length && selected.has(pageIndex)) {
        const {items} = await page.getTextContent()
        const {fnArray, argsArray} = await page.getOperatorList()
        const fontOf = name => { try { return page.commonObjs.get(name) } catch { return null } }
        const runs = runPieces(items, viewport.transform)
        const letters = letterPieces({fnArray, argsArray}, pdfjs.OPS, fontOf, viewport.transform)
        const annotations = await page.getAnnotations()
        let count = 0
        for (const query of queries) {
          const places = phraseBoxes(runs, letters, [query])
          for (const box of places.boxes) cover(box, Math.max(2, (box.bottom - box.top) * .08))
          let here = places.hits
          // Form answers and comments are drawn on the page without being part of its text.
          for (const annotation of annotations) {
            if (!annotationHas(annotation, [query])) continue
            const [left, bottom, right, top] = annotation.rect
            cover(mapBox(viewport.transform, left, bottom, right, top), 2)
            here++
          }
          found.set(query, found.get(query) + here)
          count += here
        }
        hits += count
        if (count) report.push(`Page ${pageIndex + 1}: ${count} ${count === 1 ? 'match' : 'matches'} covered`)
        if (!items.some(item => item.str?.trim())) withoutText.push(pageIndex + 1)
      }
      const image = await output.embedPng(await (await canvasBlob(canvas)).arrayBuffer())
      canvas.width = 0
      const newPage = output.addPage([viewport.width / viewport.scale, viewport.height / viewport.scale])
      newPage.drawImage(image, {x:0, y:0, width:newPage.getWidth(), height:newPage.getHeight()})
    }
    if (!hits && !marked) {
      throw new Error(withoutText.length
        ? `The text was not found. ${withoutText.length === 1 ? `Page ${withoutText[0]} has` : `Pages ${withoutText.join(', ')} have`} no text layer, only a picture, so mark the area there instead.`
        : 'The text was not found on the chosen pages. Check the spelling, or mark the area instead.')
    }
    const [download] = await finish(output, file, 'redacted')
    download.text = [
      queries.length ? `${hits} ${hits === 1 ? 'match' : 'matches'} of your text covered${marked ? `, and ${marked} marked ${marked === 1 ? 'area' : 'areas'}` : ''}.` : `${marked} marked ${marked === 1 ? 'area' : 'areas'} covered.`,
      ...report,
      ...[...found].filter(([, count]) => !count).map(([query]) => `Not found anywhere: "${query.trim()}"`),
      ...(queries.length && withoutText.length ? [`Not searched, because the page is only a picture: ${withoutText.join(', ')}. Look at ${withoutText.length === 1 ? 'it' : 'them'} yourself.`] : []),
      'Every page is now a picture, so nothing can be selected or uncovered. Look through the new file before you send it.',
    ].join('\n')
    return [download]
  })
}

const normalizeComparison = (image, canvas) => {
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  if (image) context.drawImage(image, 0, 0)
  return context
}

// Page text with the spaces the PDF itself has, so words are not cut at font changes.
async function comparisonText(document, pages) {
  const output = []
  for (const page of pages.filter(number => number <= document.numPages)) {
    const {items} = await (await document.getPage(page)).getTextContent()
    output.push({page, text:items.map(item => typeof item.str === 'string' ? item.str + (item.hasEOL ? '\n' : '') : '').join('')})
  }
  return output
}

async function comparePdfs(values) {
  const {parsePageList, readPdfBytes} = await import('@/lib/pdf/open-pdf')
  const {pageWords, compareWords, comparisonSummary} = await import('@/lib/pdf/compare-text')
  const [original, changed] = [values.files?.[0], values.other?.[0]]
  await readPdfBytes(original, 'the original PDF')
  await readPdfBytes(changed, 'the changed PDF')
  return viewPdf(original, 'the original PDF', values.password, 'Password of the original', left =>
    viewPdf(changed, 'the changed PDF', values.otherPassword, 'Password of the changed PDF', async right => {
      const numbers = parsePageList(values.pages, Math.max(left.numPages, right.numPages)).map(index => index + 1)
      const wordsA = pageWords(await comparisonText(left, numbers))
      const wordsB = pageWords(await comparisonText(right, numbers))
      const hasText = {original:wordsA.length > 0, changed:wordsB.length > 0}
      const changes = hasText.original && hasText.changed ? compareWords(wordsA, wordsB) : []
      const scores = []
      const out = []
      for (const n of numbers) {
        const a = n <= left.numPages ? (await pageCanvas(left, n, values.dpi)).canvas : null
        const b = n <= right.numPages ? (await pageCanvas(right, n, values.dpi)).canvas : null
        const width = Math.max(a?.width || 0, b?.width || 0)
        const height = Math.max(a?.height || 0, b?.height || 0)
        const first = makeCanvas(width,height)
        const second = makeCanvas(width,height)
        const contextA = normalizeComparison(a, first)
        const contextB = normalizeComparison(b, second)
        const pixelsA = contextA.getImageData(0,0,width,height).data
        const pixelsB = contextB.getImageData(0,0,width,height).data
        const sideBySide = values.mode === 'Side by side' || values.mode === 'Before and after'
        const canvas = makeCanvas(values.mode === 'Side by side' ? width * 2 : width, height)
        const context = canvas.getContext('2d')
        const differences = sideBySide ? null : context.createImageData(width,height)
        const cell = Math.max(6, Math.round(Number(values.dpi) / 12)), cells = new Set()
        let changes = 0
        for (let pixel = 0; pixel < pixelsA.length; pixel += 4) {
          const diff = Math.max(Math.abs(pixelsA[pixel] - pixelsB[pixel]), Math.abs(pixelsA[pixel+1] - pixelsB[pixel+1]), Math.abs(pixelsA[pixel+2] - pixelsB[pixel+2]))
          if (diff >= 16) {
            changes++
            const at = pixel / 4
            cells.add(Math.floor(Math.floor(at / width) / cell) * 65536 + Math.floor(at % width / cell))
          }
          if (!differences) continue
          if (values.mode === 'Overlay') {
            for (let channel = 0; channel < 3; channel++) {
              differences.data[pixel + channel] = Math.round((pixelsA[pixel+channel] + pixelsB[pixel+channel]) / 2)
            }
          } else {
            const unchanged = diff < 16
            differences.data[pixel] = unchanged ? 246 : 207
            differences.data[pixel+1] = unchanged ? 249 : Math.round(220 - diff * .7)
            differences.data[pixel+2] = unchanged ? 253 : Math.round(230 - diff * .53)
          }
          differences.data[pixel+3] = 255
        }
        const onlyIn = !b ? 'original' : !a ? 'changed' : undefined
        scores.push({page:n, share:changes / (width * height), ...(onlyIn ? {onlyIn} : {})})
        if (changes || onlyIn || !values.onlyChanged) {
          if (!onlyIn) for (const each of [contextA, contextB]) {
            each.fillStyle = 'rgba(255, 190, 0, .35)'
            for (const key of cells) each.fillRect(key % 65536 * cell, Math.floor(key / 65536) * cell, cell, cell)
          }
          if (values.mode === 'Before and after') {
            if (a) out.push({name:`page-${n}-1-original.png`, blob:await canvasBlob(first)})
            if (b) out.push({name:`page-${n}-2-changed.png`, blob:await canvasBlob(second)})
          } else {
            if (sideBySide) {
              context.drawImage(first,0,0)
              context.drawImage(second,width,0)
              context.fillStyle = '#64748b'
              context.fillRect(width - 1,0,2,height)
            } else context.putImageData(differences,0,0)
            out.push({name:`page-${n}-${values.mode.toLowerCase().replaceAll(' ', '-')}.png`, blob:await canvasBlob(canvas)})
          }
        }
        for (const used of [a, b, first, second, canvas]) if (used) used.width = 0
      }
      return [{name:'What changed', text:comparisonSummary(scores, changes, hasText)}, ...out]
    }))
}

async function attachments(document, includeContents = true) {
  const source = await document.getAttachments()
  if (!source) return []
  const entries = source instanceof Map ? source.entries() : Object.entries(source)
  let index = 0
  const files = []
  for (const [id, entry] of entries) {
    index += 1
    const name = (entry.filename || `attachment-${index}`).split(/[\\/]/).at(-1)
    if (!includeContents) {
      files.push({name, description:entry.description || ''})
      continue
    }
    const content = entry.content ?? await document.getAttachmentContent(id)
    if (content) files.push(result(name,content,'application/octet-stream'))
  }
  return files
}

function flattenAttachmentTree(pdf) {
  const nameKey = matchName('Names')
  const embedded = pdf.catalog.lookupMaybe(nameKey, PDFDict)?.lookupMaybe(matchName('EmbeddedFiles'), PDFDict)
  if (!embedded) return
  const kidsKey = matchName('Kids')
  const entries = [], visited = new Set()
  const pending = [embedded]
  while (pending.length) {
    const node = pending.pop()
    if (visited.has(node)) throw new Error('The PDF attachment name tree contains a cycle.')
    visited.add(node)
    const names = node.lookupMaybe(nameKey, PDFArray)
    if (names) {
      if (names.size() % 2 !== 0) throw new Error('The PDF attachment name tree is incomplete.')
      for (let index = 0; index < names.size(); index += 2) {
        const key = names.lookup(index)
        const bytes = key?.asBytes?.()
        if (!bytes) throw new Error('The PDF contains an invalid attachment name.')
        entries.push({bytes, key: names.get(index), file: names.get(index + 1)})
      }
    }
    const kids = node.lookupMaybe(kidsKey, PDFArray)
    if (kids) for (let index = 0; index < kids.size(); index++) pending.push(kids.lookup(index, PDFDict))
  }
  entries.sort(({bytes: left}, {bytes: right}) => {
    const length = Math.min(left.length, right.length)
    for (let index = 0; index < length; index++) if (left[index] !== right[index]) return left[index] - right[index]
    return left.length - right.length
  })
  embedded.set(nameKey, pdf.context.obj(entries.flatMap(({key, file}) => [key, file])))
  embedded.delete(kidsKey)
  embedded.delete(matchName('Limits'))
}

async function extractEmbeddedImages(values) {
  const file = values.files?.[0]
  const {parsePageList, pagesWord} = await import('@/lib/pdf/open-pdf')
  const {originalJpeg, pictureList} = await import('@/lib/pdf/embedded-images')
  return viewPdf(file, undefined, values.password, 'Open password', async (document, pdfjs) => {
    // The file itself is read too, because pdf.js only hands out decoded pixels.
    const source = await PDFDocument.load(await file.arrayBuffer(), {updateMetadata:false}).catch(() => null)
    const {OPS, ImageKind} = pdfjs
    const pages = parsePageList(values.pages, document.numPages)
    const seen = new Set(), output = [], found = []

    for (const index of pages) {
      const page = await document.getPage(index + 1)
      const {fnArray, argsArray} = await page.getOperatorList()
      for (let operation = 0; operation < fnArray.length; operation++) {
        const opcode = fnArray[operation]
        const mask = opcode === OPS.paintImageMaskXObject || opcode === OPS.paintImageMaskXObjectRepeat
        if (!mask && ![OPS.paintImageXObject,OPS.paintInlineImageXObject,OPS.paintImageXObjectRepeat].includes(opcode)) continue
        let image = argsArray[operation]?.[0]
        const id = typeof image === 'string' ? image : typeof image?.data === 'string' ? image.data : ''
        if (id) {
          if (seen.has(id)) continue
          seen.add(id)
          const pool = id.startsWith('g_') ? page.commonObjs : page.objs
          image = await new Promise(resolve => pool.get(id, resolve))
        }
        if (!image?.width || !image?.height) continue
        if (image.ref) {
          if (seen.has(image.ref)) continue
          seen.add(image.ref)
        }
        // Stencil masks also draw icons and letters. Only page-sized ones are pictures, mostly black-and-white scans.
        if (mask && (image.width < 200 || image.height < 200)) continue
        const {width, height} = image
        const jpeg = source && image.ref ? originalJpeg(source, image.ref) : null
        const name = `${stem(file.name)}-page-${index + 1}-image-${found.length + 1}.${jpeg ? 'jpg' : 'png'}`
        if (jpeg) output.push(result(name, jpeg, 'image/jpeg'))
        else {
          const canvas = makeCanvas(width, height)
          const context = canvas.getContext('2d')
          if (image.bitmap) {
            if (mask) { context.fillStyle = '#fff'; context.fillRect(0, 0, width, height) }
            context.drawImage(image.bitmap,0,0)
          } else if (image.data) {
            const pixels = context.createImageData(width,height)
            if (!mask && image.kind === ImageKind.RGBA_32BPP) pixels.data.set(image.data.subarray(0, width * height * 4))
            else for (let i = 0; i < width * height; i++) {
              const offset = i * 4
              if (!mask && image.kind === ImageKind.RGB_24BPP) pixels.data.set(image.data.subarray(i * 3, i * 3 + 3), offset)
              else {
                const stride = Math.ceil(width / 8)
                const column = i % width
                const bit = image.data[Math.floor(i / width) * stride + (column >> 3)] & (128 >> column % 8)
                pixels.data.fill(bit ? 255 : 0, offset, offset + 3)
              }
              pixels.data[offset+3] = 255
            }
            context.putImageData(pixels,0,0)
          } else continue
          output.push({name, blob:await canvasBlob(canvas)})
          canvas.width = 0
        }
        found.push({name, page:index + 1, width, height, original:Boolean(jpeg)})
      }
      page.cleanup()
    }
    if (!output.length) {
      return `No pictures are stored on the ${pages.length === 1 ? 'chosen page' : pagesWord(pages.length)}. Logos, charts and diagrams are often drawn as shapes instead. To save those, turn the whole page into a picture with the PDF to PNG tool.`
    }
    return [{name:'Pictures found', text:pictureList(found)}, ...output]
  })
}

export const pdf = {
  'base64-to-pdf': {action:'Convert to PDF', ...tool([
    {name:'files',label:'Base64 text file (optional)',type:'file',accept:'.txt,.b64,.base64,.json,text/plain',required:false},
    area('input','Or paste Base64 or a PDF data URL'),
    textField('filename','PDF filename (optional)'),
  ], decodePdfBase64)},

  'pdf-unlock': {
    action:'Unlock PDF',
    note:'Unlock only PDFs that you own or have permission to change. This page does not guess or recover passwords: a file that asks for a password needs the exact one.',
    ...single([passwordField('password','PDF password (leave empty if the file opens without one)')], async values => {
      const file = requireFile(values.files)
      const {readPdfLock} = await import('@/lib/pdf/pdf-access')
      const lock = await readPdfLock(file, values.password || '')
      if (lock === 'password') throw new Error('This PDF asks for a password to open. Type it in the password box, then try again.')
      if (lock === 'wrong-password') throw new Error('That password does not open this PDF. Check capital letters and spaces. This page never guesses passwords, so it needs the exact one.')
      const [output] = await checkPdfResult(values,[`--password=${values.password || ''}`,'--decrypt'],'unlocked').catch(() => {
        throw new Error(lock === 'unreadable'
          ? `${file.name} could not be read as a PDF. It may be damaged, incomplete or a different kind of file.`
          : 'This PDF opens, but its encryption could not be removed. Files locked with a certificate or a DRM system are not supported.')
      })
      return [{...output, text:lock === 'restricted'
        ? 'Encryption and permission limits removed. The copy opens without a password.'
        : 'This PDF was not encrypted, so there was no password or permission limit to remove.'}]
    }),
  },

  'pdf-protect': {
    action:'Protect PDF',
    note:'Keep the open password somewhere safe before you send or delete anything. This page does not store it, and there is no way to recover it if it is lost.',
    ...single(protection, async values => {
      requireFile(values.files)
      return lockPdf(checkPdfResult,values,protectionArgs(values),'protected')
    }),
  },

  'pdf-change-password': {
    action:'Change password',
    note:'You need the existing password. Keep the new one somewhere safe: this page does not store it, and it cannot be recovered.',
    ...single([passwordField('password','Existing password'),...protection], async values => {
      const file = requireFile(values.files)
      const {readPdfLock, lockMessage} = await import('@/lib/pdf/pdf-access')
      const lock = await readPdfLock(file, values.password || '')
      if (lock === 'password') throw new Error('This PDF asks for a password to open. Type that password in the Existing password box, then try again.')
      if (lock === 'wrong-password' || lock === 'unreadable') throw new Error(lockMessage(lock, file.name))
      const [output] = await lockPdf(checkPdfResult,values,[`--password=${values.password || ''}`,...protectionArgs(values)],'password-changed')
      return [lock === 'none' ? {...output, text:`This PDF had no password before; it has one now.\n${output.text}`} : output]
    }),
  },

  'pdf-restrict': {
    action:'Restrict PDF',
    note:'These limits are requests, not a lock. Anyone can open the file, Adobe Acrobat follows the settings, and some other readers and tools ignore them. To keep people out, use an open password.',
    ...single(protection.filter(({name}) => name !== 'newPassword').map(field => {
      if (field.name === 'printing') return {...field, default:'None'}
      if (field.name === 'copying' || field.name === 'editing') return {...field, default:false}
      return field
    }), async values => {
      requireFile(values.files)
      return lockPdf(checkPdfResult,values,protectionArgs(values,true),'restricted')
    }),
  },

  'pdf-to-png': pictureTool('PNG',[numberField('dpi','Resolution (DPI)',150),checkbox('transparent','Transparent background: leave out the white paper',false)]),
  'pdf-to-webp': pictureTool('WebP',[numberField('dpi','Resolution (DPI)',150),numberField('quality','Quality (%)',85),checkbox('transparent','Transparent background: leave out the white paper',false)]),

  'pdf-to-bmp': pictureTool('BMP',[numberField('dpi','Resolution (DPI)',150)]),

  'pdf-to-tiff': {action:'Convert to TIFF', ...single([
    pagesField(), select('together','Files',['One TIFF with all pages','One TIFF for each page']),
    select('colour','Colors',['Color','Gray','Black and white (fax, Group 4)']), numberField('dpi','Resolution (DPI)',300), passwordField('password','Open password (optional)'),
  ], async (values, runtime) => {
    const {pdfToTiff} = await import('@/lib/pdf/page-pictures')
    return chosenPages(values, (document, pages, name) => pdfToTiff(document, pages, name, {
      dpi:values.dpi, together:values.together !== 'One TIFF for each page', colour:{Color:'colour',Gray:'grey'}[values.colour] ?? 'fax',
    }, runtime))
  })},

  'pdf-color-adjust': {
    ...single([
      select('effect','Color effect',['Invert colors','Brightness and contrast','Grayscale']),pagesField('Pages to change (blank means all)'),
      numberField('brightness','Brightness (%)',100), numberField('contrast','Contrast (%)',100),
      checkbox('keepText','Keep text selectable (invert and grayscale)',true), numberField('dpi','Picture resolution (DPI)',150),
      passwordField('password','Open password (optional)'),
    ], adjustPdfColors),
    action:'Change colors',
    note:'Inverting and grayscale keep the text. Changing brightness or contrast turns the pages into pictures, so their text can no longer be selected.',
  },

  'pdf-verify-signatures': {
    action: 'Check signatures',
    ...single([], async ({files}, options) => {
      const { pdfDigitalSignatures } = await import('./pdf-digital-signatures.js')
      return pdfDigitalSignatures(requireFile(files), options)
    }),
    note: 'Checks one thing: whether the document still matches its digital signature. It does not check who issued the certificate or whether it was withdrawn, so a match does not prove who signed. Use Adobe Acrobat Reader for that.',
  },

  'pdf-layers': {Component:lazy(() => import('@/components/tools/pdf/PdfLayers')), ...single([
    select('operation','Action',['Inspect','Save layer defaults']),
    area('visibility','New visibility by layer ID (JSON object)','{}'),
  ], async ({files,...options}, runtime) => {
    const { pdfOptionalContent } = await import('./pdf-optional-content.js')
    return pdfOptionalContent(requireFile(files), options, runtime)
  })},

  'pdf-to-cbz': {action:'Make CBZ', ...single([
    pagesField(), select('format','Page image format',['JPEG','PNG']), numberField('dpi','Resolution (DPI)',150),
    numberField('quality','JPEG quality (%)',90), passwordField('password','Open password (optional)'),
  ], async (values, {signal, onProgress} = {}) => {
    const { maxComicBytes, maxComicPages, writeComicBook } = await import('./comic-book.js')
    const { drawPage, fileSize, pictureBlob } = await import('@/lib/pdf/page-pictures')
    const dpi = minMax(values.dpi,20,1200,'Resolution')
    const type = values.format === 'PNG' ? 'image/png' : 'image/jpeg'
    const quality = values.format === 'PNG' ? undefined : minMax(values.quality,1,100,'JPEG quality') / 100
    return chosenPages(values, async (document, indices, name) => {
      if (indices.length > maxComicPages) throw new Error(`Choose up to ${maxComicPages} pages for one comic file. This choice has ${indices.length}.`)
      const pages = []
      let totalBytes = 0
      for (const [at, index] of indices.entries()) {
        signal?.throwIfAborted()
        onProgress?.(at / indices.length * 100, `Page ${at + 1} of ${indices.length}`)
        const canvas = await drawPage(document, index + 1, dpi)
        try {
          const blob = await pictureBlob(canvas, type, quality)
          totalBytes += blob.size
          if (totalBytes > maxComicBytes) throw new Error('The pages exceed 128 MiB. Lower the resolution or choose fewer pages.')
          pages.push({blob})
        } finally {
          canvas.width = 0
        }
      }
      const blob = await writeComicBook(pages,{signal})
      return [{name:'Result', text:`${pages.length} ${pages.length === 1 ? 'page' : 'pages'} at ${dpi} DPI, ${fileSize(blob.size)}.`}, {name:`${name}.cbz`, blob}]
    })
  })},

  'cbz-to-pdf': {action:'Convert to PDF', ...tool([
    {name:'files',label:'Comic book archive',type:'file',accept:'.cbz,.zip,application/zip,application/vnd.comicbook+zip',multiple:false},
    select('paper','Page size',['Fit images',...papers]),
  ], async (values, options) => {
    const file = requireFile(values.files,'CBZ or ZIP')
    const { readComicPages } = await import('./comic-book.js')
    const pages = await readComicPages(file, options)
    const bytes = await picturesToPdf(pages, values.paper, options?.signal)
    return [{name:'Pages in this order', text:pages.map((page,at) => `${at + 1}. ${page.name}`).join('\n')}, result(stem(file.name) + '.pdf', bytes)]
  })},

  'tiff-to-pdf': {action:'Convert to PDF', ...tool([
    {name:'files',label:'TIFF files',type:'file',accept:'.tif,.tiff,image/tiff',multiple:true,ordered:true},
    pagesField('Pages of each file (blank means all)'),
    select('paper','Page size',['Size of the scan (from its DPI)','One point for each pixel',...papers]),
  ], async (values, runtime) => {
    const {tiffsToPdf} = await import('@/lib/pdf/tiff-to-pdf')
    return tiffsToPdf(values, pagePaper[values.paper], runtime)
  })},

  'pdf-extract': {
    ...edits('extracted',[pagesField('Pages to extract (example: 1, 4-6)')], (pdf,values) =>
      outputPages(pdf,selectPages(values,pdf,{defaultAll:false}))),
    Component:lazy(() => import('@/components/tools/pdf/PdfExtractPages')),
  },

  'pdf-extract-odd-even': {
    ...single([
      select('parity','Pages to save',['Odd pages (1, 3, 5 …)','Even pages (2, 4, 6 …)','Both, as two files']),
      checkbox('reverseEven','Even pages last to first (for printing backs)'),
    ], async values => (await import('@/lib/pdf/page-jobs')).runOddEven(values)),
    action:'Extract pages',
  },
  'pdf-reverse': edits('reversed',[], pdf => sameDocument(pdf,pdf.getPageIndices().reverse())),

  'pdf-duplicate': {action:'Duplicate pages', ...explained(edits('duplicated',[
    pagesField('Pages to duplicate (example: 2, 4-6)'),numberField('copies','Extra copies of each page',1),
    select('place','Put the copies',['Right after each page','At the end, set by set']),
  ], async (pdf,values) => {
    const {parsePageList,wholeNumber,PdfFileError} = await import('@/lib/pdf/open-pdf')
    if (!values.pages?.trim()) throw new PdfFileError(`Type the pages to copy, for example 2 or 1-${pdf.getPageCount()} for all of them.`)
    const selected = parsePageList(values.pages,pdf.getPageCount())
    const copies = wholeNumber(values.copies,'Extra copies',1,50)
    const all = pdf.getPageIndices()
    return sameDocument(pdf,values.place === 'At the end, set by set'
      ? [...all,...Array.from({length:copies},() => selected).flat()]
      : all.flatMap(index => Array(selected.includes(index) ? copies+1 : 1).fill(index)))
  }))},

  'pdf-sign': {Component:lazy(() => import('@/components/tools/pdf/PdfSign'))},

  'pdf-annotate': {Component:lazy(() => import('@/components/tools/pdf/PdfAnnotate'))},

  'pdf-redact': {
    ...single([
      pagesField(),area('search','Text to remove (one phrase per line)'),...coordinates,
      numberField('dpi','Flattened resolution (DPI)',144),passwordField('password','Open password (optional)'),
    ], makeRedacted),
    Component:lazy(() => import('@/components/tools/pdf/PdfRedact')),
  },

  'pdf-to-text': browserTool([pagesField(), passwordField('password','Open password (optional)')], async (document,values) => {
    const indices = range(values.pages,document.numPages)
    const content = await extractText(document, indices)
    // Answers typed into a form are kept apart from the page text in a PDF.
    for (const [at, index] of indices.entries()) {
      const notes = await (await document.getPage(index + 1)).getAnnotations()
      const answers = notes.filter(note => note.subtype === 'Widget' && ['Tx','Ch'].includes(note.fieldType) && String(note.fieldValue ?? '').trim())
        .map(note => `${note.alternativeText || note.fieldName}: ${[note.fieldValue].flat().join(', ')}`)
      if (answers.length) content[at] += `\n\nForm answers\n${answers.join('\n')}`
    }
    const text = content.join('\n\n').replace(/ +\n/g,'\n')
    if (!text.trim()) throw new Error('There is no text on these pages, only pictures of it, as in a scan or a photo. Use the "PDF OCR to Text" tool to read the letters from the pictures.')
    return [result(`${stem(values.files[0].name)}.txt`,text,'text/plain;charset=utf-8',{text})]
  }),
  'pdf-to-markdown': {
    action:'Convert to Markdown',
    note:'Reads text that is in the PDF. A scan holds only pictures, so it has to go through OCR first.',
    ...single([pagesField(), select('between','Between pages',['Nothing','A line (---)','A comment with the page number']), passwordField('password','Open password (optional)')], async (values, {onProgress} = {}) => {
      const {pdfToMarkdown} = await import('@/lib/pdf/pdf-to-markup')
      return chosenPages(values, (document, pages, name, pdfjs) => pdfToMarkdown(document, pdfjs, pages, name, values.between, onProgress))
    }),
  },
  'pdf-to-csv': {
    action:'Convert to CSV',
    note:'Reads tables made of real text. A scan holds only pictures, so it has to go through OCR first.',
    ...single([pagesField(), select('numbers','Numbers',['Plain: 1234.50','As printed: 1,234.50']), ...tableFields, checkbox('bom','Mark the file as UTF-8 for Excel')],
      async (values, {onProgress} = {}) => viewPdf(values.files[0], 'the PDF', values.password, 'Open password', async (document, pdfjs) =>
        (await import('@/lib/pdf/table-export')).toCsvFiles(await readTables(document, values, pdfjs, onProgress), stem(values.files[0].name),
          {plain:/^Plain/.test(values.numbers), decimal:values.decimal, mark:values.bom}))),
  },
  'pdf-to-xlsx': {
    action:'Convert to Excel',
    note:'Reads tables made of real text. A scan holds only pictures, so it has to go through OCR first.',
    ...single([pagesField(), select('numbers','Numbers',['Save as numbers','Keep as text']), ...tableFields],
      async (values, {onProgress} = {}) => viewPdf(values.files[0], 'the PDF', values.password, 'Open password', async (document, pdfjs) =>
        (await import('@/lib/pdf/table-export')).toWorkbook(await readTables(document, values, pdfjs, onProgress), stem(values.files[0].name),
          {numbers:values.numbers !== 'Keep as text', decimal:values.decimal}))),
  },
  'pdf-to-pptx': {
    action:'Convert to PowerPoint',
    note:'Each slide holds a picture of one page. The words on it cannot be edited in PowerPoint.',
    ...single([
      pagesField(), select('shape','Slide size',['Same as the page','Widescreen 16:9','Standard 4:3']),
      checkbox('notes','Put the text of the page into the speaker notes',true), passwordField('password','Open password (optional)'),
    ], async (values, runtime) => {
      const {pdfToSlides} = await import('@/lib/pdf/page-pictures')
      return chosenPages(values, (document, pages, name, pdfjs) => pdfToSlides(document, pdfjs, pages, name, values, runtime))
    }),
  },
  'pdf-ocr-to-text': {
    action:'Read the text',
    note:'Reads English only. The first run loads about 7 MB of recognition files from this site, and each page takes a few seconds.',
    ...single([pagesField(), passwordField('password','Open password (optional)')], async (values, {signal, onProgress} = {}) => {
      const {withOcr} = await import('./ocr.js')
      const {drawPage, highestDpi} = await import('@/lib/pdf/page-pictures')
      return chosenPages(values, (document, indices, name) => withOcr(signal, async worker => {
        const pages = []
        for (const [at, index] of indices.entries()) {
          signal?.throwIfAborted()
          onProgress?.(at / indices.length * 100, `Reading page ${at + 1} of ${indices.length}`)
          // 240 DPI reads 6 pt print that 180 DPI gets wrong. Posters get less, to fit a canvas.
          const {width, height} = (await document.getPage(index + 1)).getViewport({scale:1})
          const canvas = await drawPage(document, index + 1, Math.min(240, highestDpi(width, height)))
          try {
            const {data} = await worker.recognize(canvas)
            pages.push({page:index + 1, text:data.text.trim(), confidence:data.confidence})
          } finally {
            canvas.width = 0
          }
        }
        if (!pages.some(page => page.text)) throw new Error('No words were recognised on the chosen pages. They may be blank, too faint, or in a language other than English.')
        const text = pages.length === 1 ? pages[0].text : pages.map(page => `Page ${page.page}\n${page.text}`).join('\n\n')
        const doubtful = pages.filter(page => page.text && page.confidence < 75).map(page => page.page)
        const empty = pages.filter(page => !page.text).map(page => page.page)
        const {compactRanges} = await import('@/lib/pdf/page-size')
        const notes = [
          doubtful.length && `Check page ${compactRanges(doubtful)}: many letters there were hard to read.`,
          empty.length && `No words were found on page ${compactRanges(empty)}.`,
        ].filter(Boolean)
        return [...(notes.length ? [{name:'Please check', text:notes.join('\n')}] : []), result(`${name}-ocr.txt`, text + '\n', 'text/plain;charset=utf-8', {text})]
      }, onProgress))
    }),
  },
  'pdf-ocr-searchable': {
    action:'Add text layer',
    note:'Reads English only. The first run loads about 7 MB of recognition files from this site, and each page takes a few seconds.',
    ...explained(single([pagesField(), checkbox('skipText','Skip pages with selectable text',true)], async (values, {signal, onProgress} = {}) => {
    const pdf = await readPdf(values.files)
    const font = await pdf.embedFont(StandardFonts.Helvetica)
    const {withOcr} = await import('./ocr.js')
    return withBrowserPdf(values.files, document => withOcr(signal, async worker => {
      const indices = range(values.pages, document.numPages)
      let total = 0, processed = 0, skipped = 0
      for (const index of indices) {
        signal?.throwIfAborted()
        if (values.skipText && (await extractText(document, [index]))[0]) { skipped++; continue }
        // 240 DPI reads 6 pt print that 180 DPI gets wrong. Posters get less, to fit a canvas.
        const {width, height} = pdf.getPage(index).getSize()
        const dpi = Math.min(240, 72 * Math.sqrt(6e7 / (width * height)), 72 * 16000 / Math.max(width, height))
        const {canvas, viewport} = await pageCanvas(document, index + 1, dpi)
        try {
          const {data} = await worker.recognize(canvas, {}, {blocks:true, text:true})
          const added = addOcrLayer(pdf.getPage(index), viewport, font, data.blocks)
          total += added
          if (added) processed++
        } finally {
          canvas.width = canvas.height = 0
        }
      }
      if (skipped === indices.length) throw new Error('Every chosen page already has selectable text, so nothing was added. To read those pages as pictures anyway, switch off "Skip pages with selectable text".')
      if (!total) throw new Error('No words were recognised on the chosen pages. They may be blank, too faint, or in a language other than English.')
      const text = total + ' words added across ' + processed + (processed === 1 ? ' page.' : ' pages.')
        + (skipped ? ' ' + skipped + (skipped === 1 ? ' page' : ' pages') + ' skipped because text was already there.' : '')
      return [result(stem(values.files[0].name) + '-searchable.pdf', await pdf.save(), pdfType, {text})]
    }, onProgress))
  })),
  },
  'pdf-linearize': {
    action:'Make fast web view PDF',
    ...explained(single([], async values => {
      const file = requireFile(values.files)
      const {readLinearization} = await import('@/lib/pdf/pdf-access')
      const before = readLinearization(new Uint8Array(await file.arrayBuffer()))
      const [output] = await checkPdfResult(values, ['--linearize'], 'fast-web')
      const after = readLinearization(new Uint8Array(await output.blob.arrayBuffer()))
      if (!after.intact) throw new Error('The new file did not pass the fast web view check, so it is not offered for download.')
      return [{...output, text:[
        `Fast web view before: ${before.intact ? 'yes' : before.linearized ? 'broken by a later save' : 'no'}`,
        'Fast web view now: yes (linearization dictionary found, recorded length matches the file)',
        `Size: ${file.size.toLocaleString('en-US')} bytes before, ${output.blob.size.toLocaleString('en-US')} bytes now`,
      ].join('\n')}]
    })),
  },
  'pdf-add-blank-page': {action:'Add blank pages', ...explained(edits('with-blank-pages', [
    select('where','Where',['At the end','At the start','After a page','Before a page','After every page']),
    numberField('position','Page number (for After or Before a page)',1),
    numberField('count','Blank pages at each place',1),
    select('paper','Size of the blank page',['Same as the page next to it', ...papers]),
  ], async (pdf, values) => {
    const [{wholeNumber},{displaySize,turnOf,visibleBox}] = await Promise.all([import('@/lib/pdf/open-pdf'),import('@/lib/pdf/page-stamps')])
    const total = pdf.getPageCount()
    const count = wholeNumber(values.count,'Blank pages',1,200)
    const named = /a page$/.test(values.where) ? wholeNumber(values.position,'Page number',1,total) : 0
    // Each number is how many pages of the original come before the blank ones.
    const places = values.where === 'At the start' ? [0] : values.where === 'After every page' ? Array.from({length:total},(_,index) => index + 1)
      : [values.where === 'After a page' ? named : values.where === 'Before a page' ? named - 1 : total]
    for (const place of places.reverse()) {
      const neighbor = pdf.getPage(Math.max(0,values.where === 'Before a page' ? place : place - 1))
      const {width,height} = displaySize(visibleBox(neighbor),turnOf(neighbor))
      for (let offset = 0; offset < count; offset++) pdf.insertPage(place,pagePaper[values.paper] ?? [width,height])
    }
  }))},
  'pdf-page-labels': {action:'Set page labels', ...explained(single([
    numberField('front','Front pages numbered i, ii, iii first (0 = none)',0),
    select('style','Numbers of the other pages',['1, 2, 3','I, II, III','i, ii, iii','A, B, C','a, b, c','No number, only the prefix']),
    numberField('start','First number',1), textField('prefix','Text before the number (optional)'),
  ], async values => {
    const {wholeNumber,PdfFileError} = await import('@/lib/pdf/open-pdf')
    const pdf = await readPdf(values.files)
    const total = pdf.getPageCount()
    const front = wholeNumber(values.front || 0,'Front pages',0,Math.max(0,total - 1))
    const style = {'1, 2, 3':'D','I, II, III':'R','i, ii, iii':'r','A, B, C':'A','a, b, c':'a'}[values.style]
    if (!style && !values.prefix) throw new PdfFileError('Type the text that every page label should show.')
    const label = pdf.context.obj(style ? {S:style, St:wholeNumber(values.start,'First number',1,1000000)} : {})
    if (values.prefix) label.set(matchName('P'), PDFHexString.fromText(values.prefix))
    pdf.catalog.set(matchName('PageLabels'), pdf.context.obj({Nums:[...(front ? [0,{S:'r'}] : []),front,label]}))
    const [output] = await finish(pdf,requireFile(values.files),'page-labels')
    // Read them back from the new file, the way a PDF reader does.
    const labels = await withBrowserPdf([output.blob], document => document.getPageLabels())
    const shown = index => `Page ${index + 1} of the file: ${labels[index]}`
    const last = total > 12 ? [`…`,shown(total - 1)] : []
    return [{...output, text:[...labels.slice(0,12).map((_,index) => shown(index)),...last].join('\n')}]
  }))},
  'pdf-attach-files': {action:'Attach files', ...explained(single([
    {name:'attachments', label:'Files to embed', type:'file', multiple:true},
  ], async values => {
    const {PdfFileError} = await import('@/lib/pdf/open-pdf')
    const pdf = await readPdf(values.files)
    if (!values.attachments?.length) throw new PdfFileError('Choose at least one file to attach.')
    const existing = await withBrowserPdf(values.files, document => attachments(document, false))
    const names = new Set(existing.map(item => item.name))
    flattenAttachmentTree(pdf)
    for (const file of values.attachments) {
      const name = file.name.replace(/[/\\]/g, '_')
      if (!name || names.has(name)) throw new PdfFileError(`There is already an attachment called "${file.name}". Rename the file and try again.`)
      names.add(name)
      await pdf.attach(await file.arrayBuffer(), name, {mimeType:file.type || 'application/octet-stream'})
    }
    await pdf.flush()
    flattenAttachmentTree(pdf)
    const [output] = await finish(pdf,requireFile(values.files),'with-attachments')
    const stored = await withBrowserPdf([output.blob], document => attachments(document))
    return [{...output, text:[`Attachments in the new file: ${stored.length}`,...stored.map(item => `${item.name} (${bytesLabel(item.blob.size)})`)].join('\n')}]
  }))},
  'pdf-export-annotations': {action:'Export comments', ...browserTool([
    pagesField(), passwordField('password','Open password (optional)'),
    select('what','What to export',['Comments and highlights','Links','Everything']),
  ], async (document, values) => {
    const {describeNote, notesCsv, notesText} = await import('@/lib/pdf/annotations')
    const notes = []
    for (const index of range(values.pages, document.numPages)) {
      const page = await document.getPage(index + 1)
      for (const annotation of await page.getAnnotations()) {
        const isLink = annotation.subtype === 'Link'
        if ((values.what === 'Links' && !isLink) || (values.what === 'Comments and highlights' && isLink)) continue
        let target = null
        if (isLink && annotation.dest) {
          const destination = typeof annotation.dest === 'string' ? await document.getDestination(annotation.dest).catch(() => null) : annotation.dest
          const first = destination?.[0]
          target = Number.isInteger(first) ? first + 1 : first ? await document.getPageIndex(first).then(at => at + 1, () => null) : null
        }
        const note = describeNote(annotation, index + 1, target)
        if (note) notes.push(note)
      }
    }
    if (!notes.length) return values.what === 'Links' ? 'There are no links on these pages.'
      : 'There are no comments or highlights on these pages. Marks that were drawn into the page itself, for example by printing to a new PDF, cannot be told apart from the rest of it.'
    const name = `${stem(values.files[0].name)}-${values.what === 'Links' ? 'links' : 'comments'}`
    const text = notesText(notes)
    return [
      result(`${name}.txt`, text, 'text/plain;charset=utf-8', {text}),
      result(`${name}.csv`, notesCsv(notes), 'text/csv'),
      result(`${name}.json`, JSON.stringify(notes, null, 2), 'application/json'),
    ]
  })},

  'pdf-header-footer': {
    ...single([
      textField('header','Header text','{file}'),select('headerAlign','Header position',['left','center','right']),
      textField('footer','Footer text','Page {n} of {total}'),select('footerAlign','Footer position',['left','center','right'],'center'),
      textField('date','Text for {date}',new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})),
      pagesField(),numberField('size','Font size (pt)',10),numberField('margin','Distance from the page edge (pt)',24),colorField('color','Color','#29364a'),
    ], async values => (await import('@/lib/pdf/page-marks')).runHeaderFooter(values)),
    action:'Add header and footer',
    note:'You can write {file} for the file name, {date} for the date below, {n} for the page and {total} for the number of pages.',
  },

  'pdf-add-date': {
    ...edits('dated',[
      textField('date','Date (YYYY-MM-DD)',today()),select('dateStyle','Write it as',Object.keys(dateStyles)),
      textField('prefix','Text before the date (optional)'),...stampFields,
    ], async (pdf,values) => {
      const date = Date.parse(values.date)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date || '') || !Number.isFinite(date) || new Date(date).toISOString().slice(0,10) !== values.date) {
        throw new Error('Enter a real date as year-month-day, for example 2026-12-30.')
      }
      const text = (values.prefix ? `${values.prefix.trim()} ` : '') + (dateStyles[values.dateStyle] ?? dateStyles['2026-12-30'])(values.date.split('-'))
      await drawStamps(pdf,values,()=>text)
    }),
    action:'Add date',
  },

  'pdf-bates': {
    ...tool([
      pdfFile('files','PDF files, in numbering order',true),
      textField('prefix','Prefix','ACME-'),textField('suffix','Suffix (optional)'),numberField('start','Start at',1),
      numberField('digits','Minimum digits',6),select('position','Position',positions,'Bottom right'),numberField('size','Font size (pt)',10),
      colorField('color','Color','#000000'),pagesField('Pages (one file only, blank means all)'),
    ], async values => (await import('@/lib/pdf/page-marks')).runBates(values)),
    action:'Add Bates numbers',
    note:'Choose several PDFs and the numbers run on from one file to the next, in the order the files are listed.',
  },

  'pdf-flatten': {
    ...single([checkbox('comments','Also flatten highlights, drawings and text comments',true)],
      async values => (await import('@/lib/pdf/page-jobs')).runFlatten(values)),
    action:'Flatten PDF',
  },

  'pdf-images': {
    ...single([pagesField(),passwordField('password','Open password (optional)')], extractEmbeddedImages),
    action:'Extract images',
  },

  'pdf-screenshot': {Component:lazy(() => import('@/components/tools/pdf/PdfScreenshot')), ...browserTool([
    numberField('page','Page number',1), ...coordinates, numberField('dpi','Resolution (DPI)',192), passwordField('password','Open password (optional)'),
  ], async (document,values) => {
    const index = Math.trunc(minMax(values.page,1,document.numPages,'Page number'))
    const {canvas,viewport} = await pageCanvas(document,index,values.dpi)
    const {x,y,width,height} = region(values,canvas,viewport.scale)
    const output = makeCanvas(width,height)
    output.getContext('2d').drawImage(canvas,x,y,width,height,0,0,width,height)
    return [{name:`${stem(values.files[0].name)}-capture.png`,blob:await canvasBlob(output)}]
  })},

  'pdf-compare': {
    ...tool([
      pdfFile('files','Original PDF'),pdfFile('other','Changed PDF'),
      select('mode','Page pictures',['Side by side','Difference','Overlay','Before and after']),pagesField(),
      checkbox('onlyChanged','Only show pages that look different',true),numberField('dpi','Picture resolution (DPI)',96),
      passwordField('password','Password of the original (optional)'),passwordField('otherPassword','Password of the changed PDF (optional)'),
    ], comparePdfs),
    action:'Compare PDFs',
  },

  'pdf-structure': {Component:lazy(() => import('@/components/tools/pdf/PdfInspector'))},

  'pdf-page-counter': {action:'Count pages', ...tool([pdfFile('files','PDF files',true), passwordField('password','Open password (optional)')], async ({files,password}, {signal,onProgress} = {}) => {
    requireFile(files)
    const {compactRanges, summariseSizes} = await import('@/lib/pdf/page-size')
    const {csvCell} = await import('@/lib/pdf/annotations')
    const counted = []
    for (const [at,file] of files.entries()) {
      if (signal?.aborted) return
      onProgress?.(at / files.length * 100, `Counting ${file.name}`)
      try {
        counted.push({file, ...await viewPdf(file,'a PDF file',password,'Open password', async document => {
          const sizes = []
          for (let page = 1; page <= document.numPages; page++) {
            const sheet = await document.getPage(page)
            const {width,height} = sheet.getViewport({scale:1})
            sizes.push({page,width,height})
          }
          return {pages:sizes.length, landscape:sizes.filter(size => size.width > size.height + 1).map(size => size.page), sizes:summariseSizes(sizes)}
        })})
      } catch (error) {
        if (files.length === 1) throw error
        counted.push({file, problem:error.message})
      }
    }
    const word = count => `${count.toLocaleString('en-US')} ${count === 1 ? 'page' : 'pages'}`
    if (files.length === 1) {
      const [{pages,sizes,landscape}] = counted
      return [word(pages), ...(pages > 1 ? [`${Math.ceil(pages / 2).toLocaleString('en-US')} ${pages < 3 ? 'sheet of paper' : 'sheets of paper'} when printed on both sides`] : []), '', ...sizes,
        ...(landscape.length && landscape.length < pages ? ['',`Landscape: ${landscape.length === 1 ? 'page' : 'pages'} ${compactRanges(landscape)}`] : [])].join('\n')
    }
    const good = counted.filter(item => !item.problem)
    const total = good.reduce((sum,item) => sum + item.pages, 0)
    const failed = counted.length - good.length
    const text = [`${word(total)} in ${good.length} ${good.length === 1 ? 'file' : 'files'}`,
      ...(failed ? [`${failed} ${failed === 1 ? 'file' : 'files'} could not be counted, see below.`] : []), '',
      ...counted.map(({file,pages,problem}) => problem ? `${file.webkitRelativePath || file.name}: not counted. ${problem}` : `${file.webkitRelativePath || file.name}: ${word(pages)}`)].join('\n')
    const rows = [['File','Pages','Page sizes'],...counted.map(({file,pages,sizes,problem}) => [file.webkitRelativePath || file.name, problem ? '' : pages, problem || sizes.join('; ')]),['Total',total,'']]
    return [result('page-counts.csv','\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n','text/csv',{text})]
  })},

  'pdf-page-dimensions': {action:'Show page sizes', ...explained(single([pagesField()], async values => {
    const pdf = await readPdf(values.files)
    const {describeSize, summariseSizes, visibleBox} = await import('@/lib/pdf/page-size')
    const sizes = []
    const details = selectPages(values,pdf).map(index => {
      const page = pdf.getPage(index)
      // Readers show the crop box, and UserUnit scales both boxes on very large drawings.
      const {width,height} = visibleBox(page.getMediaBox(),page.getCropBox())
      const unit = Number(page.node.get(matchName('UserUnit'))?.toString()) || 1
      const rotate = (page.getRotation().angle % 360 + 360) % 360
      const visual = ([90,270].includes(rotate) ? [height,width] : [width,height]).map(side => Math.abs(side) * unit)
      sizes.push({page:index+1, width:visual[0], height:visual[1]})
      const boxes = ['Media','Crop','Bleed','Trim','Art'].map(name => {
        const box = page[`get${name}Box`]()
        return `  ${name}Box [${[box.x,box.y,box.x+box.width,box.y+box.height].map(n=>n.toFixed(2)).join(', ')}]`
      })
      return [`Page ${index+1} · ${describeSize({width:visual[0],height:visual[1]})} · Rotation ${rotate}°`,...boxes].join('\n')
    })
    return [...summariseSizes(sizes),'',details.join('\n\n')].join('\n')
  }))},

  'pdf-fonts': {action:'List fonts', ...single([passwordField('password','Open password (optional)')], async ({files,password}, {signal,onProgress} = {}) => {
    const {openForInspection} = await import('@/lib/pdf/inspect-open')
    const {analysePdf} = await import('@/lib/pdf/inspect')
    const {fontLines, fontVerdict} = await import('@/lib/pdf/inspect-text')
    const {pdf, bytes} = await openForInspection(files?.[0], password)
    const {fonts, pages} = await analysePdf(pdf, bytes, {signal, onProgress})
    return [fontVerdict(fonts), ...fontLines(fonts, pages)].join('\n\n')
  })},

  'pdf-attachments': {action:'Find attachments', ...browserTool([passwordField('password','Open password (optional)')], async document => {
    const output = await attachments(document)
    // A file can also be pinned to a spot on a page, which the document's own list does not mention.
    for (let page = 1; page <= document.numPages; page++) {
      for (const {subtype, file, fileId} of await (await document.getPage(page)).getAnnotations()) {
        if (subtype !== 'FileAttachment' || !file) continue
        const content = (fileId ? await document.getAttachmentContent(fileId) : null) || file.content
        const name = String(file.filename || file.rawFilename || '').split(/[\\/]/).at(-1) || `page-${page}-attachment`
        if (content) output.push(result(name, content, 'application/octet-stream'))
      }
    }
    return output.length ? output : 'This PDF has no attached files.'
  })},

  'pdf-color-space': {action:'Check colors', ...single([passwordField('password','Open password (optional)')], async ({files,password}, {signal,onProgress} = {}) => {
    const {openForInspection} = await import('@/lib/pdf/inspect-open')
    const {analysePdf} = await import('@/lib/pdf/inspect')
    const {colorLines, colorVerdict, imageLine} = await import('@/lib/pdf/inspect-text')
    const {pdf, bytes} = await openForInspection(files?.[0], password)
    const {colors, images, pages} = await analysePdf(pdf, bytes, {signal, onProgress})
    return [colorVerdict(colors), ...colorLines(colors, pages),
      ...(images.length ? [`Pictures, largest first\n${images.map(image => `  ${imageLine(image, pages)}`).join('\n')}`] : [])].join('\n\n')
  })},

  'text-to-pdf': {
    action:'Make PDF',
    note:'Latin, Greek and Cyrillic letters and the rupee sign stay text that can be selected. Other scripts, such as Hindi, Arabic or Chinese, are drawn as pictures.',
    ...tool([
      {name:'files',label:'Text file (optional)',type:'file',accept:'.txt,.text,.md,.log,text/plain',required:false}, area('text','Or type or paste text'),
      select('font','Font',['Sans','Serif','Monospace']), ...documentFields, select('orientation','Orientation',['Portrait','Landscape']), numberField('margin','Margin (mm)',20),
    ], async (values, {onProgress} = {}) => {
      const [{textToPdf, decodeText}, {loadFonts}, {canvasPainter}] = await Promise.all([import('@/lib/pdf/text-to-pdf'), import('@/lib/epub/browser'), import('@/lib/spreadsheet/text-painter')])
      const file = values.files?.[0]
      const name = file ? stem(file.name) : 'text'
      const page = [...(pagePaper[values.paper] || pagePaper.A4)]
      if (values.orientation === 'Landscape') page.reverse()
      const {bytes, pages, scripts} = await textToPdf(file ? decodeText(new Uint8Array(await file.arrayBuffer())) : values.text ?? '', {
        page, font:values.font, title:file ? name : '', size:minMax(values.size,6,96,'Font size'), margin:minMax(values.margin,0,100,'Margin') * 72 / 25.4,
      }, await loadFonts(), canvasPainter(), share => onProgress?.(share * 100))
      return [{name:'Result', text:`${pages} ${pages === 1 ? 'page' : 'pages'}.${scripts.length ? ` These scripts were drawn as pictures and cannot be selected or searched: ${scripts.join('; ')}.` : ' All text can be selected and searched.'}`},
        result(`${name}.pdf`, bytes)]
    }),
  },

  'pptx-to-pdf': {
    action:'Convert to PDF',
    note:'The slides are drawn again here, so lines can break in other places than in PowerPoint. Charts, WMF and EMF drawings, shadows and animations are not converted.',
    ...tool([
      {name:'files',label:'PowerPoint file (.pptx)',type:'file',accept:'.pptx,.ppsx,.potx,.pptm'}, pagesField('Slides (blank means all)'), checkbox('hidden','Include hidden slides',false),
    ], async (values, runtime) => {
      const {convertPresentation} = await import('@/lib/pptx/browser')
      const {bytes, text} = await convertPresentation(values, runtime)
      return [{name:'Result', text}, result(`${stem(values.files[0].name)}.pdf`, bytes)]
    }),
  },

  'pdf-word-counter': {action:'Count words', ...browserTool([
    pagesField(), passwordField('password','Open password (optional)'),
    select('hyphens','Words joined by a hyphen',['Count as one word','Count each part']),
    checkbox('body','Leave out headers and footers that repeat',false),
  ], async (document,values) => {
    const {countWords, pageText, readingTime, withoutRunningLines} = await import('@/lib/pdf/word-count')
    const {compactRanges} = await import('@/lib/pdf/page-size')
    const indices = range(values.pages,document.numPages)
    let texts = []
    for (const index of indices) texts.push(pageText((await (await document.getPage(index + 1)).getTextContent()).items))
    if (values.body) texts = withoutRunningLines(texts)
    const counts = texts.map(text => countWords(text, values.hyphens === 'Count each part'))
    const sum = key => counts.reduce((total,count) => total + count[key], 0)
    const show = number => number.toLocaleString('en-US')
    if (!sum('letters')) throw new Error('There is no text on these pages. They are empty, or they hold only pictures of text, as in a scan. For a scan, run the file through "PDF OCR to Text" and count the words of the result.')
    const without = indices.filter((_,at) => !counts[at].letters).map(index => index + 1)
    return [
      `Words: ${show(sum('words'))}`,`Characters with spaces: ${show(sum('characters'))}`,`Characters without spaces: ${show(sum('letters'))}`,
      `Reading time: ${readingTime(sum('words'))} at 200 words a minute`,
      ...(without.length ? [`No text on ${without.length === 1 ? 'page' : 'pages'} ${compactRanges(without)}: empty, or only a picture.`] : []),'',
      ...counts.map(({words,characters},at)=>`Page ${indices[at]+1}: ${show(words)} words · ${show(characters)} characters`),
    ].join('\n')
  })},

  'pdf-to-html': {
    action:'Convert to HTML',
    note:'Reads text that is in the PDF. A scan holds only pictures, so it has to go through OCR first.',
    ...single([pagesField(), passwordField('password','Open password (optional)')], async (values, {onProgress} = {}) => {
      const {pdfToHtml} = await import('@/lib/pdf/pdf-to-markup')
      return chosenPages(values, (document, pages, name, pdfjs) => pdfToHtml(document, pdfjs, pages, name, onProgress))
    }),
  },

  'pdf-n-up': {action:'Create N-up PDF', ...explained(edits('n-up',[
    select('count','Pages per sheet',['2','4','6','9','16']),select('paper','Paper size',papers),
    select('orientation','Paper orientation',['Portrait','Landscape'],'Landscape'),numberField('margin','Margin (pt)',20),numberField('gap','Gap (pt)',12),
  ], async (pdf,values) => {
    const perPage = Number(values.count) || 2
    const [{nUpGrid},{pageArt,placePage}] = await Promise.all([import('@/lib/pdf/sheet-layout'),import('@/lib/pdf/place-pages')])
    const {columns, rows} = nUpGrid(perPage, values.orientation)
    let size = pagePaper[values.paper] || pagePaper.A4
    if (values.orientation === 'Landscape') size = [size[1],size[0]]
    const margin = validInset(values.margin,'Margin'), gap = validInset(values.gap,'Gap')
    const width = (size[0] - margin * 2 - gap * (columns - 1)) / columns
    const height = (size[1] - margin * 2 - gap * (rows - 1)) / rows
    if (width <= 0 || height <= 0) throw new Error('Reduce the margin or gap to fit the chosen paper size.')
    const output = await PDFDocument.create()
    const indices = pdf.getPageIndices()
    const art = await pageArt(pdf,output,indices)
    let sheet
    for (const index of indices) {
      const slot = index % perPage
      if (slot === 0) sheet = output.addPage(size)
      placePage(sheet,art.get(index),{
        x:margin + slot % columns * (width + gap), y:size[1] - margin - (Math.floor(slot / columns) + 1) * height - Math.floor(slot / columns) * gap, width, height,
      })
    }
    return output
  }))},

  'pdf-booklet': {
    ...single([
      select('paper','Paper in the printer',papers,'A4'),select('direction','Reading direction',['Left to right','Right to left (Arabic, Hebrew, Urdu)']),
      numberField('margin','Margin (pt)',12),numberField('gap','Center gap (pt)',8),
    ], async values => (await import('@/lib/pdf/page-jobs')).runBooklet(values, pagePaper)),
    action:'Make booklet',
  },

  'pdf-crop': {
    ...edits('cropped',[
      pagesField(),...marginFields,checkbox('auto','Detect white margins automatically'),numberField('padding','Automatic margin padding (pt)',8),
    ], async (pdf,values) => {
      const {cropPage} = await import('@/lib/pdf/place-on-page')
      const indices = selectPages(values,pdf)
      if (!values.auto) {
        const margins = Object.fromEntries(['left','right','top','bottom'].map(key=>[key,validInset(values[key],key)]))
        for (const index of indices) cropPage(pdf.getPage(index),margins,`page ${index+1}`)
        return
      }
      const padding = validInset(values.padding,'Padding')
      await withBrowserPdf(values.files,async original => {
        for (const index of indices) {
          const {canvas,viewport} = await pageCanvas(original,index + 1,96)
          const foreground = findForeground(canvas)
          const [width,height] = [canvas.width,canvas.height]
          canvas.width = 0
          if (!foreground) continue
          const inset = px => Math.max(0,px / viewport.scale - padding)
          cropPage(pdf.getPage(index),{left:inset(foreground.left),top:inset(foreground.top),right:inset(width-foreground.right-1),bottom:inset(height-foreground.bottom-1)},`page ${index+1}`)
        }
      })
    }),
    Component:lazy(() => import('@/components/tools/pdf/PdfCrop')),
  },

  'pdf-resize': {action:'Resize pages', ...edits('resized',[
    pagesField(),select('paper','Paper size',papers),
    select('orientation','Orientation',['Auto','Portrait','Landscape']),numberField('margin','Margin (pt)',0),
  ], async (pdf,values) => {
    const [{pageArt,placePage},{flattenPdf},{takeLinks,placeLinks}] = await Promise.all([import('@/lib/pdf/place-pages'),import('@/lib/pdf/flatten'),import('@/lib/pdf/carry-links')])
    const selected = selectPages(values,pdf)
    const margin = validInset(values.margin,'Margin')
    // Form answers and comments sit above the page and would vanish, so draw them in first.
    flattenPdf(pdf)
    const output = await sameDocument(pdf,pdf.getPageIndices())
    const art = await pageArt(pdf,output,selected)
    for (const index of selected) {
      const {width,height} = art.get(index)
      const landscape = values.orientation === 'Landscape' || values.orientation === 'Auto' && width > height
      const [w,h] = pagePaper[values.paper] || pagePaper.A4
      if (margin * 2 >= w || margin * 2 >= h) throw new Error('The margin leaves no room for the page.')
      const [sheetWidth,sheetHeight] = landscape ? [h,w] : [w,h]
      // The page object stays, so bookmarks still lead to it; only what it shows is new.
      const sheet = output.getPage(index)
      const links = takeLinks(sheet)
      for (const key of ['Contents','Resources','Annots','CropBox','BleedBox','TrimBox','ArtBox','Rotate']) sheet.node.delete(matchName(key))
      sheet.setMediaBox(0,0,sheetWidth,sheetHeight)
      const scale = placePage(sheet,art.get(index),{x:margin,y:margin,width:sheetWidth - margin * 2,height:sheetHeight - margin * 2})
      placeLinks(sheet,links,{x:(sheetWidth - width * scale) / 2,y:(sheetHeight - height * scale) / 2},scale)
    }
    return output
  })},

  'pdf-margins': {action:'Add margins', ...explained(edits('margins',[
    pagesField(),select('unit','Unit',['Millimetres','Inches','Points']),
    ...['Left','Right','Top','Bottom'].map(side => numberField(side.toLowerCase(),side,0)),
    checkbox('mirror','Swap left and right on even pages (double-sided binding)'),
  ], async (pdf,values) => {
    const [{addMargins},{numberBetween,parsePageList}] = await Promise.all([import('@/lib/pdf/page-margins'),import('@/lib/pdf/open-pdf')])
    const [points,most] = {Millimetres:[72 / 25.4,1000],Inches:[72,40],Points:[1,2880]}[values.unit] ?? [1,2880]
    const side = name => numberBetween(values[name.toLowerCase()] || 0,name,0,most) * points
    addMargins(pdf,parsePageList(values.pages,pdf.getPageCount()),{left:side('Left'),right:side('Right'),top:side('Top'),bottom:side('Bottom')},values.mirror)
  }))},

  'pdf-interleave': {action:'Merge front and back pages', ...explained(tool([
    pdfFile('files','Front scans PDF, or one PDF with fronts then backs'),
    pdfFile('other','Back scans PDF (only when the backs are in a second file)'),
    select('source','Where are the back pages?',['In a second PDF','In the same PDF, after the fronts']),
    checkbox('reverse','Back pages are in reverse order (stack was flipped over)',true),
  ], async values => {
    const {duplexOrder, splitCombinedScan} = await import('@/lib/pdf/sheet-layout')
    const combined = values.source === 'In the same PDF, after the fronts'
    const file = requireFile(values.files, combined ? 'PDF' : 'front scans PDF')
    if (!combined && !values.other?.length) throw new Error('Choose the back scans PDF too, or set "Where are the back pages?" to the same PDF.')
    const front = await readPdf(values.files)
    const back = combined ? front : await readPdf(values.other)
    if (combined && front.getPageCount() < 2) throw new Error('Choose a PDF with at least two scanned pages.')
    const counts = combined ? splitCombinedScan(front.getPageCount()) : {fronts:front.getPageCount(), backs:back.getPageCount()}
    const order = duplexOrder(counts.fronts,counts.backs,values.reverse)
    const output = await PDFDocument.create()
    const fronts = await output.copyPages(front,front.getPageIndices().slice(0,counts.fronts))
    const backs = await output.copyPages(back,back.getPageIndices().slice(combined ? counts.fronts : 0))
    for (const {side,index} of order) output.addPage((side === 'front' ? fronts : backs)[index])
    const lines = order.map(({side,index},position) => `Page ${position+1}: ${side} of sheet ${order[position].sheet} (${
      combined ? `page ${index+1+(side === 'back' ? counts.fronts : 0)} of your file` : `page ${index+1} of the ${side === 'front' ? 'fronts' : 'backs'} file`})`)
    if (counts.fronts !== counts.backs) lines.unshift(`Check the order: ${counts.fronts} front ${counts.fronts === 1 ? 'page' : 'pages'} and ${counts.backs} back ${counts.backs === 1 ? 'page' : 'pages'}. A missing page shifts every sheet after it.`,'')
    await dropHiddenPages(output)
    return [result(`${stem(file.name)}-front-back.pdf`,await output.save(),pdfType,{text:lines.join('\n')})]
  }))},
  'pdf-form-filler': {Component:lazy(() => import('@/components/tools/pdf/PdfFormFiller')), ...single([
    select('mode','Operation',['Inspect fields','Fill fields']),area('fieldValues','Field values as a JSON object (for Fill fields)','{}'),
    checkbox('flatten','Flatten filled form fields'),
  ], async values => {
    const pdf = await readPdf(values.files)
    const file = requireFile(values.files)
    const form = getAcroForm(pdf)
    if (!form.getFields().length) throw new Error('This PDF contains no supported AcroForm fields.')
    if (values.mode === 'Inspect fields') {
      const text = JSON.stringify(listFields(form),null,2)
      return [result(stem(file.name) + '-form-fields.json',text,'application/json',{text})]
    }
    setFieldValues(form,JSON.parse(values.fieldValues))
    if (values.flatten) (await import('@/lib/pdf/flatten')).flattenPdf(pdf,{comments:false})
    return finish(pdf,file,values.flatten ? 'filled-flattened' : 'filled')
  })},
  'pdf-form-creator': {Component:lazy(() => import('@/components/tools/pdf/PdfFormCreator')), ...edits('form-fields',[
    area('fields','JSON array with name, type, page, x, y, width and height',
      '[{"name":"Sample name","type":"text","page":1,"x":90,"y":100,"width":200,"height":24}]'),
  ], (pdf,values) => createFields(pdf,JSON.parse(values.fields)))},
  'pdf-bookmarks-export': {action:'Export bookmarks', ...browserTool([passwordField('password','Open password (optional)')], async (document, values) => {
    const {outlineCsv, outlineText} = await import('@/lib/pdf/outline')
    const bookmarks = await readBookmarks(document)
    if (!bookmarks.length) return 'This PDF has no bookmarks. A table of contents printed on a page is ordinary text, not a bookmark list.'
    const name = `${stem(values.files[0].name)}-bookmarks`
    const text = outlineText(bookmarks)
    return [
      result(`${name}.txt`, text, 'text/plain;charset=utf-8', {text}),
      result(`${name}.csv`, outlineCsv(bookmarks), 'text/csv'),
      result(`${name}.json`, JSON.stringify(bookmarks,null,2), 'application/json'),
    ]
  })},
  'pdf-bookmarks-editor': {Component:lazy(() => import('@/components/tools/pdf/PdfBookmarks')), ...edits('bookmarks',[
    area('bookmarks','Bookmark titles, pages or URLs, and optional children as JSON',
      '[{"title":"Start","page":1}]'),
  ], (pdf,values) => {
    writeBookmarks(pdf, JSON.parse(values.bookmarks))
    if (values.panel && pdf.catalog.has(matchName('Outlines'))) pdf.catalog.set(matchName('PageMode'), matchName('UseOutlines'))
  })},
  'pdf-remove-annotations': {action:'Remove annotations', ...explained(single([
    pagesField(),select('types','Remove',['Comments and marks','Links','Comments, marks and links']),
  ], async values => {
    const {PdfFileError} = await import('@/lib/pdf/open-pdf')
    const pdf = await readPdf(values.files)
    const names = {Text:'note',Popup:'',FreeText:'text box',Highlight:'highlight',Underline:'underline',Squiggly:'wavy underline',StrikeOut:'strike-out',
      Ink:'drawing',Line:'line',Square:'box',Circle:'circle',Polygon:'polygon',PolyLine:'connected line',Stamp:'stamp',Caret:'insertion mark',
      FileAttachment:'attached file',Sound:'sound',Redact:'redaction mark',Link:'link'}
    const removes = kind => kind === 'Link' ? values.types !== 'Comments and marks' : kind in names && values.types !== 'Links'
    const [removed,kept] = [{},{}]
    for (const index of selectPages(values,pdf)) {
      const annotations = pdf.getPage(index).node.Annots()
      if (!annotations) continue
      for (let position = annotations.size()-1; position >= 0; position--) {
        const annotation = annotations.lookup(position)
        const kind = annotation instanceof PDFDict ? annotation.lookup(matchName('Subtype'))?.decodeText?.() ?? '' : ''
        const count = removes(kind) ? removed : kept
        const name = names[kind] ?? (kind === 'Widget' ? 'form field' : 'other object')
        if (removes(kind)) annotations.remove(position)
        if (name) count[name] = (count[name] ?? 0) + 1
      }
    }
    const list = counts => Object.entries(counts).map(([name,count]) => `${count} × ${name}`).join(', ')
    if (!Object.keys(removed).length) throw new PdfFileError(`Nothing of this kind was found on these pages.${Object.keys(kept).length ? ` They hold: ${list(kept)}.` : ' Marks that were flattened or drawn into the page cannot be removed here.'}`)
    const [output] = await finish(pdf,requireFile(values.files),'annotations-removed')
    return [{...output, text:[`Removed: ${list(removed)}`,...(Object.keys(kept).length ? [`Kept: ${list(kept)}`] : [])].join('\n')}]
  }))},
  'pdf-split-by-bookmark': {action:'Split by bookmark', ...explained(single([
    select('level','Start a new file at',['Top-level bookmarks','Second-level bookmarks too']),
  ], async ({files,level}) => {
    const {PdfFileError} = await import('@/lib/pdf/open-pdf')
    const source = await readPdf(files)
    const top = await withBrowserPdf(files, document => readBookmarks(document))
    const outline = level === 'Second-level bookmarks too' ? top.flatMap(entry => [entry,...(entry.children ?? [])]) : top
    const boundaries = new Map(), skipped = []
    for (const {title,page} of outline) {
      if (page === null || boundaries.has(page - 1)) skipped.push(title)
      else boundaries.set(page - 1,title)
    }
    if (!boundaries.size) throw new PdfFileError(top.length ? 'The bookmarks of this PDF do not lead to pages, so there is nowhere to split.'
      : 'This PDF has no bookmarks. Add them with the PDF bookmark editor, or split by page numbers with the PDF Splitter.')
    if (!boundaries.has(0)) boundaries.set(0,'introduction')
    const starts = [...boundaries.keys()].sort((a,b) => a-b)
    const contents = {}, lines = []
    for (const [index,start] of starts.entries()) {
      const end = starts[index + 1] ?? source.getPageCount()
      const chapter = boundaries.get(start).replace(/[\x00-\x1f<>:"/\\|?*]+/g,'-').trim().replace(/^\.+|\.+$/g,'').slice(0,80) || 'section'
      const output = await outputPages(source, Array.from({length:end-start},(_,i)=>start+i))
      const name = String(index + 1).padStart(3,'0') + '-' + chapter + '.pdf'
      contents[name] = await output.save()
      lines.push(`${name}: ${end - start === 1 ? `page ${start + 1}` : `pages ${start + 1}-${end}`}`)
    }
    if (skipped.length) lines.push('',`No file of their own, because they share a page with the bookmark before them or lead to no page: ${skipped.slice(0,20).join(', ')}${skipped.length > 20 ? ` and ${skipped.length - 20} more` : ''}`)
    return [{...result(stem(files[0].name) + '-bookmarks.zip', zipSync(contents,{level:0}), 'application/zip'), text:lines.join('\n')}]
  }))},
}
