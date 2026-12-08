import {
  degrees, PDFDocument, PDFArray, PDFDict, PDFHexString, PDFName, PDFRawStream, PDFString, StandardFonts, rgb,
  beginText, endText, popGraphicsState, pushGraphicsState, setFontAndSize, setTextMatrix, setTextRenderingMode, showText, TextRenderingMode,
} from 'pdf-lib'
import { strFromU8, unzipSync, zipSync } from 'fflate'
import DOMPurify from 'dompurify'
import MarkdownIt from 'markdown-it'
import { loadPdfJs } from '@/lib/pdfjs'
import { fromB64 } from './common.js'
import { createFields, getAcroForm, listFields, setFieldValues } from './pdf-forms.js'
import { extractPdfTables } from './pdf-tables.js'
import { chooseSheet, makeWorkbooks, openWorkbook, workbookFile } from './spreadsheets.js'
import { APP_NAME } from './brand'

const pagesField = (label = 'Pages (blank means all)') => ({name:'pages', label, type:'text'})
const pdfFile = (name = 'files', label = 'PDF file', multiple = false) => ({name, label, type:'file', accept:'.pdf,application/pdf', multiple})
const textField = (name, label, value = '') => ({name, label, type:'text', default:value})
const passwordField = (name, label) => ({name, label, type:'password', default:''})
const area = (name, label, value = '') => ({name, label, type:'textarea', default:value})
const numberField = (name, label, value) => ({name, label, type:'number', default:value})
const select = (name, label, options, value = options[0]) => ({name, label, type:'select', options, default:value})
const checkbox = (name, label, value = false) => ({name, label, type:'checkbox', default:value})
const colorField = (name, label, value) => ({name, label, type:'color', default:value})
const imageFile = (name = 'image', label = 'Image (optional)', multiple = false, required = false) => ({name, label, type:'file', accept:'image/*,.avif', multiple, required})

const pdfType = 'application/pdf'
const stem = (name = 'document.pdf') => name.replace(/\.[^.]+$/, '')
const matchName = key => PDFName.of(key)
const pagePaper = {
  'A4': [595.28, 841.89], 'Letter': [612, 792], 'A3': [841.89, 1190.55],
  'A5': [419.53, 595.28], 'Legal': [612, 1008],
}
const papers = Object.keys(pagePaper)
const positions = ['Bottom center','Bottom right','Bottom left','Top center','Top right','Top left','Center']
const markdown = new MarkdownIt({ html: false, breaks: true, linkify: true })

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

const readPdf = async files => PDFDocument.load(await requireFile(files).arrayBuffer(), {updateMetadata:false})
const result = (name, data, type = pdfType, extras = {}) => ({name, blob: new Blob([data], {type}), ...extras})
const finish = async (pdf, file, suffix) => [result(`${stem(file?.name)}-${suffix}.pdf`, await pdf.save())]

async function outputPages(source, indices) {
  if (!indices.length) throw new Error('The output would contain zero pages.')
  const output = await PDFDocument.create()
  for (const page of await output.copyPages(source, indices)) output.addPage(page)
  return output
}
function interleave(first, second) {
  const result = []
  for (let index = 0; index < Math.max(first.length, second.length); index++) {
    if (index < first.length) result.push(first[index])
    if (index < second.length) result.push(second[index])
  }
  return result
}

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

function pdfColor(value) {
  const hex = String(value || '#1f2937').replace(/^#/, '')
  const number = Number.parseInt(hex.length === 3 ? [...hex].map(char => char + char).join('') : hex, 16)
  return rgb((number >> 16 & 255) / 255, (number >> 8 & 255) / 255, (number & 255) / 255)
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
  const file = files?.[0]
  const source = (file ? await file.text() : input ?? '').trim()
  if (!source) throw new Error('Paste Base64 data or choose a Base64 text file.')
  const dataUrl = /^data:[^,\r\n]*;base64,/i.exec(source)
  if (/^data:/i.test(source) && !dataUrl) throw new Error('Enter a Base64 data URL.')

  let bytes
  try {
    const encoded = dataUrl ? decodeURIComponent(source.slice(dataUrl[0].length)) : source
    bytes = fromB64(encoded.replace(/\s/g, ''))
    if (!bytes.length) throw new Error()
  } catch {
    throw new Error('The input is not valid Base64.')
  }

  const decoder = new TextDecoder()
  const header = decoder.decode(bytes.subarray(0, 1024))
  const trailer = decoder.decode(bytes.subarray(Math.max(0, bytes.length - 1024)))
  if (!/%PDF-\d\.\d[\r\n]/.test(header) || !/%%EOF[\x00\t\n\f\r ]*$/.test(trailer)) {
    throw new Error('The decoded data is not a complete PDF.')
  }

  const outputName = filename?.trim() || (file ? stem(file.name) : 'decoded')
  const name = outputName.replace(/[\x00-\x1f\x7f\\/:*?"<>|]/g, '_')
  const output = new File([bytes], /\.pdf$/i.test(name) ? name : `${name}.pdf`, {type:pdfType})
  const {loading, pdfjs} = await browserDocument([output])
  try {
    await loading.promise
  } catch (error) {
    if (!(error instanceof pdfjs.PasswordException)) throw new Error('The decoded PDF could not be opened.')
  } finally {
    await loading.destroy()
  }
  return [{name:output.name, blob:output}]
}

function parseMetadataDate(input, label) {
  const value = input?.trim()
  if (!value) return undefined
  const match = /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(value)
  if (!match) throw new Error(`Enter ${label} as YYYY-MM-DD or an ISO timestamp with a time zone.`)
  const midnight = new Date(match[1])
  const date = new Date(value)
  if (!Number.isFinite(date.getTime()) || midnight.toISOString().slice(0, 10) !== match[1] ||
      date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) {
    throw new Error(`Enter a valid ${label}.`)
  }
  date.setUTCMilliseconds(0)
  return date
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

async function rasterPageBlob(canvas, format, quality, dpi) {
  if (format === 'bmp' || format === 'tiff') {
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
    if (format === 'bmp') {
      const { encodeBmp } = await import('./bmp.js')
      return encodeBmp(data, dpi)
    }
    const { default: UTIF } = await import('utif')
    return new Blob([UTIF.encodeImage(data.data.buffer, data.width, data.height, {
      t282:[dpi], t283:[dpi], t296:[2], t305:[APP_NAME],
    })], {type:'image/tiff'})
  }
  const type = format === 'jpg' ? 'image/jpeg' : `image/${format}`
  return canvasBlob(canvas, type, quality)
}

async function rasterPages(values, format, dpi = values.dpi) {
  return withBrowserPdf(values.files, async pdfDocument => {
    const output = []
    for (const pageIndex of range(values.pages, pdfDocument.numPages)) {
      const {canvas} = await pageCanvas(pdfDocument, pageIndex + 1, dpi)
      try {
        const blob = await rasterPageBlob(canvas, format, (Number(values.quality) || 92) / 100, Number(dpi))
        output.push({name:`${stem(values.files[0].name)}-page-${pageIndex + 1}.${format}`, blob, preview:format !== 'tiff'})
      } finally {
        canvas.width = 0
      }
    }
    return output
  }, values.password)
}

async function renderAdjustedPdf(document, values) {
  const brightness = minMax(values.brightness, 0, 200, 'Brightness') / 100
  const contrast = minMax(values.contrast, 0, 300, 'Contrast') / 100
  const output = await PDFDocument.create()
  for (const index of range(values.pages, document.numPages)) {
    const { canvas, viewport } = await pageCanvas(document, index + 1, values.dpi)
    try {
      const ctx = canvas.getContext('2d')
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const { data } = pixels
      for (let i = 0; i < data.length; i += 4) {
        if (values.effect === 'Grayscale') {
          data[i] = data[i + 1] = data[i + 2] = .2126 * data[i] + .7152 * data[i + 1] + .0722 * data[i + 2]
        }
        for (let channel = i; channel < i + 3; channel++) {
          const value = values.effect === 'Invert colors' ? 255 - data[channel] : data[channel]
          data[channel] = (value * brightness - 127.5) * contrast + 127.5
        }
      }
      ctx.putImageData(pixels, 0, 0)
      const image = await output.embedPng(await (await canvasBlob(canvas)).arrayBuffer())
      const width = viewport.width / viewport.scale, height = viewport.height / viewport.scale
      output.addPage([width, height]).drawImage(image, {x:0, y:0, width, height})
    } finally {
      canvas.width = 0
    }
  }
  const [file] = await finish(output, requireFile(values.files), 'color-adjusted')
  return [{...file, text:'Pages were exported as images. Text, links, and form fields are flattened.'}]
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

async function embedImage(pdf, file) {
  const data = await file.arrayBuffer()
  if (file.type === 'image/png' || /\.png$/i.test(file.name)) return pdf.embedPng(data)
  if (file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name)) return pdf.embedJpg(data)
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch (cause) {
    const { tryDecodeHeic } = await import('./heic.js')
    bitmap = await tryDecodeHeic(file)
    if (!bitmap) throw cause
  }
  try {
    const canvas = makeCanvas(bitmap.width, bitmap.height)
    canvas.getContext('2d').drawImage(bitmap, 0, 0)
    return pdf.embedPng(await (await canvasBlob(canvas)).arrayBuffer())
  } finally {
    bitmap.close()
  }
}

function wrapText(text, measure, width) {
  return String(text).replace(/\r\n?/g, '\n').split('\n').flatMap(line => {
    if (!line) return ['']
    const lines = []
    let current = ''
    for (const word of line.trim().split(/\s+/)) {
      if (current && measure(`${current} ${word}`) > width) {
        lines.push(current)
        current = ''
      }
      if (measure(word) <= width) {
        current = current ? `${current} ${word}` : word
        continue
      }
      for (const char of word) {
        if (current && measure(current + char) > width) {
          lines.push(current)
          current = ''
        }
        current += char
      }
    }
    lines.push(current)
    return lines
  })
}

function validFontString(font, content) {
  const characters = new Set(font.getCharacterSet())
  return Array.from(content, char => characters.has(char.codePointAt(0)) || char === '\n' ? char : '?').join('')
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

async function wrapAndDrawPdf(values, rawText, title = 'document') {
  if (!rawText?.trim()) throw new Error('Enter some text to put in the PDF.')
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const pageSize = pagePaper[values.paper] || pagePaper.A4
  const margin = 44
  const size = Number(values.size) || 11
  if (size < 6 || size > 96) throw new Error('Choose a font size from 6 to 96 pt.')
  const lineHeight = size * 1.45
  const width = pageSize[0] - margin * 2
  // Use browser fonts for scripts outside the built-in PDF font's character map.
  const text = rawText.replace(/\t/g, '    ').replace(/\r/g, '')
  const rasterText = validFontString(font, text) !== text
  const scale = 2
  let page
  let canvas
  let ctx
  let y
  const setFont = () => { ctx.font = `${size}px system-ui, sans-serif` }
  const finishPage = async () => {
    if (!canvas || !page) return
    const png = await pdf.embedPng(await (await canvasBlob(canvas)).arrayBuffer())
    page.drawImage(png, {x:0, y:0, width:pageSize[0], height:pageSize[1]})
  }
  const newPage = () => {
    page = pdf.addPage(pageSize)
    y = margin
    if (!rasterText) return
    canvas = makeCanvas(pageSize[0] * scale, pageSize[1] * scale)
    ctx = canvas.getContext('2d')
    ctx.scale(scale, scale)
    ctx.fillStyle = '#182236'
    ctx.textBaseline = 'top'
    setFont()
  }
  newPage()
  const measure = rasterText ? line => ctx.measureText(line).width : line => font.widthOfTextAtSize(line, size)
  for (const line of wrapText(text, measure, width)) {
    if (y + lineHeight > pageSize[1] - margin) {
      await finishPage()
      newPage()
    }
    if (rasterText) ctx.fillText(line, margin, y)
    else page.drawText(line, {font, size, x:margin, y:pageSize[1] - y - size, color:pdfColor('#182236')})
    y += lineHeight
  }
  await finishPage()
  return [result(`${title}.pdf`, await pdf.save(), pdfType, rasterText
    ? {text:'This PDF uses rendered text to preserve characters outside the built-in font. The text is displayed as an image.'} : {})]
}

function whenTextMissing(value, label) {
  if (!String(value ?? '').trim()) throw new Error(`Enter ${label}.`)
  return String(value)
}

function tool(fields, run) {
  return {fields, run}
}

const single = (fields, run) => tool([pdfFile(), ...fields], run)
const edits = (suffix, fields, edit) => single(fields, async values => {
  const pdf = await readPdf(values.files)
  return finish(await edit(pdf, values) || pdf, requireFile(values.files), suffix)
})
const browserTool = (fields, run) => single(fields, values => withBrowserPdf(values.files, (document, pdfjs) => run(document, values, pdfjs), values.password))
const selectPages = (values, pdf, options) => range(values.pages, pdf.getPageCount(), options)
const minMax = (value, min, max, label) => {
  const number = Number(value)
  if (!Number.isFinite(number) || number < min || number > max) throw new Error(`${label} must be between ${min} and ${max}.`)
  return number
}

function textPosition(page, font, size, message, position, margin = 24) {
  const {width, height} = page.getSize()
  const textWidth = font.widthOfTextAtSize(message, size)
  const x = position.includes('left') ? margin : position.includes('right') ? width - textWidth - margin : (width - textWidth) / 2
  const y = position.startsWith('Top') ? height - margin - size : position.startsWith('Bottom') ? margin : (height - size) / 2
  return {x, y}
}

async function drawStamps(pdf, values, getMessage) {
  const font = await pdf.embedFont(StandardFonts[values.font || 'Helvetica'])
  const size = minMax(values.size ?? 12, 4, 240, 'Font size')
  const color = pdfColor(values.color || '#1f2937')
  selectPages(values, pdf).forEach((pageIndex, stampIndex) => {
    const page = pdf.getPage(pageIndex)
    const message = validFontString(font, String(getMessage(pageIndex, stampIndex)))
    if (!message) return
    const {x, y} = textPosition(page, font, size, message, values.position || 'Bottom center')
    page.drawText(message, {
      x, y, font, size, color, rotate:degrees(Number(values.angle) || 0),
      opacity: minMax(values.opacity ?? 100, 0, 100, 'Opacity') / 100,
    })
  })
}

function plainHTML(html) {
  const allowed = DOMPurify.sanitize(html, {FORBID_TAGS:['style','iframe','video','audio','svg','img','link','form']})
  const parsed = new DOMParser().parseFromString(allowed, 'text/html')
  for (const element of parsed.querySelectorAll('h1,h2,h3,h4,h5,h6,p,blockquote,section,div,br,tr,ul,ol')) {
    if (element.textContent.trim() || element.tagName === 'BR') element.append('\n')
  }
  for (const element of parsed.querySelectorAll('td,th')) element.append('  ')
  for (const element of parsed.querySelectorAll('li')) {
    element.prepend('• ')
    element.append('\n')
  }
  return parsed.body.textContent.replace(/\n{3,}/g, '\n\n').trim()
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
const renderFields = [
  pagesField(), numberField('dpi', 'Resolution (DPI)', 144), numberField('quality', 'JPEG / WebP quality (%)', 92),
  passwordField('password', 'Open password (optional)'),
]
const dateField = textField('date', 'Date (YYYY-MM-DD)', new Date().toISOString().slice(0, 10))
const documentFields = [select('paper', 'Paper size', papers), numberField('size', 'Font size (pt)', 11)]
const tableFields = [pagesField(), textField('boundaries','Column boundaries in points from the left (optional)'),
  numberField('rowTolerance','Row tolerance (pt)',3),numberField('cellGap','Automatic minimum gap between cells (pt)',12),
  passwordField('password','Open password (optional)')]

async function drawEdits(pdf, values) {
  const fontName = values.signature ? 'TimesRomanItalic' : 'Helvetica'
  const font = await pdf.embedFont(StandardFonts[fontName])
  const contents = values.signature || values.message || ''
  const image = values.image?.length ? await embedImage(pdf, values.image[0]) : null
  const size = minMax(values.size ?? 14, 4, 240, 'Text size')
  const x = minMax(values.x ?? 48, 0, 14400, 'From left')
  const y = minMax(values.y ?? 48, 0, 14400, 'From bottom')
  const color = pdfColor(values.color || '#153357')
  const mode = values.style ?? 'Text'
  if (contents.trim() || image || mode !== 'Text' && mode !== 'Comment') {
    for (const index of selectPages(values, pdf)) {
      const page = pdf.getPage(index)
      const boxWidth = minMax(values.width || 160, 1, 2000, 'Width')
      const boxHeight = minMax(values.height || 24, 1, 2000, 'Height')
      if (image) {
        const imageY = contents ? y + size + 8 : y
        if (imageY >= page.getHeight() || x >= page.getWidth()) throw new Error(`The image is outside page ${index + 1}.`)
        page.drawImage(image, {x, y:imageY, ...image.scaleToFit(Math.min(boxWidth, page.getWidth() - x), page.getHeight() - imageY)})
      }
      if (mode === 'Highlight') page.drawRectangle({x, y, width:boxWidth, height:boxHeight, color, opacity:.3})
      if (mode === 'Underline') page.drawLine({start:{x, y}, end:{x:x + boxWidth, y}, thickness:2, color})
      if (mode === 'Line') page.drawLine({start:{x, y}, end:{x:x + boxWidth, y:y + boxHeight}, thickness:2, color})
      if (mode === 'Rectangle') page.drawRectangle({x, y, width:boxWidth, height:boxHeight, borderWidth:2, borderColor:color})
      if (contents && mode === 'Comment') {
        const annotation = pdf.context.obj({
          Type:'Annot', Subtype:'Text', Rect:[x, y, x + 24, y + 24],
          Contents: PDFHexString.fromText(contents), Name:'Comment', C:[1, .84, .1],
        })
        page.node.addAnnot(pdf.context.register(annotation))
      } else if (contents) {
        page.drawText(validFontString(font, contents), {x, y, size, font, color, maxWidth:maxTextWidth(page, x)})
      }
    }
  }
  if (values.form?.trim()) {
    const form = pdf.getForm()
    for (const row of values.form.split('\n').filter(line => line.trim())) {
      const separator = row.indexOf('=')
      if (separator <= 0) throw new Error('Enter form values as one field name=value pair per line.')
      const field = form.getField(row.slice(0, separator).trim())
      const value = row.slice(separator + 1)
      if ('setText' in field) field.setText(value)
      else if ('select' in field) field.select(value)
      else if ('check' in field) (/^(true|yes|1)$/i.test(value) ? field.check() : field.uncheck())
      else throw new Error(`This form field has an unsupported type: ${field.getName()}.`)
    }
    form.updateFieldAppearances()
  }
  if (values.order?.trim()) return outputPages(pdf, range(values.order, pdf.getPageCount(), {unique:false}))
  return pdf
}

const maxTextWidth = (page, x) => Math.max(12, page.getWidth() - x - 12)
const drawingFields = [
  pagesField(), numberField('x', 'From left (pt)', 48), numberField('y', 'From bottom (pt)', 48),
  numberField('width', 'Width (pt)', 160), numberField('height', 'Height (pt)', 24),
  numberField('size', 'Text size (pt)', 14), colorField('color', 'Ink color', '#153357'),
]

function formatDimensions(width, height) {
  const paper = papers.find(key => {
    const [w, h] = pagePaper[key]
    return (Math.abs(width - w) < 3 && Math.abs(height - h) < 3)
      || (Math.abs(width - h) < 3 && Math.abs(height - w) < 3)
  }) || 'Custom'
  const orientation = Math.abs(width - height) < 1 ? 'Square' : width > height ? 'Landscape' : 'Portrait'
  return `${width.toFixed(2)} × ${height.toFixed(2)} pt · ${paper} · ${orientation}`
}

function inspectRaw(pdf) {
  const report = {fonts:[], colorSpaces:new Set(), subtypeCounts:{}, streams:{}, xmp:[]}
  for (const [ref, object] of pdf.context.enumerateIndirectObjects()) {
    const dict = object instanceof PDFRawStream ? object.dict : object
    if (!(dict instanceof PDFDict)) continue
    const type = dict.get(matchName('Type'))?.toString()
    const subtype = dict.get(matchName('Subtype'))?.toString()
    if (subtype) report.subtypeCounts[subtype] = (report.subtypeCounts[subtype] || 0) + 1
    if (type === '/Metadata') report.xmp.push(ref)
    if (object instanceof PDFRawStream) {
      const key = type === '/XObject' ? subtype || '/XObject' : type || (dict.has(matchName('Length1')) ? '/FontFile' : '/Content')
      report.streams[key] = (report.streams[key] || 0) + object.getContentsSize()
    }
    if (type === '/Font') {
      const name = dict.get(matchName('BaseFont'))?.decodeText?.() || '(unnamed font)'
      const descriptor = dict.lookupMaybe(matchName('FontDescriptor'), PDFDict)
      const descendant = dict.lookupMaybe(matchName('DescendantFonts'), PDFArray)?.lookupMaybe(0, PDFDict)
      const childDesc = descendant?.lookupMaybe(matchName('FontDescriptor'), PDFDict)
      const embedded = ['FontFile','FontFile2','FontFile3'].some(key => (descriptor || childDesc)?.has(matchName(key)))
      report.fonts.push({ name, subtype:subtype || '', embedded, object:ref.toString() })
    }
    const color = dict.get(matchName('ColorSpace'))
    if (color) report.colorSpaces.add(color.toString())
  }
  return report
}

const pad = (value, digits) => String(value).padStart(digits, '0')
const splitDownload = async (source, groups, filename) => {
  const contents = {}
  for (const [index, pages] of groups.entries()) {
    contents[`${stem(filename)}-part-${index + 1}.pdf`] = await (await outputPages(source, pages)).save()
  }
  if (groups.length === 1) return Object.entries(contents).map(([name, data]) => result(name, data))
  return [result(`${stem(filename)}-split.zip`, zipSync(contents, {level:0}), 'application/zip')]
}

async function placePages(source, output, indices, destination, columns, rows, margin, gap) {
  const page = Array.isArray(destination) ? output.addPage(destination) : destination
  const {width, height} = page.getSize()
  const cellWidth = (width - margin * 2 - gap * (columns - 1)) / columns
  const cellHeight = (height - margin * 2 - gap * (rows - 1)) / rows
  if (cellWidth <= 0 || cellHeight <= 0) throw new Error('Reduce the margin or gap to fit the chosen paper size.')
  for (const [slot, index] of indices.entries()) {
    if (index == null) continue
    const original = source.getPage(index)
    let embedded
    // An empty page can have no content stream.
    if (original.node.Contents()) embedded = await output.embedPage(original)
    if (!embedded) continue
    const angle = original.getRotation().angle % 360
    const sideways = [90, 270, -90, -270].includes(angle)
    const scale = Math.min(cellWidth / (sideways ? embedded.height : embedded.width), cellHeight / (sideways ? embedded.width : embedded.height))
    const drawnWidth = embedded.width * scale
    const drawnHeight = embedded.height * scale
    const visualWidth = sideways ? drawnHeight : drawnWidth
    const visualHeight = sideways ? drawnWidth : drawnHeight
    const x = margin + (slot % columns) * (cellWidth + gap) + (cellWidth - visualWidth) / 2
    const y = height - margin - (Math.floor(slot / columns) + 1) * cellHeight - Math.floor(slot / columns) * gap + (cellHeight - visualHeight) / 2
    const normalized = (angle + 360) % 360
    page.drawPage(embedded, {
      x: x + ([180, 270].includes(normalized) ? visualWidth : 0),
      y: y + ([90, 180].includes(normalized) ? visualHeight : 0),
      width:drawnWidth, height:drawnHeight, rotate:degrees(-normalized),
    })
  }
  return page
}

const pageOrderFields = [pagesField('New order (example: 3, 1-2)')]
const reordered = suffix => edits(suffix, pageOrderFields, (pdf, values) => outputPages(pdf, selectPages(values, pdf, {unique:false})))
const dpiOnly = [pagesField(), numberField('dpi','Resolution (DPI)', 144)]
const removeByPages = suffix => edits(suffix, [pagesField('Pages to remove (example: 2-4, 9)')], (pdf, values) => {
  const remove = new Set(selectPages(values, pdf, {defaultAll:false}))
  return outputPages(pdf, pdf.getPageIndices().filter(index => !remove.has(index)))
})

const editorFields = [
  area('message','Text (optional)'), imageFile(), textField('signature','Typed signature (optional)'),
  ...drawingFields, area('form','Form fields as name=value (one per line)'), textField('order','New page order (optional)'),
]
const renderPreviewFields = [
  pagesField(), numberField('dpi', 'Preview resolution (DPI)', 96),
  textField('search','Find text (optional)'), passwordField('password', 'Open password (optional)'),
]
const previewDocument = suffix => browserTool(renderPreviewFields, async (document, values) => {
  const search = String(values.search || '').trim().toLocaleLowerCase()
  let indices = range(values.pages, document.numPages)
  let matches = []
  if (search) {
    matches = await extractText(document, indices)
    indices = indices.filter((_, position) => matches[position].toLocaleLowerCase().includes(search))
    if (indices.length === 0) return `No pages contain “${values.search}”.`
  }
  const output = []
  for (const index of indices) {
    const {canvas} = await pageCanvas(document, index + 1, values.dpi)
    output.push({
      name:`${stem(values.files[0].name)}-${suffix}-${index + 1}.png`,
      blob:await canvasBlob(canvas),
      text:`Page ${index + 1} of ${document.numPages}`,
    })
  }
  return output
})

const scrubMetadata = pdf => {
  const info = pdf.context.trailerInfo.Info
  if (info) pdf.context.delete(info)
  delete pdf.context.trailerInfo.Info
  for (const [, object] of pdf.context.enumerateIndirectObjects()) {
    if (object instanceof PDFDict) object.delete(matchName('Metadata'))
  }
  for (const ref of inspectRaw(pdf).xmp) pdf.context.delete(ref)
  return pdf
}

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
  const queries = String(values.search || '').trim().toLocaleLowerCase().split(/\n+/).filter(Boolean)
  const rectangle = !!(Number(values.width) && Number(values.height))
  if (!queries.length && !rectangle) throw new Error('Enter text to remove, or provide a rectangle with width and height.')
  return withBrowserPdf(values.files, async pdfDocument => {
    const selected = new Set(range(values.pages, pdfDocument.numPages))
    const output = await PDFDocument.create()
    let count = 0
    for (let pageIndex = 0; pageIndex < pdfDocument.numPages; pageIndex++) {
      const {page, canvas, viewport} = await pageCanvas(pdfDocument, pageIndex + 1, values.dpi)
      const context = canvas.getContext('2d')
      context.fillStyle = '#000'
      if (selected.has(pageIndex)) {
        if (rectangle) {
          const {x,y,width,height} = region(values, canvas, viewport.scale)
          context.fillRect(x,y,width,height)
          count += 1
        }
        if (queries.length) {
          const {items} = await page.getTextContent()
          const parts = []
          let fullText = ''
          for (const item of items) {
            if (!item.str?.length) continue
            const start = fullText.length
            fullText += item.str.toLocaleLowerCase()
            parts.push({start, end:fullText.length, item})
            if (item.hasEOL) fullText += ' '
          }
          const removals = new Set()
          for (const word of queries) {
            let from = 0
            let hit
            while ((hit = fullText.indexOf(word, from)) >= 0) {
              for (const part of parts) {
                if (part.start < hit + word.length && part.end > hit) removals.add(part.item)
              }
              from = hit + word.length
            }
          }
          for (const item of removals) {
            const [a,b,c,d,tx,ty] = viewport.transform
            const [sx,sy,ux,uy,x,y] = item.transform
            const origin = [a*x+c*y+tx, b*x+d*y+ty]
            const horizontal = [a*sx+c*sy, b*sx+d*sy]
            const vertical = [a*ux+c*uy, b*ux+d*uy]
            const factor = item.width * viewport.scale / Math.max(1, Math.hypot(...horizontal))
            const across = horizontal.map(value => value * factor)
            const inset = Math.max(3, Math.hypot(...vertical) * .3)
            const points = [origin, origin.map((value,i)=>value+vertical[i]),
              origin.map((value,i)=>value+across[i]), origin.map((value,i)=>value+across[i]+vertical[i])]
            const xs = points.map(point => point[0])
            const ys = points.map(point => point[1])
            context.fillRect(Math.floor(Math.min(...xs) - inset), Math.floor(Math.min(...ys) - inset),
              Math.ceil(Math.max(...xs) - Math.min(...xs) + inset * 2),
              Math.ceil(Math.max(...ys) - Math.min(...ys) + inset * 2))
            count++
          }
        }
      }
      const image = await output.embedPng(await (await canvasBlob(canvas)).arrayBuffer())
      const newPage = output.addPage([viewport.width / viewport.scale, viewport.height / viewport.scale])
      newPage.drawImage(image, {x:0, y:0, width:newPage.getWidth(), height:newPage.getHeight()})
    }
    if (count === 0) throw new Error('No matching text was found. For scanned PDFs, enter a region over the text instead.')
    const [download] = await finish(output, requireFile(values.files), 'redacted')
    download.text = `${count} region${count === 1 ? '' : 's'} covered. The new PDF uses rendered pages. Review the result before sharing.`
    return [download]
  }, values.password)
}

async function redactEditor(pdf, values) {
  if (!values.redact?.trim()) return drawEdits(pdf, values)
  const edited = await drawEdits(pdf, values)
  const source = requireFile(values.files)
  const intermediate = new File([await edited.save()], source.name, {type:pdfType})
  return makeRedacted({files:[intermediate], pages:values.pages, search:values.redact, dpi:values.redactDpi})
}

async function renderOfficeSlides(values) {
  const parser = new DOMParser()
  const file = requireFile(values.files, 'PPTX')
  const entries = unzipSync(new Uint8Array(await file.arrayBuffer()))
  const parse = key => entries[key] ? parser.parseFromString(strFromU8(entries[key]), 'application/xml') : null
  const nodes = (node, name) => Array.from(node?.getElementsByTagNameNS('*',name) || [])
  const presentation = parse('ppt/presentation.xml')
  const size = nodes(presentation, 'sldSz')[0]
  if (!size) throw new Error('This PPTX does not include slide dimensions.')
  const zoom = 1 / 12700
  const width = Number(size.getAttribute('cx')) * zoom
  const height = Number(size.getAttribute('cy')) * zoom
  const relationships = parse('ppt/_rels/presentation.xml.rels')
  const ids = nodes(presentation, 'sldId').map(element => Array.from(element.attributes).find(attribute => attribute.prefix === 'r')?.value)
  const slideOrder = ids.map(id => nodes(relationships,'Relationship').find(relation => relation.getAttribute('Id') === id)?.getAttribute('Target'))
    .filter(Boolean).map(target => target.startsWith('/') ? target.slice(1) : `ppt/${target}`)
  const sources = slideOrder.length ? slideOrder : Object.keys(entries).filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a,b) => a.localeCompare(b, 'en', {numeric:true}))
  if (!sources.length) throw new Error('No slides found in this PPTX.')
  const output = await PDFDocument.create()
  for (const [index, source] of sources.entries()) {
    const slide = parse(source)
    const page = output.addPage([width, height])
    const canvas = makeCanvas(width * 2, height * 2)
    const ctx = canvas.getContext('2d')
    ctx.scale(2, 2)
    ctx.fillStyle = '#' + (nodes(nodes(slide,'bg')[0], 'srgbClr')[0]?.getAttribute('val') || 'ffffff')
    ctx.fillRect(0, 0, width, height)
    const slideFilename = source.split('/').at(-1)
    const refs = parse(`ppt/slides/_rels/${slideFilename}.rels`)
    const shapes = Array.from(nodes(slide, 'spTree')[0]?.children || [])
    for (const shape of shapes) {
      if (!['sp','pic','graphicFrame'].includes(shape.localName)) continue
      const xform = nodes(shape,'xfrm')[0]
      const offset = nodes(xform,'off')[0]
      const size = nodes(xform,'ext')[0]
      const number = (node, key, fallback) => node ? Number(node.getAttribute(key)) * zoom : fallback
      const x = number(offset, 'x', 30)
      const y = number(offset, 'y', 30)
      const w = number(size, 'cx', width - 60)
      const h = number(size, 'cy', height - 60)
      const rotation = Number(xform?.getAttribute('rot') || 0) * Math.PI / (60000 * 180)
      ctx.save()
      ctx.translate(x + w / 2, y + h / 2)
      ctx.rotate(rotation)
      ctx.translate(-w / 2, -h / 2)
      const properties = nodes(shape,'spPr')[0]
      const fill = Array.from(properties?.children || []).find(node => node.localName === 'solidFill')
      const background = nodes(fill, 'srgbClr')[0]?.getAttribute('val')
      if (background) {
        ctx.fillStyle = '#' + background
        if (nodes(properties,'prstGeom')[0]?.getAttribute('prst') === 'ellipse') {
          ctx.beginPath()
          ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
          ctx.fill()
        } else ctx.fillRect(0, 0, w, h)
      }
      const imageId = Array.from(nodes(shape,'blip')[0]?.attributes || []).find(attribute => attribute.localName === 'embed')?.value
      const target = imageId && nodes(refs,'Relationship').find(relation => relation.getAttribute('Id') === imageId)?.getAttribute('Target')
      if (target) {
        const path = new URL(target, 'https://package.invalid/' + source).pathname.slice(1)
        if (entries[path]) {
          try {
            const bitmap = await createImageBitmap(new Blob([entries[path]]))
            ctx.drawImage(bitmap, 0, 0, w, h)
            bitmap.close()
          } catch {
            // Proprietary vector and media formats have no native canvas decoder.
          }
        }
      }
      ctx.textBaseline = 'top'
      let lineY = 3
      for (const paragraph of nodes(shape, 'p')) {
        const message = nodes(paragraph,'t').map(node => node.textContent).join('')
        const style = nodes(paragraph,'rPr')[0] || nodes(paragraph,'defRPr')[0]
        const fontSize = (Number(style?.getAttribute('sz')) || (index === 0 ? 2600 : 1800)) / 100
        const shade = nodes(style,'srgbClr')[0]?.getAttribute('val') || '1f2937'
        ctx.font = `${style?.getAttribute('b') === '1' ? 'bold ' : ''}${style?.getAttribute('i') === '1' ? 'italic ' : ''}${fontSize}px system-ui`
        ctx.fillStyle = '#' + shade
        for (const line of wrapText(message, value => ctx.measureText(value).width, Math.max(1, w - 12))) {
          ctx.fillText(line, 6, lineY)
          lineY += fontSize * 1.24
        }
      }
      ctx.restore()
    }
    const png = await output.embedPng(await (await canvasBlob(canvas)).arrayBuffer())
    page.drawImage(png, {x:0, y:0, width, height})
  }
  const [download] = await finish(output, file, 'slides')
  download.text = 'Text, supported images, and basic shapes were rendered. Check slide layouts, fonts, charts, and unsupported media against the source.'
  return [download]
}

const normalizeComparison = (image, canvas) => {
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  if (image) context.drawImage(image, 0, 0)
  return context
}

async function comparePdfs(values) {
  return withBrowserPdf(values.files, left => withBrowserPdf(values.other, async right => {
    const pages = range(values.pages, Math.max(left.numPages, right.numPages))
    const out = []
    for (const index of pages) {
      const n = index + 1
      const a = n <= left.numPages ? (await pageCanvas(left, n, values.dpi)).canvas : null
      const b = n <= right.numPages ? (await pageCanvas(right, n, values.dpi)).canvas : null
      const width = Math.max(a?.width || 0, b?.width || 0)
      const height = Math.max(a?.height || 0, b?.height || 0)
      const first = makeCanvas(width,height)
      const second = makeCanvas(width,height)
      const pixelsA = normalizeComparison(a, first).getImageData(0,0,width,height).data
      const pixelsB = normalizeComparison(b, second).getImageData(0,0,width,height).data
      const sideBySide = values.mode === 'Side by side' || values.mode === 'Blink frames'
      const canvas = makeCanvas(sideBySide ? width * 2 : width, height)
      const context = canvas.getContext('2d')
      const differences = sideBySide ? null : context.createImageData(width,height)
      let changes = 0
      for (let pixel = 0; pixel < pixelsA.length; pixel += 4) {
        const diff = Math.max(...[0,1,2].map(channel => Math.abs(pixelsA[pixel+channel] - pixelsB[pixel+channel])))
        if (diff >= 16) changes++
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
      if (sideBySide) {
        context.drawImage(first,0,0)
        context.drawImage(second,width,0)
      } else context.putImageData(differences,0,0)
      const details = `Page ${n} · ${(100 * changes / (width * height)).toFixed(2)}% of pixels differ`
      if (values.mode === 'Blink frames') {
        out.push({name:`comparison-${n}-before.png`, blob:await canvasBlob(first), text:details + ' · Before'})
        out.push({name:`comparison-${n}-after.png`, blob:await canvasBlob(second), text:details + ' · After'})
      } else out.push({name:`comparison-${n}.png`, blob:await canvasBlob(canvas), text:details})
    }
    return out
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

async function extractEmbeddedImages(document, values, pdfjs) {
  const output = []
  const objects = new Set()
  for (const index of range(values.pages, document.numPages)) {
    const page = await document.getPage(index + 1)
    const {fnArray, argsArray} = await page.getOperatorList()
    for (let operation = 0; operation < fnArray.length; operation++) {
      const opcode = fnArray[operation]
      if (![pdfjs.OPS.paintImageXObject,pdfjs.OPS.paintInlineImageXObject,pdfjs.OPS.paintImageXObjectRepeat].includes(opcode)) continue
      let image = argsArray[operation]?.[0]
      if (typeof image === 'string') {
        if (objects.has(image)) continue
        objects.add(image)
        const pool = image.startsWith('g_') ? page.commonObjs : page.objs
        image = await new Promise((resolve,reject) => pool.get(image, resolve, reject))
      }
      if (!image?.width || !image?.height) continue
      const canvas = makeCanvas(image.width,image.height)
      const context = canvas.getContext('2d')
      if (image.bitmap) context.drawImage(image.bitmap,0,0)
      else if (image.data) {
        const pixels = context.createImageData(image.width,image.height)
        for (let i = 0; i < image.width * image.height; i++) {
          const offset = i * 4
          if (image.kind === pdfjs.ImageKind.RGBA_32BPP) {
            pixels.data.set(image.data.subarray(offset, offset + 4), offset)
          } else if (image.kind === pdfjs.ImageKind.RGB_24BPP) {
            pixels.data.set(image.data.subarray(i * 3, i * 3 + 3), offset)
            pixels.data[offset+3] = 255
          } else {
            const stride = Math.ceil(image.width / 8)
            const row = Math.floor(i / image.width)
            const col = i % image.width
            const color = (image.data[row * stride + Math.floor(col / 8)] & (1 << (7 - col % 8))) ? 255 : 0
            pixels.data.set([color,color,color,255],offset)
          }
        }
        context.putImageData(pixels,0,0)
      } else continue
      output.push({name:`${stem(values.files[0].name)}-image-${output.length + 1}.png`, blob:await canvasBlob(canvas)})
    }
  }
  return output.length ? output : 'No embedded raster images found on the chosen pages.'
}

export const pdf = {
  'base64-to-pdf': tool([
    {name:'files',label:'Base64 text file (optional)',type:'file',accept:'.txt,.b64,.base64,text/plain',required:false},
    area('input','Or paste Base64 or a PDF data URL'),
    textField('filename','PDF filename (optional)'),
  ], decodePdfBase64),

  'pdf-merge': tool([pdfFile('files','PDF files in merge order',true)], async ({files}) => {
    if (!files || files.length < 2) throw new Error('Choose at least two PDF files.')
    const output = await PDFDocument.create()
    for (const file of files) {
      const input = await PDFDocument.load(await file.arrayBuffer(), {updateMetadata:false})
      for (const page of await output.copyPages(input, input.getPageIndices())) output.addPage(page)
    }
    return [result('merged.pdf', await output.save())]
  }),

  'pdf-split': single([
    select('mode','Split mode',['Every page','Every N pages','Named ranges']),
    numberField('size','Pages per group',2), pagesField('Ranges separated by semicolons (example: 1-3; 4-6)'),
  ], async values => {
    const source = await readPdf(values.files)
    const length = source.getPageCount()
    const size = values.mode === 'Every N pages' ? Math.trunc(minMax(values.size,1,10000,'Group size')) : 1
    const groups = values.mode === 'Named ranges'
      ? whenTextMissing(values.pages, 'the page ranges').split(';').map(group => range(group,length,{defaultAll:false}))
      : Array.from({length:Math.ceil(length/size)}, (_,i) => Array.from({length:Math.min(size,length-i*size)},(_,j)=>i*size+j))
    if (groups.length === 0) throw new Error('This PDF contains no pages.')
    return splitDownload(source, groups, values.files[0].name)
  }),

  'pdf-compress': single([
    select('mode','Compression',['Lossless streams','Smaller file (rendered pages)']),
    numberField('dpi','Rendered resolution (DPI)',108),
    numberField('quality','Rendered JPEG quality (%)',70),
  ], async values => {
    const file = requireFile(values.files)
    let bytes
    if (values.mode === 'Smaller file (rendered pages)') {
      bytes = await withBrowserPdf(values.files, async original => {
        const output = await PDFDocument.create()
        for (let index=1; index <= original.numPages; index++) {
          const {canvas, viewport} = await pageCanvas(original,index,values.dpi)
          const jpg = await canvasBlob(canvas, 'image/jpeg', minMax(values.quality,1,100,'Quality')/100)
          const embedded = await output.embedJpg(await jpg.arrayBuffer())
          const width = viewport.width / viewport.scale
          const height = viewport.height / viewport.scale
          output.addPage([width,height]).drawImage(embedded,{x:0,y:0,width,height})
        }
        return output.save()
      })
    } else {
      bytes = await qpdf(file,['--object-streams=generate','--compress-streams=y','--recompress-flate','--compression-level=9','/input.pdf','/output.pdf'])
    }
    const reduced = bytes.length < file.size
    const details = reduced ? `${bytesLabel(file.size)} → ${bytesLabel(bytes.length)} (${((1 - bytes.length/file.size)*100).toFixed(1)}% smaller).`
      : `The selected method did not reduce this ${bytesLabel(file.size)} PDF. The download contains the original bytes.`
    return [result(`${stem(file.name)}-compressed.pdf`,reduced ? bytes : file,pdfType,{text:details})]
  }),

  'pdf-unlock': single([passwordField('password','Existing password')], values =>
    checkPdfResult(values,[`--password=${values.password || ''}`,'--decrypt'],'unlocked')),

  'pdf-protect': single(protection, values => checkPdfResult(values,protectionArgs(values),'protected')),

  'pdf-change-password': single([passwordField('password','Existing password'),...protection], values =>
    checkPdfResult(values,[`--password=${values.password || ''}`,...protectionArgs(values)],'password-changed')),

  'pdf-restrict': single(protection.filter(({name}) => name !== 'newPassword').map(field => {
    if (field.name === 'printing') return {...field, default:'None'}
    if (field.name === 'copying' || field.name === 'editing') return {...field, default:false}
    return field
  }), values => checkPdfResult(values,protectionArgs(values,true),'restricted')),

  'pdf-to-images': single([select('format','Format',['PNG','JPEG','WebP']), ...renderFields], values =>
    rasterPages(values, {PNG:'png',JPEG:'jpg',WebP:'webp'}[values.format] || 'png')),

  'pdf-to-png': single(dpiOnly, values => rasterPages(values,'png')),
  'pdf-to-jpg': single([...dpiOnly,numberField('quality','Quality (%)',92)], values => rasterPages(values,'jpg')),
  'pdf-to-webp': single([...dpiOnly,numberField('quality','Quality (%)',92)], values => rasterPages(values,'webp')),

  'pdf-to-bmp': single(dpiOnly, values => rasterPages(values, 'bmp')),

  'pdf-to-tiff': single(dpiOnly, values => rasterPages(values, 'tiff')),

  'pdf-color-adjust': browserTool([
    select('effect','Color effect',['Grayscale','Invert colors','Brightness and contrast']),
    numberField('brightness','Brightness (%)',100), numberField('contrast','Contrast (%)',100), ...dpiOnly,
  ], renderAdjustedPdf),

  'pdf-verify-signatures': {
    ...single([], async ({files}, options) => {
      const { pdfDigitalSignatures } = await import('./pdf-digital-signatures.js')
      return pdfDigitalSignatures(requireFile(files), options)
    }),
    note: 'Checks embedded PKCS#7/CMS detached signatures, ByteRange cryptographic integrity, and PDF revision byte coverage against the supplied PDF locally in your browser. It does not perform OS trust-store CA validation or online revocation checks.',
  },

  'pdf-layers': single([
    select('operation','Action',['Inspect','Save layer defaults']),
    area('visibility','New visibility by layer ID (JSON object)','{}'),
  ], async ({files,...options}, runtime) => {
    const { pdfOptionalContent } = await import('./pdf-optional-content.js')
    return pdfOptionalContent(requireFile(files), options, runtime)
  }),

  'pdf-to-cbz': single([
    select('format','Page image format',['JPEG','PNG']), ...dpiOnly,
    numberField('quality','JPEG quality (%)',92), passwordField('password','Open password (optional)'),
  ], async (values, {signal} = {}) => {
    const { maxComicBytes, maxComicPages, writeComicBook } = await import('./comic-book.js')
    return withBrowserPdf(values.files, async document => {
      const indices = range(values.pages, document.numPages)
      if (indices.length > maxComicPages) throw new Error('Choose up to 250 pages per comic archive.')
      const pages = []
      const format = values.format === 'PNG' ? 'png' : 'jpg'
      const quality = format === 'jpg' ? minMax(values.quality,1,100,'JPEG quality') / 100 : undefined
      let totalBytes = 0
      for (const index of indices) {
        signal?.throwIfAborted()
        const {canvas} = await pageCanvas(document,index + 1,values.dpi)
        try {
          const blob = await rasterPageBlob(canvas,format,quality,values.dpi)
          totalBytes += blob.size
          if (totalBytes > maxComicBytes) throw new Error('The rendered pages exceed 128 MiB. Lower the resolution or select fewer pages.')
          pages.push({blob})
        } finally {
          canvas.width = 0
        }
      }
      return [{name:stem(values.files[0].name) + '.cbz', blob:await writeComicBook(pages,{signal})}]
    }, values.password)
  }),

  'cbz-to-pdf': tool([
    {name:'files',label:'Comic book archive',type:'file',accept:'.cbz,.zip,application/zip,application/vnd.comicbook+zip',multiple:false},
    select('paper','Page size',['Fit images',...papers]),
  ], async (values, options) => {
    const file = requireFile(values.files,'CBZ or ZIP')
    const { readComicPages } = await import('./comic-book.js')
    const pages = await readComicPages(file, options)
    const [download] = await pdf['images-to-pdf'].run({files:pages,paper:values.paper,orientation:'Auto',margin:0}, options)
    return [{...download,name:stem(file.name) + '.pdf'}]
  }),

  'tiff-to-pdf': tool([
    {name:'files',label:'TIFF image or multipage scan',type:'file',accept:'.tif,.tiff,image/tiff',multiple:false},
    pagesField(),
    select('paper','Size',['Fit using TIFF resolution','Fit using pixels',...papers]),
  ], async ({files,pages,paper}, {signal} = {}) => {
    const file = requireFile(files,'TIFF')
    const { openTiffPages } = await import('./tiff-pages.js')
    const { pageCount, readPages } = await openTiffPages(file,{signal})
    const output = await PDFDocument.create()
    const selected = range(pages,pageCount).map(index => index + 1)
    for await (const {imageData,width,height,dpiX,dpiY} of readPages(selected)) {
      signal?.throwIfAborted()
      const canvas = makeCanvas(width,height)
      try {
        canvas.getContext('2d').putImageData(imageData,0,0)
        const image = await output.embedPng(await (await canvasBlob(canvas)).arrayBuffer())
        const fitDpi = paper === 'Fit using TIFF resolution'
        const contentWidth = fitDpi && dpiX ? width * 72 / dpiX : width
        const contentHeight = fitDpi && dpiY ? height * 72 / dpiY : height
        const scale = Math.min(1,14400 / Math.max(contentWidth,contentHeight))
        const size = pagePaper[paper] ? [...pagePaper[paper]] : [contentWidth * scale, contentHeight * scale]
        if (pagePaper[paper] && contentWidth > contentHeight) size.reverse()
        const [pageWidth,pageHeight] = size
        const factor = Math.min(pageWidth / contentWidth,pageHeight / contentHeight)
        const drawnWidth = contentWidth * factor, drawnHeight = contentHeight * factor
        output.addPage(size).drawImage(image,{
          x:(pageWidth - drawnWidth) / 2, y:(pageHeight - drawnHeight) / 2, width:drawnWidth, height:drawnHeight,
        })
      } finally {
        canvas.width = 0
      }
    }
    signal?.throwIfAborted()
    return [{name:stem(file.name) + '.pdf',blob:new Blob([await output.save()],{type:pdfType})}]
  }),

  'images-to-pdf': tool([
    imageFile('files','Images in page order',true,true), select('paper','Page size',['Fit images',...papers]),
    select('orientation','Paper orientation',['Auto','Portrait','Landscape']), numberField('margin','Margin (pt)',0),
  ], async (values, {signal} = {}) => {
    const file = requireFile(values.files,'supported image')
    const output = await PDFDocument.create()
    const margin = validInset(values.margin,'Margin')
    for (const source of values.files) {
      signal?.throwIfAborted()
      const image = await embedImage(output,source)
      const natural = [image.width + margin * 2,image.height + margin * 2]
      const paper = [...(pagePaper[values.paper] || natural)]
      const sideways = values.orientation === 'Landscape' || values.orientation === 'Auto' && image.width > image.height
      if (pagePaper[values.paper] && sideways !== (paper[0] > paper[1])) paper.reverse()
      const [width,height] = paper
      if (width <= margin * 2 || height <= margin * 2) throw new Error('The margin leaves no room for an image.')
      const fitted = image.scaleToFit(width-margin*2,height-margin*2)
      output.addPage(paper).drawImage(image,{x:(width-fitted.width)/2,y:(height-fitted.height)/2,...fitted})
    }
    return finish(output,file,'images')
  }),

  'pdf-viewer': previewDocument('preview'),
  'pdf-presentation': previewDocument('slide'),

  'pdf-extract': edits('extracted',[pagesField('Pages to extract (example: 1, 4-6)')], (pdf,values) =>
    outputPages(pdf,selectPages(values,pdf,{defaultAll:false}))),

  'pdf-extract-odd-even': edits('extracted',[select('parity','Page numbers',['Odd','Even'])], (pdf,values) =>
    outputPages(pdf,pdf.getPageIndices().filter(i => (i % 2 === 0) === (values.parity !== 'Even')))),

  'pdf-delete-pages': removeByPages('pages-removed'),
  'pdf-delete-blank': removeByPages('ranges-removed'),
  'pdf-reorder': reordered('reordered'),
  'pdf-organizer': reordered('organized'),
  'pdf-reverse': edits('reversed',[], pdf => outputPages(pdf,pdf.getPageIndices().reverse())),

  'pdf-rotate': edits('rotated',[pagesField(),select('turn','Rotate clockwise',['90°','180°','270°'])], (pdf,values) => {
    const turn = Number.parseInt(values.turn,10) || 90
    for (const index of selectPages(values,pdf)) {
      const page = pdf.getPage(index)
      page.setRotation(degrees((page.getRotation().angle + turn) % 360))
    }
    return pdf
  }),

  'pdf-duplicate': edits('duplicated',[
    pagesField('Pages to duplicate (example: 2, 4-6)'),numberField('copies','Extra copies of each selected page',1),
  ], (pdf,values) => {
    const selected = new Set(selectPages(values,pdf,{defaultAll:false}))
    const copies = Math.trunc(minMax(values.copies,1,50,'Extra copies'))
    return outputPages(pdf,pdf.getPageIndices().flatMap(index => Array(selected.has(index) ? copies+1 : 1).fill(index)))
  }),

  'pdf-studio': single([
    ...editorFields, select('style','Annotation',['Text','Highlight','Underline','Line','Rectangle','Comment']),
    area('redact','Securely redact matching text (optional)'),
    numberField('redactDpi','Redaction DPI',144),
  ], async values => {
    const edited = await redactEditor(await readPdf(values.files),values)
    return Array.isArray(edited) ? edited : finish(edited,values.files[0],'studio')
  }),

  'pdf-editor': single([
    ...editorFields, area('redact','Securely redact matching text (optional)'),
    numberField('redactDpi','Redaction DPI',144),
  ], async values => {
    const edited = await redactEditor(await readPdf(values.files),values)
    return Array.isArray(edited) ? edited : finish(edited,values.files[0],'edited')
  }),

  'pdf-sign': edits('signed',[
    textField('signature','Type your signature'),imageFile('image','Or upload a drawn signature (optional)'), ...drawingFields,
  ], async (pdf,values) => {
    if (!values.signature?.trim() && !values.image?.length) throw new Error('Type a signature or choose a signature image.')
    return drawEdits(pdf,values)
  }),

  'pdf-annotate': edits('annotated',[
    select('style','Annotation',['Text','Highlight','Underline','Line','Rectangle','Comment']),
    area('message','Text or comment'), ...drawingFields,
  ], drawEdits),

  'pdf-redact': single([
    pagesField(),area('search','Text to remove (one phrase per line)'),...coordinates,
    numberField('dpi','Flattened resolution (DPI)',144),passwordField('password','Open password (optional)'),
  ], makeRedacted),

  'pdf-to-text': browserTool([pagesField(), passwordField('password','Open password (optional)')], async (document,values) => {
    const content = await extractText(document, range(values.pages,document.numPages))
    const text = content.join('\n\n')
    if (!text.trim()) return 'This PDF contains no selectable text on the chosen pages.'
    return [result(`${stem(values.files[0].name)}.txt`,text,'text/plain;charset=utf-8',{text})]
  }),
  'pdf-to-markdown': browserTool([pagesField(), passwordField('password','Open password (optional)')], async (document, values) => {
    const indices = range(values.pages, document.numPages)
    const content = await extractText(document, indices)
    if (!content.some(text => text.trim())) throw new Error('The selected pages contain no selectable text.')
    const escape = text => text.replace(/[<>&]/g, character => ({'<':'&lt;', '>':'&gt;', '&':'&amp;'})[character])
      .replace(/[\\!#*+.[\]_~|>\x60-]/g, '\\$&')
    const text = content.map((page, index) => '## Page ' + (indices[index] + 1) + '\n\n' + escape(page)).join('\n\n')
    return [result(stem(values.files[0].name) + '.md', text + '\n', 'text/markdown', {text})]
  }),
  'pdf-to-docx': browserTool([pagesField(), passwordField('password','Open password (optional)')], async (document, values) => {
    const indices = range(values.pages, document.numPages)
    const content = await extractText(document, indices)
    if (!content.some(text => text.trim())) throw new Error('The selected pages contain no selectable text. Use PDF OCR to Text for scans.')
    const {Document, Packer, Paragraph} = await import('docx')
    const children = content.flatMap((page, index) => page.split(/\r?\n/).map((text, line) =>
      new Paragraph({text, pageBreakBefore:index > 0 && line === 0})))
    const blob = await Packer.toBlob(new Document({sections:[{children}]}))
    return [{name:stem(values.files[0].name) + '.docx', blob}]
  }),
  'pdf-to-csv': browserTool(tableFields, async (document, values, pdfjs) => {
    const [{default:Papa}, sheets] = await Promise.all([
      import('papaparse'), extractPdfTables(document,pdfjs,range(values.pages,document.numPages),values),
    ])
    return sheets.map(({sheet,data}) => {
      const text = Papa.unparse(data)
      return result(stem(values.files[0].name) + '-' + sheet.toLowerCase().replace(' ','-') + '.csv',text,'text/csv',{text})
    })
  }),
  'pdf-to-xlsx': browserTool(tableFields, async (document, values, pdfjs) => [
    await makeWorkbooks(await extractPdfTables(document,pdfjs,range(values.pages,document.numPages),values),stem(values.files[0].name)),
  ]),
  'xlsx-to-pdf': tool([workbookFile,textField('sheet','Exact sheet name (blank = first sheet)'),...documentFields], async values => {
    const workbook = await openWorkbook(values.files)
    const {sheet,data} = chooseSheet(workbook,values.sheet)
    const value = cell => cell instanceof Date ? cell.toISOString() : cell == null ? '' : String(cell).replace(/\r\n?|\n/g,' / ')
    const cells = data.map(row => row.map(value))
    if (!cells.some(row => row.some(cell => cell.trim()))) throw new Error('The selected sheet contains no values.')
    const rows = cells.map(row => row.join('   |   '))
    return wrapAndDrawPdf(values,sheet + '\n\n' + rows.join('\n'),stem(values.files[0].name) + '-sheet')
  }),
  'pdf-to-pptx': browserTool([pagesField(), passwordField('password','Open password (optional)')], async (document, values) => {
    const {default:PptxGenJS} = await import('pptxgenjs')
    const presentation = new PptxGenJS()
    presentation.layout = 'LAYOUT_WIDE'
    const slideWidth = 13.333333, slideHeight = 7.5
    for (const index of range(values.pages, document.numPages)) {
      const { canvas } = await pageCanvas(document, index + 1, 120)
      try {
        const factor = Math.min(slideWidth / canvas.width, slideHeight / canvas.height)
        const w = canvas.width * factor, h = canvas.height * factor
        presentation.addSlide().addImage({
          data:canvas.toDataURL('image/png'), w, h, x:(slideWidth - w) / 2, y:(slideHeight - h) / 2,
          altText:'PDF page ' + (index + 1),
        })
      } finally {
        canvas.width = canvas.height = 0
      }
    }
    const blob = await presentation.write({outputType:'blob', compression:true})
    return [result(stem(values.files[0].name) + '.pptx', blob, 'application/vnd.openxmlformats-officedocument.presentationml.presentation')]
  }),
  'pdf-ocr-to-text': single([pagesField(), passwordField('password','Open password (optional)')], async (values, {signal} = {}) => {
    const {withOcr} = await import('./ocr.js')
    return withBrowserPdf(values.files, document => withOcr(signal, async worker => {
      const indices = range(values.pages, document.numPages)
      const pages = []
      for (const index of indices) {
        signal?.throwIfAborted()
        const {canvas} = await pageCanvas(document, index + 1, 180)
        try {
          const {data} = await worker.recognize(canvas)
          pages.push({page:index + 1, text:data.text.trim()})
        } finally {
          canvas.width = canvas.height = 0
        }
      }
      if (!pages.some(page => page.text)) throw new Error('No text was recognized on the selected pages.')
      const text = pages.map(page => 'Page ' + page.page + '\n' + page.text).join('\n\n')
      return [result(stem(values.files[0].name) + '-ocr.txt', text + '\n', 'text/plain', {text})]
    }), values.password)
  }),
  'pdf-ocr-searchable': single([pagesField(), checkbox('skipText','Skip pages with selectable text',true)], async (values, {signal} = {}) => {
    const pdf = await readPdf(values.files)
    const font = await pdf.embedFont(StandardFonts.Helvetica)
    const {withOcr} = await import('./ocr.js')
    return withBrowserPdf(values.files, document => withOcr(signal, async worker => {
      const indices = range(values.pages, document.numPages)
      let total = 0, processed = 0
      for (const index of indices) {
        signal?.throwIfAborted()
        if (values.skipText && (await extractText(document, [index]))[0]) continue
        const {canvas, viewport} = await pageCanvas(document, index + 1, 180)
        try {
          const {data} = await worker.recognize(canvas, {}, {blocks:true, text:true})
          const added = addOcrLayer(pdf.getPage(index), viewport, font, data.blocks)
          total += added
          if (added) processed++
        } finally {
          canvas.width = canvas.height = 0
        }
      }
      if (!total) throw new Error('No new searchable text was found on the selected pages.')
      const text = total + ' words added across ' + processed + ' pages.'
      return [result(stem(values.files[0].name) + '-searchable.pdf', await pdf.save(), pdfType, {text})]
    }))
  }),

  'pdf-repair': single([], async values => {
    try {
      return await checkPdfResult(values, [], 'repaired')
    } catch (originalError) {
      try {
        const pdf = await readPdf(values.files)
        if (pdf.getPageCount() === 0) throw new Error('No recoverable PDF pages found.')
        return await finish(pdf, requireFile(values.files), 'repaired')
      } catch {
        throw originalError
      }
    }
  }),
  'pdf-linearize': single([], values => checkPdfResult(values, ['--linearize'], 'fast-web')),
  'pdf-add-blank-page': edits('with-blank-pages', [
    numberField('position', 'Insert before page (0 = append)', 0),
    numberField('count', 'Number of blank pages', 1),
    select('paper', 'Blank page size', ['Match nearby page', ...papers]),
  ], (pdf, values) => {
    const position = minMax(values.position, 0, pdf.getPageCount(), 'Insertion position')
    const count = minMax(values.count, 1, 200, 'Blank pages')
    if (!Number.isInteger(position) || !Number.isInteger(count)) throw new Error('Enter whole numbers for position and page count.')
    const index = position === 0 ? pdf.getPageCount() : position - 1
    const neighbor = pdf.getPage(Math.min(index, pdf.getPageCount() - 1))
    const { width, height } = neighbor.getSize()
    const size = values.paper === 'Match nearby page' ? [width, height] : pagePaper[values.paper]
    for (let offset = 0; offset < count; offset++) {
      const page = pdf.insertPage(index + offset, size)
      if (values.paper === 'Match nearby page') page.setRotation(neighbor.getRotation())
    }
  }),
  'pdf-page-labels': edits('page-labels', [
    select('style','Numbering style',['Decimal','Uppercase Roman','Lowercase Roman','Uppercase letters','Lowercase letters','Prefix only']),
    textField('prefix','Label prefix'), numberField('start','First number',1),
  ], (pdf, values) => {
    const style = {'Decimal':'D','Uppercase Roman':'R','Lowercase Roman':'r','Uppercase letters':'A','Lowercase letters':'a'}[values.style]
    const start = style ? minMax(values.start, 1, 1000000, 'First number') : 1
    if (!Number.isInteger(start)) throw new Error('Enter a whole number for the first label.')
    if (!style && !values.prefix) throw new Error('Enter a prefix without numbering.')
    const label = pdf.context.obj({})
    if (style) {
      label.set(matchName('S'), matchName(style))
      label.set(matchName('St'), pdf.context.obj(start))
    }
    if (values.prefix) label.set(matchName('P'), PDFHexString.fromText(values.prefix))
    pdf.catalog.set(matchName('PageLabels'), pdf.context.obj({Nums:[0,label]}))
  }),
  'pdf-attach-files': edits('with-attachments', [
    {name:'attachments', label:'Files to embed', type:'file', multiple:true},
  ], async (pdf, values) => {
    if (!values.attachments.length) throw new Error('Choose at least one attachment.')
    const existing = await withBrowserPdf(values.files, document => attachments(document, false))
    const names = new Set(existing.map(item => item.name))
    flattenAttachmentTree(pdf)
    for (const file of values.attachments) {
      const name = file.name.replace(/[/\\]/g, '_')
      if (!name || names.has(name)) throw new Error('Attachment names must be distinct. Rename ' + file.name + ' and try again.')
      names.add(name)
      await pdf.attach(await file.arrayBuffer(), name, {mimeType:file.type || 'application/octet-stream'})
    }
    await pdf.flush()
    flattenAttachmentTree(pdf)
  }),
  'pdf-export-annotations': browserTool([pagesField(), passwordField('password','Open password (optional)')], async (document, values) => {
    const indices = range(values.pages, document.numPages)
    const entries = []
    for (const index of indices) {
      const page = await document.getPage(index + 1)
      for (const annotation of await page.getAnnotations()) {
        entries.push({
          page: index + 1, type: annotation.subtype, rectangle: annotation.rect,
          author: annotation.titleObj?.str, text: annotation.contentsObj?.str,
          url: annotation.url, destination: annotation.dest,
        })
      }
    }
    const text = JSON.stringify(entries, null, 2)
    return [result(stem(values.files[0].name) + '-annotations.json', text, 'application/json', {text})]
  }),

  'pdf-inspector': single([
    select('mode','Action',['Inspect','Update metadata']),textField('title','Title'),
    textField('author','Author'),textField('subject','Subject'),textField('keywords','Keywords (comma-separated)'),
    textField('creator','Creator'),textField('producer','Producer'),textField('language','Language (BCP 47)'),
    {...textField('creationDate','Creation date (YYYY-MM-DD or ISO timestamp)'),placeholder:'2025-01-15T12:30:00Z'},
    {...textField('modificationDate','Modification date (YYYY-MM-DD or ISO timestamp)'),placeholder:'2025-02-20T09:00:00-05:00'},
  ], async values => {
    const file = requireFile(values.files)
    const pdf = await readPdf([file])
    if (values.mode === 'Update metadata') {
      const creationDate = parseMetadataDate(values.creationDate, 'creation date')
      const modificationDate = parseMetadataDate(values.modificationDate, 'modification date')
      const setters = {title:'setTitle',author:'setAuthor',subject:'setSubject',creator:'setCreator',producer:'setProducer',language:'setLanguage'}
      for (const [key,set] of Object.entries(setters)) if (values[key]) pdf[set](values[key])
      if (values.keywords) pdf.setKeywords(values.keywords.split(',').map(value=>value.trim()))
      if (creationDate) pdf.setCreationDate(creationDate)
      if (modificationDate) pdf.setModificationDate(modificationDate)
      const output = await pdf.save({addDefaultPage:false, updateFieldAppearances:false})
      return [result(`${stem(file.name)}-metadata.pdf`, output)]
    }
    const info = {
      title:pdf.getTitle(), author:pdf.getAuthor(), subject:pdf.getSubject(), keywords:pdf.getKeywords(),
      creator:pdf.getCreator(), producer:pdf.getProducer(), creationDate:pdf.getCreationDate(),
      modificationDate:pdf.getModificationDate(), language:pdf.catalog.get(matchName('Lang'))?.decodeText?.(),
      pages:pdf.getPageCount(), bytes:file.size,
    }
    const text = Object.entries(info).map(([field,value]) => `${field}: ${value instanceof Date ? value.toISOString() : value ?? '(empty)'}`).join('\n')
    return [result(`${stem(file.name)}-metadata.json`,JSON.stringify(info,null,2),'application/json',{text})]
  }),

  'pdf-remove-metadata': edits('metadata-removed',[], scrubMetadata),

  'pdf-size-analyzer': single([], async ({files}) => {
    const file = requireFile(files)
    const pdf = await readPdf(files)
    const {streams} = inspectRaw(pdf)
    const rows = Object.entries(streams).sort((a,b) => b[1]-a[1])
    const used = rows.reduce((total,[,bytes])=>total+bytes,0)
    rows.push(['Other objects and overhead',Math.max(0,file.size-used)])
    return [
      `File size: ${bytesLabel(file.size)}`,
      `Pages: ${pdf.getPageCount()}`,
      '',
      ...rows.map(([name,bytes])=>`${name.replace(/^\//,'')}: ${bytesLabel(bytes)} · ${(bytes/file.size*100).toFixed(1)}%`),
    ].join('\n')
  }),

  'pdf-watermark': edits('watermarked',[
    textField('message','Watermark text'),pagesField(),select('position','Position',positions,'Center'),
    numberField('size','Font size (pt)',48),numberField('angle','Counterclockwise angle',38),
    numberField('opacity','Opacity (%)',24),colorField('color','Color','#475569'),
  ], (pdf,values) => drawStamps(pdf,values,()=>whenTextMissing(values.message,'watermark text'))),

  'pdf-page-numbers': edits('numbered',[
    textField('message','Format ({n} = number, {total} = total)','{n}'),
    numberField('start','Start at',1), ...stampFields,
  ], (pdf,values) => drawStamps(pdf,values,(_,index)=>values.message.replaceAll('{n}',Number(values.start)+index).replaceAll('{total}',pdf.getPageCount()))),

  'pdf-header-footer': edits('header-and-footer',[
    textField('header','Header ({file}, {date}, {n}, {total})'),
    textField('footer','Footer ({file}, {date}, {n}, {total})','{n} / {total}'),dateField,
    pagesField(),select('align','Alignment',['center','left','right']),numberField('size','Font size (pt)',11),colorField('color','Color','#29364a'),
  ], async (pdf,values) => {
    const stamp = template => index => String(template || '').replaceAll('{file}',values.files[0].name).replaceAll('{date}',values.date)
      .replaceAll('{n}',index + 1).replaceAll('{total}',pdf.getPageCount())
    await drawStamps(pdf,{...values,position:`Top ${values.align}`},stamp(values.header))
    await drawStamps(pdf,{...values,position:`Bottom ${values.align}`},stamp(values.footer))
  }),

  'pdf-add-date': edits('dated',[dateField,...stampFields], (pdf,values) => {
    const date = Date.parse(values.date)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date || '') || !Number.isFinite(date) || new Date(date).toISOString().slice(0,10) !== values.date) {
      throw new Error('Enter a real date using YYYY-MM-DD.')
    }
    return drawStamps(pdf,values,()=>values.date)
  }),

  'pdf-bates': edits('bates',[
    textField('prefix','Prefix','ACME-'),textField('suffix','Suffix'),numberField('start','Start at',1),
    numberField('digits','Minimum digits',6),...stampFields,
  ], (pdf,values) => {
    const digits = Math.trunc(minMax(values.digits,1,20,'Digits'))
    return drawStamps(pdf,values,(_,index)=>`${values.prefix}${pad(Number(values.start)+index,digits)}${values.suffix}`)
  }),

  'pdf-flatten': edits('flattened',[], pdf => {
    pdf.getForm().flatten()
    return pdf
  }),

  'pdf-images': browserTool([pagesField()], extractEmbeddedImages),

  'pdf-screenshot': browserTool([
    numberField('page','Page number',1), ...coordinates, numberField('dpi','Resolution (DPI)',192),
  ], async (document,values) => {
    const index = Math.trunc(minMax(values.page,1,document.numPages,'Page number'))
    const {canvas,viewport} = await pageCanvas(document,index,values.dpi)
    const {x,y,width,height} = region(values,canvas,viewport.scale)
    const output = makeCanvas(width,height)
    output.getContext('2d').drawImage(canvas,x,y,width,height,0,0,width,height)
    return [{name:`${stem(values.files[0].name)}-capture.png`,blob:await canvasBlob(output)}]
  }),

  'pdf-compare': single([
    pdfFile('other','Second PDF'),pagesField(),
    select('mode','Comparison',['Side by side','Overlay','Difference','Blink frames']),
    numberField('dpi','Comparison resolution (DPI)',96),
  ], comparePdfs),

  'pdf-structure': browserTool([passwordField('password','Open password (optional)')], async (document,values) => {
    const {info,metadata} = await document.getMetadata()
    const links = await attachments(document, false)
    const markInfo = await document.getMarkInfo()
    const permissions = await document.getPermissions()
    const outline = await document.getOutline()
    const data = {
      ...info, pages:document.numPages, files:links,
      markInfo, permissions:[...permissions || []], bookmarks:outline?.length || 0,
      embeddedMetadata: metadata?.getRaw() || '',
    }
    if (!values.password) {
      const raw = inspectRaw(await readPdf(values.files))
      data.fonts = raw.fonts
      data.colorSpaces = [...raw.colorSpaces]
      data.subtypes = raw.subtypeCounts
    }
    const text = JSON.stringify(data,null,2)
    return [result(`${stem(values.files[0].name)}-structure.json`,text,'application/json',{text})]
  }),

  'pdf-page-counter': browserTool([passwordField('password','Open password (optional)')], async document => {
    const summary = new Map()
    for (let index=1; index<=document.numPages; index++) {
      const page = await document.getPage(index)
      const {width,height} = page.getViewport({scale:1})
      const type = formatDimensions(width,height)
      summary.set(type,(summary.get(type)||0)+1)
    }
    return [`${document.numPages} page${document.numPages===1?'':'s'}`, '', ...Array.from(summary,([name,count])=>`${count} × ${name}`)].join('\n')
  }),

  'pdf-page-dimensions': single([pagesField()], async values => {
    const pdf = await readPdf(values.files)
    return selectPages(values,pdf).map(index => {
      const page = pdf.getPage(index)
      const {width,height} = page.getSize()
      const rotate = (page.getRotation().angle % 360 + 360) % 360
      const visual = [90,270].includes(rotate) ? [height,width] : [width,height]
      const boxes = ['Media','Crop','Bleed','Trim','Art'].map(name => {
        const box = page[`get${name}Box`]()
        return `  ${name}Box [${[box.x,box.y,box.x+box.width,box.y+box.height].map(n=>n.toFixed(2)).join(', ')}]`
      })
      return [`Page ${index+1} · ${formatDimensions(...visual)} · Rotation ${rotate}°`,...boxes].join('\n')
    }).join('\n\n')
  }),

  'pdf-version': browserTool([passwordField('password','Open password (optional)')], async (document,values) => {
    const file = requireFile(values.files)
    const {info} = await document.getMetadata()
    const marks = await document.getMarkInfo()
    const header = new TextDecoder().decode(await file.slice(0,Math.min(file.size,2500)).arrayBuffer())
    return [
      `PDF version: ${info.PDFFormatVersion || header.match(/%PDF-([\d.]+)/)?.[1] || 'Unknown'}`,
      `Encrypted: ${info.EncryptFilterName || (/\/Encrypt\b/.test(new TextDecoder().decode(await file.slice(-Math.min(file.size,16384)).arrayBuffer())) ? 'Yes' : 'No')}`,
      `Tagged: ${marks?.Marked ? 'Yes' : 'No'}`,`Fast web view: ${/\/Linearized\s+\d/.test(header)?'Yes':'No'}`,
      `Pages: ${document.numPages}`,
    ].join('\n')
  }),

  'pdf-fonts': single([], async ({files}) => {
    const {fonts} = inspectRaw(await readPdf(files))
    return fonts.length ? fonts.map(font => `${font.name}   ${font.subtype.slice(1)} · ${font.embedded?'embedded':'font substitution'} · ${font.object}`).join('\n')
      : 'No fonts found in the document.'
  }),

  'pdf-attachments': browserTool([passwordField('password','Open password (optional)')], async document => {
    const output = await attachments(document)
    return output.length ? output : 'No embedded file attachments found.'
  }),

  'pdf-color-space': browserTool([], async (document,values) => {
    const {colorSpaces} = inspectRaw(await readPdf(values.files))
    const totals = new Map()
    for (let pageNum=1; pageNum<=document.numPages; pageNum++) {
      const annotations = await (await document.getPage(pageNum)).getAnnotations()
      for (const {subtype} of annotations) totals.set(subtype,(totals.get(subtype)||0)+1)
    }
    return [
      'Image and resource color spaces', ...[...colorSpaces].map(space=>`  ${space}`),
      ...(!colorSpaces.size?['  No named resource color spaces found.']:[]), '',
      'Annotation types', ...Array.from(totals,([type,count])=>`  ${type}: ${count}`),
      ...(!totals.size?['  No annotations.']:[]),
    ].join('\n')
  }),

  'text-to-pdf': tool([area('text','Plain text'),...documentFields], values => wrapAndDrawPdf(values,values.text,'text')),

  'markdown-to-pdf': tool([area('text','Markdown'),...documentFields], values =>
    wrapAndDrawPdf(values,plainHTML(markdown.render(values.text || '')),'markdown')),

  'html-to-pdf': tool([
    area('text','HTML'),{name:'files',label:'Or upload HTML (optional)',type:'file',accept:'.html,.htm,text/html',required:false},...documentFields,
  ], async values => wrapAndDrawPdf(values,plainHTML(values.files?.[0] ? await values.files[0].text() : values.text || ''),'html')),

  'docx-to-pdf': tool([{name:'files',label:'Word document',type:'file',accept:'.docx'},...documentFields], async values => {
    const file = requireFile(values.files,'DOCX')
    const mammoth = await import('mammoth')
    const conversion = await mammoth.convertToHtml({
      arrayBuffer:await file.arrayBuffer(),
    }, {ignoreEmptyParagraphs:false, externalFileAccess:false})
    return wrapAndDrawPdf(values,plainHTML(conversion.value),stem(file.name))
  }),

  'pptx-to-pdf': tool([{name:'files',label:'PowerPoint slides',type:'file',accept:'.pptx'}],renderOfficeSlides),

  'pdf-word-counter': browserTool([pagesField()], async (document,values) => {
    const indices = range(values.pages,document.numPages)
    const text = await extractText(document,indices)
    const segmenter = new Intl.Segmenter(undefined,{granularity:'word'})
    const counters = text.map(value => ({
      words:[...segmenter.segment(value)].filter(word=>word.isWordLike).length,
      chars:[...value].length,
    }))
    const words = counters.reduce((total,value)=>total+value.words,0)
    const chars = counters.reduce((total,value)=>total+value.chars,0)
    return [
      `Words: ${words}`,`Characters: ${chars}`,`Reading time at 200 words/min: ${(words/200).toFixed(1)} min`,'',
      ...counters.map(({words,chars},index)=>`Page ${indices[index]+1}: ${words} words · ${chars} characters`),
    ].join('\n')
  }),

  'pdf-to-html': browserTool([pagesField()], async (document,values) => {
    const indices = range(values.pages,document.numPages)
    const pages = await extractText(document,indices)
    const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
    const title = escape(stem(values.files[0].name))
    const sections = pages.map((text,index) =>
      `  <section aria-label="Page ${indices[index]+1}">\n    ${text.split(/\n+/).map(line=>`<p>${escape(line)}</p>`).join('\n    ')}\n  </section>`)
    const html = `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>${title}</title>\n</head>\n<body>\n${sections.join('\n')}\n</body>\n</html>\n`
    return [result(`${stem(values.files[0].name)}.html`,html,'text/html;charset=utf-8',{text:html})]
  }),

  'pdf-n-up': edits('n-up',[
    select('count','Pages per sheet',['2','4','6','9','16']),select('paper','Paper size',papers),
    select('orientation','Paper orientation',['Portrait','Landscape'],'Landscape'),numberField('margin','Margin (pt)',20),numberField('gap','Gap (pt)',12),
  ], async (pdf,values) => {
    const perPage = Number(values.count) || 2
    const columns = {2:2,4:2,6:3,9:3,16:4}[perPage]
    const rows = perPage / columns
    let size = pagePaper[values.paper] || pagePaper.A4
    if (values.orientation === 'Landscape') size = [size[1],size[0]]
    const output = await PDFDocument.create()
    const indices = pdf.getPageIndices()
    for (let i=0; i<indices.length; i+=perPage) {
      await placePages(pdf,output,indices.slice(i,i+perPage),size,columns,rows,validInset(values.margin,'Margin'),validInset(values.gap,'Gap'))
    }
    return output
  }),

  'pdf-booklet': edits('booklet',[
    select('paper','Paper size',papers,'A4'),numberField('margin','Margin (pt)',12),numberField('gap','Center gap (pt)',8),
  ], async (pdf,values) => {
    const output = await PDFDocument.create()
    const [width,height] = pagePaper[values.paper] || pagePaper.A4
    const size = [height,width]
    const indices = pdf.getPageIndices()
    while (indices.length % 4) indices.push(null)
    for (let sheet=0; sheet<indices.length/4; sheet++) {
      const i = sheet*2
      await placePages(pdf,output,[indices[indices.length-1-i],indices[i]],size,2,1,validInset(values.margin,'Margin'),validInset(values.gap,'Gap'))
      await placePages(pdf,output,[indices[i+1],indices[indices.length-2-i]],size,2,1,validInset(values.margin,'Margin'),validInset(values.gap,'Gap'))
    }
    return output
  }),

  'pdf-crop': edits('cropped',[
    pagesField(),...marginFields,checkbox('auto','Detect white margins automatically'),numberField('padding','Automatic margin padding (pt)',8),
  ], async (pdf,values) => {
    const indices = selectPages(values,pdf)
    const crop = (index,margins) => {
      const page = pdf.getPage(index)
      const {x,y,width,height} = page.getCropBox()
      const newWidth = width-margins.left-margins.right
      const newHeight = height-margins.top-margins.bottom
      if (newWidth <= 0 || newHeight <= 0) throw new Error(`The margins leave no visible area on page ${index+1}.`)
      page.setCropBox(x+margins.left,y+margins.bottom,newWidth,newHeight)
    }
    if (values.auto) {
      await withBrowserPdf(values.files,async original => {
        for (const index of indices) {
          const {page,canvas} = await pageCanvas(original,index + 1,72)
          const foreground = findForeground(canvas)
          if (!foreground) continue
          const padding = validInset(values.padding,'Padding')
          const margins = [
            foreground.left,foreground.top,canvas.width-foreground.right-1,canvas.height-foreground.bottom-1,
          ].map(px=>Math.max(0,px-padding))
          const shift = Math.round(((page.rotate % 360 + 360) % 360) / 90)
          crop(index,Object.fromEntries(['left','top','right','bottom'].map((key,i)=>[key,margins[(i+shift)%4]])))
        }
      })
    } else {
      const margins = Object.fromEntries(['left','right','top','bottom'].map(key=>[key,validInset(values[key],key)]))
      for (const index of indices) crop(index,margins)
    }
    return pdf
  }),

  'pdf-resize': edits('resized',[
    pagesField(),select('paper','Paper size',papers),
    select('orientation','Orientation',['Auto','Portrait','Landscape']),numberField('margin','Margin (pt)',0),
  ], async (pdf,values) => {
    const output = await PDFDocument.create()
    const selected = new Set(selectPages(values,pdf))
    const margin = validInset(values.margin,'Margin')
    for (const index of pdf.getPageIndices()) {
      if (!selected.has(index)) {
        const [copy] = await output.copyPages(pdf,[index])
        output.addPage(copy)
        continue
      }
      const page = pdf.getPage(index)
      const {width,height} = page.getSize()
      const rotated = Math.abs(page.getRotation().angle) % 180 === 90
      const landscape = values.orientation === 'Landscape' || values.orientation === 'Auto' && (rotated ? height > width : width > height)
      const [w,h] = pagePaper[values.paper] || pagePaper.A4
      await placePages(pdf,output,[index],landscape?[h,w]:[w,h],1,1,margin,0)
    }
    return output
  }),

  'pdf-margins': edits('margins',[pagesField(),...marginFields], (pdf,values) => {
    const left = validInset(values.left,'Left')
    const right = validInset(values.right,'Right')
    const top = validInset(values.top,'Top')
    const bottom = validInset(values.bottom,'Bottom')
    for (const index of selectPages(values,pdf)) {
      const page = pdf.getPage(index)
      const box = page.getMediaBox()
      page.setMediaBox(box.x-left,box.y-bottom,box.width+left+right,box.height+top+bottom)
      page.setCropBox(box.x-left,box.y-bottom,box.width+left+right,box.height+top+bottom)
    }
    return pdf
  }),

  'pdf-interleave': single([pdfFile('other','Back scans PDF'),checkbox('reverse','Reverse back scans before interleaving',true)], async values => {
    const front = await readPdf(values.files)
    const back = await readPdf(values.other)
    const output = await PDFDocument.create()
    const fronts = await output.copyPages(front,front.getPageIndices())
    const backs = await output.copyPages(back,values.reverse?back.getPageIndices().reverse():back.getPageIndices())
    interleave(fronts,backs).forEach(page => output.addPage(page))
    return [result('interleaved.pdf',await output.save())]
  }),
  'pdf-duplex-collate': edits('collated', [
    checkbox('reverse','Reverse back scans before interleaving',true),
  ], (pdf, values) => {
    const indices = pdf.getPageIndices()
    if (indices.length < 2) throw new Error('Choose a PDF with at least two scanned pages.')
    const middle = Math.ceil(indices.length / 2)
    const backs = indices.slice(middle)
    return outputPages(pdf, interleave(indices.slice(0, middle), values.reverse ? backs.reverse() : backs))
  }),
  'pdf-form-filler': single([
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
    if (values.flatten) form.flatten({updateFieldAppearances:false})
    return finish(pdf,file,values.flatten ? 'filled-flattened' : 'filled')
  }),
  'pdf-form-creator': edits('form-fields',[
    area('fields','JSON array with name, type, page, x, y, width and height',
      '[{"name":"Sample name","type":"text","page":1,"x":90,"y":100,"width":200,"height":24}]'),
  ], (pdf,values) => createFields(pdf,JSON.parse(values.fields))),
  'pdf-bookmarks-export': browserTool([passwordField('password','Open password (optional)')], async (document, values) => {
    const text = JSON.stringify(await readBookmarks(document),null,2)
    return [result(stem(values.files[0].name) + '-bookmarks.json',text,'application/json',{text})]
  }),
  'pdf-bookmarks-editor': edits('bookmarks',[
    area('bookmarks','Bookmark titles, pages or URLs, and optional children as JSON',
      '[{"title":"Start","page":1}]'),
  ], (pdf,values) => writeBookmarks(pdf, JSON.parse(values.bookmarks))),
  'pdf-remove-annotations': edits('annotations-removed',[
    pagesField(),select('types','Remove annotation types',['Markup','Links','Markup and links']),
  ], (pdf,values) => {
    const markup = new Set(['/Text','/FreeText','/Line','/Square','/Circle','/Polygon','/PolyLine','/Highlight','/Underline',
      '/Squiggly','/StrikeOut','/Stamp','/Caret','/Ink','/Popup','/FileAttachment','/Sound','/Redact'])
    const removes = subtype => subtype === '/Link' ? values.types !== 'Markup' : values.types !== 'Links' && markup.has(subtype)
    for (const index of selectPages(values,pdf)) {
      const annotations = pdf.getPage(index).node.Annots()
      if (!annotations) continue
      for (let position = annotations.size()-1; position >= 0; position--) {
        const annotation = annotations.lookupMaybe(position,PDFDict)
        if (removes(annotation?.get(matchName('Subtype'))?.toString())) annotations.remove(position)
      }
    }
  }),
  'pdf-split-by-bookmark': single([], async ({files}) => {
    const source = await readPdf(files)
    const outline = await withBrowserPdf(files, document => readBookmarks(document,false))
    const boundaries = new Map()
    for (const {title,page} of outline) if (page !== null && !boundaries.has(page - 1)) boundaries.set(page - 1,title)
    if (!boundaries.size) throw new Error('This PDF has no top-level bookmarks pointing to pages.')
    if (!boundaries.has(0)) boundaries.set(0,'introduction')
    const starts = [...boundaries.keys()].sort((a,b) => a-b)
    const contents = {}
    for (const [index,start] of starts.entries()) {
      const end = starts[index + 1] ?? source.getPageCount()
      const chapter = boundaries.get(start).replace(/[\x00-\x1f<>:"/\\|?*]+/g,'-').trim().replace(/^\.+|\.+$/g,'').slice(0,80) || 'section'
      const output = await outputPages(source, Array.from({length:end-start},(_,i)=>start+i))
      contents[String(index + 1).padStart(3,'0') + '-' + chapter + '.pdf'] = await output.save()
    }
    return [result(stem(files[0].name) + '-bookmarks.zip', zipSync(contents,{level:0}), 'application/zip')]
  }),
}
