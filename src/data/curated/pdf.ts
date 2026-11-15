import type { ManualToolContent } from "../tool-manual-content";

// Hand-written page content for PDF tools, each entry checked against the
// tool component.
export const PDF_CONTENT: Record<string, ManualToolContent> = {
	"pdf-compressor": {
		whatItIs: `This compressor shrinks a PDF by redrawing it. Each page is rendered by PDF.js onto an off-screen canvas, the canvas is saved as a JPEG at the quality you pick, and pdf-lib stitches those JPEGs into a brand-new document. Nothing about the original file structure survives except the look of each page, which is why the method works so well on scans and photo-heavy decks and so badly on documents that are mostly typed text.

## What the presets actually change

Two numbers drive the result: JPEG quality and a resolution factor applied to the page.

- Low (High Quality): JPEG quality 85%, resolution factor 100%.
- Recommended: quality 70%, resolution factor 75%.
- Extreme (Lower Quality): quality 40%, resolution factor 50%.
- Custom Settings: two sliders, Image Compression from 10% to 100% and Resolution Downscale from 20% to 100%, both in 5% steps.

The resolution factor also changes the page dimensions written into the new file. An A4 page is 595 x 842 points. At Recommended it is rendered as a 446 x 632 pixel image and placed on a 446 x 632 point page, so the PDF opens as a slightly smaller sheet. Printers set to "fit to page" scale it back up; if you need the exact original paper size, use Low or a custom factor of 100%.

## When it helps and when it does not

Rasterising pays off when the original carries heavy images: phone-camera scans, brochures exported at print resolution, slide decks with full-bleed photos. A 12-page scan made of 3000-pixel-wide photographs is replaced by twelve JPEGs that are each a few hundred pixels across, which usually cuts the file by a large margin.

It works against you on text PDFs. A 40-page report produced by Word may be only 300 KB because its text is stored as compact font instructions. Turning every page into a picture can make that file bigger, and the result bar then shows "Already Optimized" instead of a percentage saved. You can still download it, but there is no reason to.

Because the output is pictures of pages, the compressed file loses things you may rely on:

- Text can no longer be selected, searched or copied, and screen readers cannot read it.
- Links, bookmarks, form fields, annotations and attached files are dropped.
- At 75% and below, small print (footnotes, table figures) can blur, so zoom in and check before sending.

## Privacy and processing

The PDF is read with the browser's File API and never posted anywhere. The page does fetch the PDF.js library (version 3.4.120) and its worker script from cdnjs the first time you compress, so it needs a connection for that download, but the document bytes stay in memory on your machine. Progress is shown page by page, and a long file is limited only by your device's memory, not by an upload cap. Password-protected PDFs fail with an error; remove the password first with the PDF Unlocker if you own the file.

## Picking a tool for the job

If a portal demands a file under a fixed size, try Recommended first, then Extreme. For a scanned assignment that must stay readable, Custom with 60% quality and 90% resolution is a sensible middle ground. If the document is text-heavy and only slightly too large, splitting it with the PDF Splitter or removing unused pages often beats compressing it.`,
		features: [
			"Four presets: Low (85% quality, full resolution), Recommended (70%, 75%), Extreme (40%, 50%) and Custom",
			"Custom sliders for JPEG quality (10–100%) and resolution downscale (20–100%) in 5% steps",
			"Page-by-page progress readout while each page is rendered and re-encoded",
			"Result bar compares original and new size in MB and shows the percentage saved",
			"Flags files that did not get smaller as Already Optimized instead of hiding the result",
			"Output saved as compressed-<original name>.pdf",
		],
		howToUse: {
			name: "How to compress a PDF in your browser",
			steps: [
				{ name: "Upload the PDF", text: "Click the upload area under 1. Upload PDF Document or drop a .pdf file on it. The original size appears in MB." },
				{ name: "Choose a preset", text: "Pick Low (High Quality), Recommended or Extreme (Lower Quality). Choose Custom Settings to set the two sliders yourself." },
				{ name: "Compress", text: "Press Compress & Optimize PDF. The bar shows which page is being processed out of the total." },
				{ name: "Check the result", text: "Read the New Size figure and the percentage saved. Open the file and zoom into small text before you rely on it." },
				{ name: "Download", text: "Click Download Compressed PDF. If the file grew, keep the original instead." },
			],
		},
		faqs: [
			{ question: "Why did my PDF get bigger after compressing?", answer: "The tool turns every page into a JPEG image. A text-only PDF stores letters as tiny font instructions, so replacing them with pictures can add weight. This method suits scans and image-heavy files; for text documents remove pages or split the file instead." },
			{ question: "Will I still be able to search or copy text in the compressed file?", answer: "No. Each page becomes an image, so the text layer, links, bookmarks and form fields are gone. Keep the original if you need searchable text, or run the result through OCR software afterwards." },
			{ question: "Which preset should I use to email a scanned document?", answer: "Start with Recommended (70% quality at 75% resolution). If it is still above your mail provider's attachment limit, try Extreme, then check that the smallest text is still legible." },
			{ question: "Does the page size change?", answer: "Yes, unless the resolution factor is 100%. The new page is the rendered image size in points, so an A4 page at 75% becomes a 446 x 632 point sheet. Use Low or Custom at 100% to keep the original dimensions." },
			{ question: "Is my PDF uploaded to a server?", answer: "No. The file is processed in your browser's memory. Only the PDF.js library is downloaded from cdnjs when you start, and no document data is sent with that request." },
			{ question: "Can it compress a password-protected PDF?", answer: "No. Encrypted files fail to open and an error asks you to check for a password. Unlock the file first with the password, then compress it." },
		],
		seoDescription: "Shrink scanned and image-heavy PDFs in your browser by re-rendering pages as JPEG, with Low, Recommended, Extreme or custom quality and resolution.",
	},

	"pdf-merger": {
		whatItIs: `The merger joins two or more PDF files into one, in the order you set, and lets you take only part of each file along the way. It uses pdf-lib to copy page objects from the source documents into a new one, so pages are transferred as they are: text stays selectable, vector drawings stay sharp, and embedded images are not recompressed. The combined file is called merged-document.pdf.

## How the page range box works

Every file in the merge list has its own Page range field. Leave it empty to include the whole file. Otherwise type page numbers and spans separated by commas, for example 1-3, 5. A few details matter:

- Pages are added in the order you type them. Entering 5, 1-3 produces page 5 followed by pages 1, 2 and 3.
- A page listed twice in the same box is included once. To repeat a page, add the same file a second time.
- Numbers outside the document are ignored silently, so 1-50 on a 12-page file simply takes all 12 pages.
- If nothing valid remains, that file contributes no pages at all.

The page count shown next to each file (for example 2.41 MB · 18 pages) helps you write the range without opening the PDF elsewhere.

## A worked example

Say you are assembling a job application: a 2-page cover letter, a 6-page CV and a 20-page certificate bundle where only pages 4 and 9 are needed. Add all three, leave the first two ranges empty, type 4, 9 for the bundle, and use the up and down arrows to keep the cover letter first. The output has 10 pages: letter, CV, then the two certificates.

## Things that do not carry over

Copying pages keeps what is drawn on them, but some document-level features belong to the original file rather than to a page:

- Bookmarks (the outline panel) and the table of contents links are not rebuilt.
- Fillable form fields may stop working or lose their values when two files use the same field names.
- Page labels such as roman-numeral front matter revert to plain numbering.

Merging does not shrink anything. Ten files of 3 MB produce a file of roughly 30 MB. If the result is too heavy for an upload limit, run it through the PDF Compressor afterwards, keeping in mind that compression turns pages into images.

## Encrypted and damaged files

Files are opened to count pages when you add them, so a damaged file shows 0 pages. Password-protected PDFs can usually be counted but fail when the merge runs, with a message that a document may be protected or corrupted. Remove the password with the PDF Unlocker first if you are entitled to.

## Where the work happens

All parsing and writing happen inside the browser tab; the page states that files stay on your device, and the code only reads them with the File API. There is no file-count or size cap beyond your device's memory, though merging several hundred megabytes on a phone can be slow. To pull pages out of a single file without combining anything, the PDF Splitter is the simpler tool.`,
		features: [
			"Add any number of PDFs at once or in batches with Add files",
			"Per-file Page range field accepting values like 1-3, 5, applied in the order typed",
			"Up and down arrows to set merge order, plus a remove button per file",
			"Shows each file's size in MB and its page count before merging",
			"Copies pages with pdf-lib, so text, vectors and images are not re-encoded",
			"Requires at least two files and exports merged-document.pdf",
		],
		howToUse: {
			name: "How to merge PDF files and pick pages",
			steps: [
				{ name: "Add your PDFs", text: "Drop PDFs on the area labelled Drop PDFs here or click to browse. Use Add files to bring in more later." },
				{ name: "Arrange the order", text: "Use the arrow buttons beside each file. The number on the left is its position in the final document." },
				{ name: "Limit pages if needed", text: "Type a range such as 2-4, 7 in a file's Page range box. Leave it empty to include every page." },
				{ name: "Merge", text: "Press Merge PDFs. The button is disabled until at least two files are in the list." },
				{ name: "Download", text: "Click Download PDF to save merged-document.pdf, then open it to confirm page order." },
			],
		},
		faqs: [
			{ question: "Does merging reduce the quality of my PDFs?", answer: "No. Pages are copied as objects rather than re-rendered, so text remains selectable and images keep their original resolution." },
			{ question: "Can I take only some pages from each file?", answer: "Yes. Type page numbers and spans in that file's Page range box, for example 1-3, 8. Pages are added in the order you list them." },
			{ question: "How do I include the same page twice?", answer: "A page repeated inside one range box is added once. Add the same file to the list a second time and give that copy its own range." },
			{ question: "Why are my bookmarks missing after merging?", answer: "Bookmarks belong to the source document's outline, not to individual pages, and the merger copies pages only. Re-create the outline in a desktop PDF editor if you need it." },
			{ question: "Why does the merge fail on one of my files?", answer: "The file is either password-protected or damaged. A file showing 0 pages could not be read at all. Unlock or re-export it, then add it again." },
		],
		seoDescription: "Combine two or more PDFs into one file in your browser, set the order, and choose page ranges per file. Pages are copied without re-encoding.",
	},

	"pdf-splitter": {
		whatItIs: `The splitter takes one PDF and writes new, smaller PDFs from it. Like the merger, it copies page objects with pdf-lib instead of re-rendering them, so the pages you extract keep their text layer, links on the page and image quality. Three modes cover the common jobs.

## The three modes

- Page Range: build one new PDF from the pages you list, for example 1-3, 5, 7-12. The download is named split-<original name>.pdf.
- Extract All Pages: create one single-page PDF for every page in the file. Each appears in the list as Page N - <original name> with its own Download button.
- Split Equal Parts: choose how many pages each part should have. A 25-page file with 10 pages per part gives three files covering pages 1 to 10, 11 to 20 and 21 to 25.

## How ranges are read in Page Range mode

The range is cleaned up before extraction. Pages are sorted into ascending order and duplicates are removed, so typing 9, 2-3, 2 returns pages 2, 3 and 9 in that order. Numbers higher than the page count are ignored; if nothing valid is left, you get an error instead of an empty file. If you need pages in a different order, extract them here and rearrange them in the PDF Merger, which keeps the order you type.

The page count is read as soon as the file loads and appears in the upload box as Original PDF (N Pages), and the range placeholder suggests a span ending at the last page.

## Examples

- A 60-page scanned textbook chapter where you need pages 14 to 22 for a class: Page Range, type 14-22, download one 9-page PDF.
- A monthly statement bundle with 12 statements of 2 pages each: Split Equal Parts with 2 pages per part gives 12 separate statements.
- A signed contract where each page must be uploaded separately: Extract All Pages.

Extracted pages keep their content, but not everything that lives at document level. Bookmarks, form-field logic spanning pages, and document metadata such as the title are not carried into the new files.

## Practical limits

Extract All Pages creates every file in memory before showing the list, so a 300-page document produces 300 download buttons and uses a fair amount of RAM; on a phone, Split Equal Parts with a larger chunk is gentler. There is no ZIP export in this tool, so each part is downloaded with its own button.

Encrypted PDFs may show a page count but fail when you press Split PDF, because the file has to be fully opened to copy pages. Corrupted files show an error at the upload step.

## Privacy

The PDF never leaves the tab: it is read into memory, split, and handed back to you as local blob downloads. No library is fetched from a CDN here; pdf-lib is part of the site bundle and loads only when you add a file. To remove a few pages and keep the rest in one file, the Remove Pages from PDF tool does that in a single step.`,
		features: [
			"Page Range mode builds one PDF from a list such as 1-5, 8, 11-13",
			"Extract All Pages writes a separate one-page PDF for every page",
			"Split Equal Parts cuts the file into chunks of a fixed page count",
			"Reads and displays the total page count as soon as the file loads",
			"Copies pages with pdf-lib, keeping text selectable and images untouched",
			"Individual Download buttons for every part produced",
		],
		howToUse: {
			name: "How to split a PDF into smaller files",
			steps: [
				{ name: "Upload the PDF", text: "Use the box under 1. Upload PDF Document. The page count appears once the file has been read." },
				{ name: "Pick a split mode", text: "Under Split Settings choose Page Range, Extract All Pages or Split Equal Parts." },
				{ name: "Set the details", text: "Type the pages in Page Range to Extract, or the number in Pages per Document Part. Extract All Pages needs no input." },
				{ name: "Split", text: "Press Split PDF and wait for the success message." },
				{ name: "Download the parts", text: "Click Download Split PDF for a range, or the Download button next to each part for the other modes." },
			],
		},
		faqs: [
			{ question: "Can I extract pages in a custom order like 9, 2, 5?", answer: "Page Range mode always sorts pages ascending, so you get 2, 5, 9. Extract them here, then use the PDF Merger, whose range box keeps the order you type." },
			{ question: "Does splitting lower the quality?", answer: "No. Pages are copied as they are, so text stays searchable and images are not recompressed." },
			{ question: "How do I split a PDF every 2 pages?", answer: "Choose Split Equal Parts and set Pages per Document Part to 2. The last part holds whatever pages remain." },
			{ question: "Can I download all parts as one ZIP?", answer: "Not in this tool. Each part has its own Download button. For many pages, a larger chunk size keeps the number of files manageable." },
			{ question: "Why does splitting fail on a protected file?", answer: "The whole document must be opened to copy pages, which an encrypted PDF does not allow. Remove the password first if you are entitled to." },
		],
		seoDescription: "Split a PDF in your browser: extract a page range, cut it into equal parts, or save every page as its own file, with text and images kept intact.",
	},

	"pdf-to-jpg-converter": {
		whatItIs: `This converter renders PDF pages as images and gives them to you in a ZIP archive. It is built on pdfjs-dist, the same rendering engine Firefox uses to display PDFs, so pages look the way they do in a browser viewer. Despite the name, JPG is one of three output formats: PNG (the default), JPG and WebP.

## From upload to ZIP

After you choose a file, every page is drawn as a small thumbnail so you can see what you are converting. All pages start selected; click a thumbnail to leave it out, or use Select All and Clear to change the whole set. The counter reads, for example, 7 of 12 Pages Selected. Convert & Zip Images then renders each selected page again at full size and downloads <file name>_images.zip containing files named <file name>_page_3.jpg and so on. The archive is produced even when you pick a single page.

## Resolution choices in real pixels

The quality menu offers three settings. They multiply the page's size in points, so the pixel dimensions for a standard A4 page (595 x 842 points) are:

- Standard Quality: 595 x 842 pixels, enough for a phone screen or a chat message.
- High Quality: 1190 x 1684 pixels, a good default for slides, web pages and reading on a laptop.
- Ultra-HD Quality: 1785 x 2526 pixels, useful for zooming into drawings or small print.

The menu labels these as 150, 300 and 450 DPI, but by the arithmetic above they correspond to 72, 144 and 216 pixels per inch of the original page. For commercial printing at 300 DPI, Ultra-HD is the closest option and still falls short; a US Letter page at Ultra-HD is 1836 x 2376 pixels.

## Choosing a format

- JPG keeps files small and suits pages with photos. It is saved at 95% quality.
- PNG is lossless and keeps text edges crisp, but a full page of photographs can be several megabytes.
- WebP, also at 95%, is usually smaller than JPG at similar quality and is accepted by most modern sites, though some older upload forms reject it.

Pages are rendered onto a white background, so a PNG export does not have a transparent page even though the menu calls PNG transparent.

## What you should know first

- Every page is a flat picture afterwards: text in the image cannot be searched or edited.
- Large documents at Ultra-HD use a lot of memory because all images are held until the ZIP is built; convert in batches by selecting fewer pages if the tab slows down.
- Password-protected files cannot be opened and show an error.

## Processing and privacy

Rendering runs in your browser. The PDF.js worker script is fetched from the jsDelivr CDN when the tool starts, but the PDF itself is read locally and the ZIP is created in memory with JSZip. If you need images for an upload form that has a file-size cap, compress the exported JPGs afterwards with the Image Compressor. To go the other way and turn pictures into a document, use Image to PDF.`,
		features: [
			"Thumbnail preview of every page with click-to-select and a live selected-pages counter",
			"Select All and Clear buttons for quick selection changes",
			"Three resolution levels: 1x, 2x and 3x the page size in points (A4 at 2x is 1190 x 1684 px)",
			"Output as PNG, JPG or WebP, with JPG and WebP saved at 95% quality",
			"Downloads one ZIP with files named <name>_page_<number>",
			"Renders with pdfjs-dist, the engine behind Firefox's PDF viewer",
		],
		howToUse: {
			name: "How to convert PDF pages to JPG images",
			steps: [
				{ name: "Select the PDF", text: "Click Select PDF or the upload area. Thumbnails of every page appear once the file is read." },
				{ name: "Choose pages", text: "Click thumbnails to include or exclude them, or use Select All and Clear." },
				{ name: "Set quality and format", text: "Pick Standard, High or Ultra-HD Quality, then choose JPG, PNG or WebP." },
				{ name: "Convert", text: "Press Convert & Zip Images and watch the progress bar." },
				{ name: "Unzip the result", text: "Open the downloaded <name>_images.zip to find one image per selected page." },
			],
		},
		faqs: [
			{ question: "What resolution are the exported images?", answer: "The settings multiply the page size in points by 1, 2 or 3. An A4 page becomes 595 x 842, 1190 x 1684 or 1785 x 2526 pixels respectively." },
			{ question: "Can I convert just one page?", answer: "Yes. Click Clear, then click the page you want. It still downloads inside a ZIP containing that single image." },
			{ question: "Should I choose JPG or PNG?", answer: "JPG for pages with photos or when file size matters. PNG for text, diagrams and screenshots where crisp edges matter more than size." },
			{ question: "Are PNG exports transparent?", answer: "No. PDF.js paints the page on a white background before drawing it, so the page area is white in every format." },
			{ question: "Does the tool upload my PDF?", answer: "No. The document is rendered inside your browser. Only the PDF.js worker script is downloaded from jsDelivr; your file is not sent with it." },
		],
		seoDescription: "Render PDF pages as JPG, PNG or WebP at three resolutions, pick the pages you need from thumbnails, and download them together in one ZIP file.",
	},

	"image-to-pdf": {
		whatItIs: `Image to PDF puts a set of pictures into one PDF, one image per page, in the order you arrange them. It is handy for turning phone photos of receipts, handwritten notes or ID scans into a single file that a form or an email recipient will accept.

## How images are placed

JPG and PNG files are embedded with pdf-lib exactly as they are, without recompression, so the PDF keeps every pixel of the original. Other formats your browser can open, such as WebP, AVIF, SVG or BMP, are first drawn onto a canvas and converted to JPEG at 92% quality, because the PDF writer accepts only JPEG and PNG data. One consequence: transparent areas in a WebP or SVG turn black in that conversion, so give such files a solid background before you add them.

Three layout menus decide the page:

- Page size: Match Image Dimensions (the default) makes each page exactly as large as its image, one pixel per point. A 1600 x 1200 screenshot becomes a 1600 x 1200 point page, about 56 x 42 cm when printed at actual size. A4 Document puts every image on a 595 x 842 point sheet.
- Orientation: Portrait or Landscape, available only with A4.
- Margins: No Margins, Small Margins (20 points, about 7 mm) or Large Margins (40 points, about 14 mm).

On A4, each image is scaled down to fit inside the margins and centred, keeping its proportions. Images are never enlarged: a 300 x 200 pixel logo sits at 300 x 200 points in the middle of the sheet rather than being stretched.

## Worked example

Four photos of a lease agreement, each 3000 x 4000 pixels, on A4 portrait with Small Margins: the usable area is 555 x 802 points, the binding limit is the width, so each photo is drawn at 555 x 740 points with a little space above and below. The photos keep their full resolution inside the file, which means sharp prints but also a large PDF, roughly the sum of the four JPEG files. If a portal limits uploads to 2 MB, shrink the photos first with the Image Compressor or the Image Resizer, then build the PDF.

## Ordering and editing

Each thumbnail is labelled Page 1, Page 2 and so on. Hover controls move an image up or down or remove it. Adding more images with Add More Images appends them to the end. The finished file downloads as converted_images.pdf.

## Limits worth knowing

- Phone photos that rely on an EXIF rotation flag can appear sideways in the PDF, because the JPEG is embedded as stored. Rotate and re-save such photos first if this happens.
- There is no OCR, so text in the photos is not searchable.
- Very large batches are bounded by the memory of your device rather than by a fixed limit.

## Privacy

Images are opened with the browser's File API, previewed through local object URLs and assembled into the PDF in memory. No network request is made with your pictures. For the reverse job, extracting pages of a PDF as pictures, use PDF to JPG.`,
		features: [
			"Combine any number of images into one PDF, one image per page",
			"Embeds JPG and PNG without recompression; WebP, AVIF, SVG and BMP are converted to 92% JPEG",
			"Page size options: Match Image Dimensions or A4 Document",
			"Portrait or Landscape orientation for A4 pages",
			"No, Small (20 pt) or Large (40 pt) margins, with images centred and never upscaled",
			"Reorder or remove images with per-thumbnail controls before exporting",
		],
		howToUse: {
			name: "How to convert images into a PDF",
			steps: [
				{ name: "Select images", text: "Click Select Images and choose one or several files. Use Add More Images to append more later." },
				{ name: "Arrange the pages", text: "Hover a thumbnail and use the arrows to move it, or the X to remove it. Labels show the final page number." },
				{ name: "Choose the layout", text: "Pick Match Image Dimensions or A4 Document, then the orientation and margin size." },
				{ name: "Create the PDF", text: "Press Convert to PDF and wait for the success message." },
				{ name: "Download", text: "Click Download PDF to save converted_images.pdf." },
			],
		},
		faqs: [
			{ question: "Does converting reduce my photo quality?", answer: "Not for JPG and PNG files, which are embedded unchanged. Other formats are converted to JPEG at 92% quality, which is visually close to the original." },
			{ question: "Why is my PDF so large?", answer: "Images keep their full resolution, so the PDF is about as big as the images combined. Compress or resize the photos before converting to get a smaller file." },
			{ question: "Why does one photo appear rotated?", answer: "Some phones save photos sideways and add a rotation tag. The PDF uses the stored pixels, so rotate the image and save it again before adding it." },
			{ question: "Which page size should I pick for printing?", answer: "A4 Document with Small Margins. Match Image Dimensions creates pages as large as the image in pixels, which can be very big sheets." },
			{ question: "Why did a transparent PNG background stay transparent but a WebP turned black?", answer: "PNG is embedded directly with its transparency. WebP is converted to JPEG first, and JPEG has no transparency, so clear pixels become black." },
		],
		seoDescription: "Turn JPG, PNG, WebP or other images into one PDF in your browser. Reorder pages, choose A4 or image-sized pages, and add small or large margins.",
	},

	"pdf-to-word": {
		whatItIs: `This tool pulls the text out of a PDF and writes it into a Word .docx file you can edit. It reads the PDF's text layer with pdfjs-dist and builds the Word document with the docx library. It is a text-extraction converter, not a layout converter, and the difference matters before you rely on the result.

## What you get in the .docx

- One Word section per PDF page, so page breaks follow the original.
- The text of each page, in the order the PDF stores it.
- Each text fragment from the PDF becomes its own paragraph. A PDF usually stores text line by line or in shorter runs, so a paragraph that wraps over five lines arrives as five short paragraphs, sometimes split mid-sentence.

What is not reproduced: fonts, sizes, bold and italic, colours, columns, tables, headers and footers, and images. Headings come out as plain paragraphs. Expect to reflow and restyle the text in Word.

A preview panel shows the first 1,500 characters of the extracted text after conversion, a quick way to confirm the file had a usable text layer.

## Files that will not convert well

- Scanned PDFs and phone photos saved as PDF contain pictures of text, not text. The preview stays empty and the document has no content. Those need OCR software.
- Multi-column layouts such as newsletters or academic papers may interleave lines from neighbouring columns, depending on how the PDF was written.
- Rotated text boxes and text drawn as vector outlines are not picked up.
- Password-protected files fail to open.

## A realistic example

A 6-page tender document exported from Word, with headings and two tables: the converter produces a 6-section .docx containing all the words, with each table cell on its own line. Copy-editing the body text takes minutes; rebuilding the tables takes longer. If you only need the words, for quoting or translation, this is fast and accurate. If you need a pixel-faithful copy, a desktop application with layout reconstruction is the better tool.

## Processing and privacy

The PDF is parsed in your browser and the .docx is generated in memory, then offered as <original name>.docx. The PDF.js worker script is fetched from the jsDelivr CDN when conversion starts; your document is not sent with that request or anywhere else. Large PDFs take longer because every page is read in sequence, with progress shown on the button.

## Related tools

To go the other direction, the Word to PDF converter turns a .docx into a PDF. To keep a PDF's appearance but share individual pages, export them as images with PDF to JPG.`,
		features: [
			"Extracts the PDF text layer with pdfjs-dist and writes a .docx with the docx library",
			"One Word section per PDF page, keeping page boundaries",
			"Preview panel showing the first 1,500 characters of extracted text",
			"Output named after the source file, for example report.docx",
			"Plain-text output with no fonts, tables or images, ready to restyle in Word",
		],
		howToUse: {
			name: "How to convert a PDF to an editable Word file",
			steps: [
				{ name: "Select the PDF", text: "Click Select PDF or the upload area and choose a text-based PDF." },
				{ name: "Convert", text: "Press Convert to Word. Pages are read one after another." },
				{ name: "Check the preview", text: "Read the extracted text in the preview. An empty preview means the PDF is a scan with no text layer." },
				{ name: "Download and tidy", text: "Click Download DOCX, open it in Word, and merge broken lines and reapply headings where needed." },
			],
		},
		faqs: [
			{ question: "Will the Word file look like my PDF?", answer: "No. Only the text is transferred. Fonts, tables, images, columns and headers are not recreated, so plan to restyle the document." },
			{ question: "Why is every line a separate paragraph?", answer: "The PDF stores text in fragments, usually one per line, and each fragment becomes a paragraph. Use Word's find and replace on paragraph marks to rejoin them." },
			{ question: "Can it convert a scanned PDF?", answer: "No. A scan holds images of text, not characters, so nothing can be extracted. Run OCR on the file first, then convert the OCR output." },
			{ question: "Does it keep images from the PDF?", answer: "No. Images are skipped. Use PDF to JPG to save pages as pictures if you need them." },
			{ question: "Is my file uploaded?", answer: "No. Text extraction and .docx creation happen in your browser. Only the PDF.js worker script is loaded from jsDelivr." },
		],
		seoDescription: "Extract the text from a PDF into an editable Word .docx in your browser, one section per page. Best for text PDFs; scans and tables need extra work.",
	},

	"word-to-pdf": {
		whatItIs: `Word to PDF opens a .docx file in the browser, shows it as a web page, and saves that view as a PDF. Two libraries do the work: mammoth converts the Word document to HTML, and html2canvas takes a picture of that HTML, which pdf-lib places into a PDF. Knowing that chain explains both what the tool is good at and where it falls short.

## What survives the conversion

Mammoth focuses on meaning rather than appearance. It carries over:

- Headings, paragraphs, bold and italic text.
- Bulleted and numbered lists.
- Simple tables.
- Images embedded in the document.

It deliberately ignores most visual formatting: custom fonts and font sizes, colours, line spacing, page margins, headers and footers, footnote placement, text boxes and columns. The PDF therefore looks like a clean web article rather than a copy of the Word layout.

## One long page, not A4 sheets

The whole preview is captured at 1.8 times screen resolution and placed on a single PDF page whose width matches the preview on your screen and whose height is however long the document is. A 5-page letter becomes one tall page. That works for reading on screen and for portals that only check the file type, but it is a poor choice for printing, since a printer will either shrink the whole document onto one sheet or cut it.

The text inside the PDF is an image (a JPEG at 90% quality), so it cannot be selected, searched or read aloud by assistive technology. The content also starts at the very edge of the page, because the captured area has no margin.

## When to use it

- Sending a CV or a short letter to someone who asked for "a PDF" and will read it on screen.
- Checking quickly what text a .docx contains when Word is not installed.
- Older .doc files are not accepted; only .docx.

For a print-ready, paginated PDF with selectable text, Word itself (File, Save As, PDF), LibreOffice or Google Docs give a faithful result. If you have already exported a PDF that turned out too large, the PDF Compressor can reduce it.

## Very long documents

Browsers limit how large a canvas can be. A document that runs to many pages can exceed that limit at 1.8x capture scale, and the conversion then fails or produces a blank area. Split long documents into parts in Word first.

## Privacy

The .docx is read and rendered inside your browser tab, and the PDF is created in memory and saved as <original name>.pdf. The libraries are part of the site and load when you use the tool; no document content is sent to a server. To convert in the other direction, use PDF to Word.`,
		features: [
			"Reads .docx files with mammoth and shows a live HTML preview before export",
			"Keeps headings, paragraphs, bold, italics, lists, simple tables and embedded images",
			"Captures the preview at 1.8x scale with html2canvas for sharper text",
			"Produces a single continuous PDF page sized to the document",
			"Saves the PDF with the original file name",
		],
		howToUse: {
			name: "How to convert a Word document to PDF",
			steps: [
				{ name: "Select the Word file", text: "Click Select Word File and choose a .docx document. Older .doc files are not accepted." },
				{ name: "Review the preview", text: "Check the Local Preview panel. What you see there is exactly what goes into the PDF." },
				{ name: "Convert", text: "Press Convert to PDF and wait for the success message." },
				{ name: "Download", text: "Click Download PDF to save the file under the document's name." },
			],
		},
		faqs: [
			{ question: "Why is my PDF one long page?", answer: "The tool photographs the whole preview and places it on one page sized to the content. It does not paginate into A4 or Letter sheets." },
			{ question: "Why does the PDF not use my fonts and margins?", answer: "The Word file is converted to plain semantic HTML first, which keeps structure such as headings and lists but drops fonts, spacing, margins, headers and footers." },
			{ question: "Can I select or search the text in the PDF?", answer: "No. The page is an image of the rendered document, so text is not selectable or searchable." },
			{ question: "Does it support .doc files?", answer: "No, only .docx. Open a .doc file in Word or LibreOffice and save it as .docx first." },
			{ question: "Is the document sent anywhere?", answer: "No. Parsing, rendering and PDF creation all happen in your browser, and the file is saved straight to your device." },
		],
		seoDescription: "Convert a .docx to PDF in your browser: preview the document, then save it as one continuous PDF page. Keeps headings, lists, tables and images.",
	},
};
