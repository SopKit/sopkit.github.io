import type { ManualToolContent } from "../tool-manual-content";

// Hand-written page content for image tools, each entry checked against the
// tool component.
export const IMAGE_CONTENT: Record<string, ManualToolContent> = {
	"image-compressor": {
		whatItIs: `This compressor redraws your picture onto an HTML canvas at its original pixel dimensions and asks the browser's built-in encoder to write it out again at a lower quality setting. Nothing is sent to a server: the decode, the re-encode and the before/after preview all happen in the tab you have open, which is why it keeps working if you go offline after the page has loaded.

## Two ways to set the squeeze

- Visual Quality: a slider from 5 to 100 (it opens at 80). Every image in the queue is re-encoded about a quarter of a second after you stop moving the slider, so you can watch the file size and the preview change together.
- Target KB Size: type a ceiling such as 100, or tap one of the 50, 100, 200 or 500 KB chips. The tool then runs a seven-round binary search over encoder quality between 0.05 and 0.98, keeping the highest setting whose output still fits. Seven halvings narrow the range to roughly 0.007, so the result sits very close to the best quality that meets your limit.

If even the lowest quality is still too heavy, the file is marked "Target KB is unattainable without resizing image dimensions" instead of quietly handing you something over the limit. That message is honest about the cause: a 12-megapixel photo carries so many pixels that no quality setting gets it under 50 KB. Shrink it first with the Image Resizer (a 4032 × 3024 photo cut to 1200 × 900 has about one eleventh of the pixels), then come back.

## Choosing the output format

The format strip offers WEBP (the default), JPEG, PNG and ORIGINAL. WebP usually gives the smallest file for photos at a similar look, but many government and job portals still accept only JPG, so switch to JPEG before compressing anything for a form. PNG is lossless in every browser, which means the quality slider has no effect on it; a PNG photo re-saved as PNG can come out the same size or larger. Use PNG only for screenshots or graphics with sharp edges and flat colour.

## What changes besides size

Because the image is rebuilt from pixels, camera metadata does not survive: EXIF fields such as GPS position, camera model and capture time are left behind. That is useful before you post a photo publicly. If you need to check what a file carries first, the EXIF Reader shows it. Pixel dimensions are never altered by this tool, and transparency is kept for WebP and PNG output but not for JPEG.

## Batch and clipboard

You can drop several JPG, PNG, WebP or AVIF files at once, add more with the Add Images button, or press Ctrl+V (Cmd+V on a Mac) anywhere on the page to paste a screenshot. Each file is compressed with the same settings; select one in the list to see its Original Size, Compressed Size, Saved Ratio and Dimensions, then download it as name-compressed.webp (or .jpg/.png). Copy Image puts the result on the clipboard, converting it to PNG first because that is the format clipboards accept.

## Worked example

A 3.1 MB phone photo needs to go into a portal that caps uploads at 200 KB and accepts JPG. Pick JPEG, choose Target KB Size and tap 200KB. The search tries quality 0.515 first, then moves up or down depending on whether that pass fits, and after seven passes you download the best-quality JPEG at or under 204,800 bytes. If the status says the target is unattainable, resize the photo to around 1600 pixels on the long side and run it again. For fixed exam limits there are also dedicated pages such as Compress Image to 20KB.`,
		features: [
			"Visual Quality slider from 5 to 100 with live re-encoding as you drag",
			"Target KB Size mode with a seven-step binary search for the highest quality that fits",
			"Clear 'unattainable without resizing' status instead of silently exceeding the cap",
			"WebP, JPEG, PNG or original-format output from one switch",
			"Clipboard paste (Ctrl+V / Cmd+V) and multi-file queue",
			"Side-by-side preview with original size, compressed size and saved ratio",
			"EXIF metadata such as GPS location is dropped because the image is redrawn",
		],
		howToUse: {
			name: "How to compress an image to a smaller file size",
			steps: [
				{ name: "Add your images", text: "Drop JPG, PNG, WebP or AVIF files on the dropzone, browse for them, or paste a screenshot with Ctrl+V." },
				{ name: "Pick an optimization mode", text: "Choose Visual Quality to steer by eye, or Target KB Size to give the tool a maximum file size such as 100 KB." },
				{ name: "Set the output format", text: "Leave WEBP for websites, or choose JPEG when the file is going into a form or portal that only takes JPG." },
				{ name: "Check the numbers", text: "Select a file in the list and compare Original Size, Compressed Size and Saved Ratio against the side-by-side preview." },
				{ name: "Download or copy", text: "Use the Download button for the active file, or Copy Image to paste the result straight into a chat or document." },
			],
		},
		faqs: [
			{ question: "Why does it say my target KB is unattainable?", answer: "The binary search bottoms out at quality 0.05. If the file is still above your limit at that setting, the picture simply has too many pixels for the cap. Reduce its dimensions with the Image Resizer, then compress again." },
			{ question: "Why did my PNG not get smaller?", answer: "Browsers encode PNG losslessly and ignore the quality value, so re-saving a photo as PNG rarely shrinks it. Choose WebP or JPEG output for photographs." },
			{ question: "Are my photos uploaded?", answer: "No. Decoding and re-encoding use the canvas API inside your browser tab, and the result is handed to you as a local download." },
			{ question: "Does compression remove location data?", answer: "Yes. The output is rebuilt from pixel data, so EXIF fields such as GPS coordinates, camera model and timestamps are not carried over." },
			{ question: "Does it change the width and height?", answer: "No. Output keeps the original pixel dimensions. Use the Image Resizer when you also need a smaller width or height." },
		],
		seoDescription: "Compress JPG, PNG, WebP and AVIF in your browser by quality slider or KB target. A binary search finds the best quality that fits; no upload needed.",
	},
	"image-resizer": {
		whatItIs: `The Image Resizer changes the pixel width and height of one picture or a whole set, using the canvas API with high-quality smoothing so downscaled photos stay sharp rather than jagged. Files are read and redrawn on your device, never uploaded, and each one can be up to 50 MB.

## How the dimensions are worked out

There are two methods in the Resize Method menu:

- Pixels: the Width and Height fields are final sizes, for example 1200 and 900.
- Percentage: the same fields become percentages of the original, so 50 and 50 halves each side and 25 and 25 leaves one sixteenth of the pixels.

Lock aspect ratio is on by default. While it is on, typing a width fills in the matching height from the first image in the list, and at export time every image is fitted inside the box you asked for without distortion. Nothing is cropped. That matters with the Quick Presets: a 4032 × 3024 landscape photo sent to the Instagram Story preset (1080 × 1920) comes out at 1080 × 810, because a 4:3 frame cannot fill a 9:16 box without cutting or stretching. Turn the lock off and you get exactly 1080 × 1920, with the picture stretched to fit; that is fine for flat graphics and usually looks wrong on faces.

## Presets included

The Quick Presets card fills the pixel fields with common platform sizes: Instagram square 1080 × 1080, portrait 1080 × 1350 and story 1080 × 1920; Facebook cover 1640 × 859, post 1200 × 630 and profile 400 × 400; Twitter header 1500 × 500, post 1200 × 675 and profile 400 × 400; YouTube thumbnail 1280 × 720 and channel art 2560 × 1440; LinkedIn cover 1584 × 396 and post 1200 × 627. Platforms revise these from time to time, so check the current spec for anything critical.

## Formats and quality

Accepted inputs are JPEG, PNG, WebP, GIF and BMP. The output is written in the same type as the input, and the Quality slider (10 to 100 percent, default 90) applies to JPEG and WebP only. Browsers cannot write GIF or BMP from a canvas, so those files are saved with PNG data while keeping the original extension, and an animated GIF keeps only its first frame. Convert such files to PNG or JPG in the Image Converter first if the receiving system checks file contents.

## Worked examples

- Email attachment: a 4000 × 3000 holiday photo at 4 MB, set to Pixels with width 1600, becomes 1600 × 1200. With a quarter of the pixel count left, the JPEG is typically well under a megabyte at quality 80 to 90.
- Product catalogue: twenty photos of mixed shapes, Percentage mode at 50 and 50, are all halved in one Resize Images run and saved with Download All.
- Profile picture: choose the Facebook profile preset, keep the lock on, and a square source lands exactly on 400 × 400.

## Limits worth knowing

Resizing does not reduce file size to a specific number of kilobytes; for that, follow up with the Image Compressor's Target KB Size mode. Upscaling is allowed but cannot invent detail, so enlarging a 640-pixel image to 2000 pixels produces a soft result. Download All starts one download per file, and some browsers ask once for permission to save several files. Each output is named resized_ followed by the original file name.`,
		features: [
			"Pixel or percentage resizing applied to every image in the batch",
			"Aspect-ratio lock that fits images inside the target box without cropping",
			"Quick Presets for Instagram, Facebook, Twitter, YouTube and LinkedIn sizes",
			"High-quality canvas smoothing for downscaled photos",
			"Quality slider from 10 to 100 percent for JPEG and WebP output",
			"Up to 50 MB per file, with per-file download or Download All",
		],
		howToUse: {
			name: "How to resize images to exact pixel dimensions",
			steps: [
				{ name: "Choose images", text: "Click Choose Images to Resize and select one or more JPEG, PNG, WebP, GIF or BMP files of up to 50 MB each." },
				{ name: "Pick a method", text: "Set Resize Method to Pixels for fixed sizes or Percentage to scale relative to each original." },
				{ name: "Enter size or a preset", text: "Type Width and Height, or tap a Quick Preset such as YouTube Thumbnail (1280×720)." },
				{ name: "Decide on the lock", text: "Keep Lock aspect ratio on to avoid distortion, or switch it off when the output must match the box exactly." },
				{ name: "Resize and save", text: "Press Resize Images, then download files one by one or use Download All." },
			],
		},
		faqs: [
			{ question: "Why is my image not the exact preset size?", answer: "With Lock aspect ratio on, the picture is fitted inside the preset box without cropping. A 4:3 photo in a 1080 × 1920 story box becomes 1080 × 810. Switch the lock off to force the exact size, accepting some stretching." },
			{ question: "Does resizing reduce the file size in KB?", answer: "Fewer pixels usually means a smaller file, but the tool does not aim for a KB number. Use the Image Compressor's Target KB Size mode afterwards when a portal has a hard limit." },
			{ question: "Can I resize GIF or BMP files?", answer: "They are accepted, but the browser writes PNG data for them while the download keeps the .gif or .bmp name, and animation is reduced to the first frame. Convert them to PNG or JPG first if that matters." },
			{ question: "Is there a limit on how many images I can resize?", answer: "There is no fixed count. Each file must be 50 MB or smaller, and very large batches are bounded by your device's memory." },
			{ question: "Are the images uploaded anywhere?", answer: "No. Resizing happens on a canvas in your browser and the results are saved straight to your device." },
		],
		seoDescription: "Resize JPG, PNG and WebP images by pixels or percentage with aspect lock and social presets like 1080×1080 and 1280×720. Files stay on your device.",
	},
	"image-converter": {
		whatItIs: `The Image Converter changes the file format of pictures you already have, one at a time or in a queue, without sending them to a server. It decodes each file with the browser's own image engine, paints it on a canvas and asks the canvas to encode the target format. Anything your browser can display can be used as input: JPG, PNG, WebP, GIF, SVG, AVIF and ICO in current Chrome, Edge, Firefox and Safari, plus HEIC in Safari only.

## Target formats and when to use each

- PNG (Lossless): keeps transparency and every pixel exactly. Best for logos, screenshots and diagrams. The quality slider is disabled because PNG has no quality setting.
- JPEG (Photo-Optimized): the most widely accepted format for photos and form uploads. Transparent areas are filled with white before encoding, so a logo with a see-through background turns into a logo on a white square rather than on black.
- WebP (Modern Web): usually smaller than JPEG at a similar look and supports transparency. Good for websites; some older desktop software and many official portals still do not accept it.
- BMP (Raw Bitmap): listed in the menu, but most browsers cannot encode BMP from a canvas and write PNG data instead while the file is still named .bmp. Prefer PNG unless you have checked the output in the software that needs it.

Format Quality runs from 20 to 100 percent (default 90) for JPEG and WebP. Ninety is a sensible default for photos; 75 to 80 noticeably reduces size with little visible change on most pictures.

## Optional resizing

Width (px) and Height (px) are blank (Auto) unless you fill them. Leave both empty to keep the original size. If you fill only one, the other side stays at its original value, so the picture is stretched. Enter both numbers, keeping the original proportions, or use the Image Resizer, which has an aspect-ratio lock.

## Batch workflow

Add files with the dropzone or Add Images, press Convert All, and each item shows its new size next to the chosen format. Download single results with the download icon, or press Save ZIP to get every converted file in one archive; the ZIP library loads only when you ask for it. Changing the Target Format resets finished items to pending so they can be converted again. Files are named original-name_converted plus the new extension.

## Worked examples

- iPhone photo for a Windows colleague: open the page in Safari, add the HEIC file, choose JPEG at 90 and Convert All.
- Website hero image: a 2.4 MB PNG photograph converted to WebP at 80 is normally a fraction of the size, because PNG stores photographic noise losslessly.
- Transparent logo for an email signature: convert to PNG to keep the clear background, not JPEG, which would add white.
- SVG icon to a raster: set Width and Height (for example 512 and 512) before converting, because an SVG without explicit size can rasterize small.

## What is not preserved

Animation in GIF or animated WebP is reduced to the first frame. Camera metadata and colour profiles are not copied, because the output is re-encoded from canvas pixels. For format-specific pages with the target preselected, see JPG to PNG, PNG to JPG, WebP to JPG and SVG to PNG.`,
		features: [
			"Converts to PNG, JPEG or WebP using the browser's own encoders",
			"Accepts any format the browser can decode, including SVG, AVIF and ICO",
			"White fill behind transparent areas when converting to JPEG",
			"Format Quality from 20 to 100 percent for JPEG and WebP",
			"Optional width and height override for scaled output",
			"Convert All queue with per-file download or a single Save ZIP archive",
		],
		howToUse: {
			name: "How to convert images between PNG, JPG and WebP",
			steps: [
				{ name: "Add images", text: "Drop files onto Upload Images to Convert or press Add Images; you can mix formats in one queue." },
				{ name: "Choose Target Format", text: "Pick PNG (Lossless), JPEG (Photo-Optimized) or WebP (Modern Web) in the Output Settings panel." },
				{ name: "Adjust quality and size", text: "For JPEG or WebP, set Format Quality. Fill both Width and Height only if you also want to rescale." },
				{ name: "Convert", text: "Press Convert All and wait for each item to show its new size." },
				{ name: "Download", text: "Save files individually with the download icon, or press Save ZIP for the whole batch." },
			],
		},
		faqs: [
			{ question: "Why did my transparent PNG get a white background?", answer: "JPEG cannot store transparency. The converter paints white behind the image before encoding so transparent areas do not turn black. Choose PNG or WebP to keep the transparency." },
			{ question: "Can I convert HEIC photos from an iPhone?", answer: "Only in Safari, because Safari is the browser that can decode HEIC. In Chrome, Edge or Firefox the file cannot be read, so convert it on the phone or open this page in Safari." },
			{ question: "Does converting to BMP work?", answer: "Most browsers cannot encode BMP from a canvas and produce PNG data instead, even though the file is named .bmp. Use PNG unless you have confirmed the BMP opens correctly where you need it." },
			{ question: "Why does my image look stretched?", answer: "Filling only Width or only Height leaves the other side at its original size. Enter both values in the right proportion, or leave both blank to keep the original dimensions." },
			{ question: "Are files uploaded during conversion?", answer: "No. Decoding, encoding and ZIP packaging all run in your browser, and the results are saved directly to your device." },
		],
		seoDescription: "Convert JPG, PNG, WebP, SVG, AVIF and more to PNG, JPEG or WebP in your browser. Set quality, optionally resize, and save a batch as one ZIP.",
	},
	"background-remover": {
		whatItIs: `This background remover is a rule-based pixel filter, not a machine-learning cutout. It is honest to say that up front, because it decides what it is good for. It works well on pictures shot against a white or near-white backdrop, such as product photos on a light box, scanned logos and signatures on paper, or screenshots with a plain white canvas. It will not separate a person from a park, a coloured wall or a busy room.

## What the filter actually does

Each image is drawn onto a canvas at its original size and analysed in your browser:

- Every pixel is converted to grey using the standard luminance weights (0.299 red, 0.587 green, 0.114 blue).
- A Sobel operator measures how sharply brightness changes around each pixel. Where the change is above a threshold of 50, the pixel is treated as an edge and always kept.
- Non-edge pixels with an average brightness above 200, or below 15, are made fully transparent. Everything else stays opaque.

The result is saved as a PNG with an alpha channel, at the same pixel dimensions as the original, named no-bg- followed by your file name. No model is downloaded and no image leaves your device.

## Where it does well and where it does not

Good results:
- A mug photographed on a white sweep: the flat white turns transparent, while the mug's outline, being a strong edge, stays.
- A black logo scanned on white paper: the paper disappears, leaving a logo ready to lay over a coloured slide.
- A white product on a pure black background: the near-black backdrop below brightness 15 drops out.

Poor results:
- Blue, green or grey backdrops: a mid-grey wall around brightness 150 is neither bright nor dark enough, so nothing is removed.
- White clothing, eye whites, teeth or bright reflections inside the subject: the rule looks at pixels one by one, not at whether they touch the border, so flat bright areas inside the subject can become holes too.
- Hair and soft edges: transparency is all-or-nothing, with no feathering, so fine strands look cut out.

## Getting a cleaner result

Shoot or scan against the brightest, most even white you can, and avoid shadows on the backdrop, since a shadow at brightness 180 is kept. Crop away clutter before you start. Use the Show Original toggle to compare before and after, and zoom in on edges before using the file. For a passport or form photo where the backdrop must be a specific colour, this filter is not the right tool.

## Limits

JPG, PNG and WebP files up to 10 MB each are accepted, and several can be queued; Remove Backgrounds processes them in turn, and Download All saves one PNG per image. Because output is PNG, files are often larger than the original JPEG; if size matters, compress afterwards with the Image Compressor set to WebP, which keeps transparency.

## Worked example

You sell handmade candles and photograph each one on a sheet of white card under daylight. Add twelve photos, press Remove Backgrounds, check two or three with Show Original, and download the PNGs. On a marketplace that wants a white background anyway you may not need this step at all; it pays off when you want to place the candle on a coloured banner or a slide.`,
		features: [
			"Sobel edge detection keeps outlines while flat bright or dark areas go transparent",
			"Removes white or near-white backdrops above brightness 200, and near-black below 15",
			"Outputs a transparent PNG at the original pixel dimensions",
			"Show Original toggle for before-and-after comparison",
			"Queue several JPG, PNG or WebP files up to 10 MB each",
			"Runs entirely in the browser with no model download",
		],
		howToUse: {
			name: "How to remove a white background from an image",
			steps: [
				{ name: "Upload images", text: "Drop JPG, PNG or WebP files, or click Choose Images to Remove Background. Each file can be up to 10 MB." },
				{ name: "Run the filter", text: "Press Remove Backgrounds; each image is processed in turn and marked Completed." },
				{ name: "Compare", text: "Use Show Original to check the cutout against the source, especially around bright parts of the subject." },
				{ name: "Download PNGs", text: "Save single files or use Download All; each is a PNG named no-bg- plus the original name." },
			],
		},
		faqs: [
			{ question: "Does this use AI to detect the subject?", answer: "No. It uses an edge-detection filter and brightness thresholds. That is fast and private, but it only removes white, near-white or near-black backgrounds." },
			{ question: "Why are there holes in my subject?", answer: "Pixels are judged individually. A flat bright area inside the subject, such as a white shirt, meets the same rule as the backdrop and is made transparent. Photograph light subjects on a dark backdrop or use a dedicated segmentation tool." },
			{ question: "Can it remove a blue or green background?", answer: "Not reliably. Only areas brighter than 200 or darker than 15 on average, with no strong edge, are removed, so coloured backdrops usually stay." },
			{ question: "What file do I get?", answer: "A PNG with a transparent alpha channel at the same width and height as the original, named no-bg-yourfile.png." },
			{ question: "Is my photo uploaded?", answer: "No. The image is analysed on a canvas in your browser and the result is saved directly to your device." },
		],
		seoDescription: "Remove white or plain light backgrounds from product shots, logos and scans in your browser. Edge detection keeps the outline; you get a transparent PNG.",
	},
	"signature-resizer-under-20kb": {
		whatItIs: `Online application forms for exams, banks and government jobs usually ask for a scanned signature in a small fixed box, often 350 × 150 pixels in JPG and no more than 20 KB. This page is set up for exactly that case. It opens with Width 350, Height 150 and Max KB Limit 20, cleans up the scan, and then searches for a JPEG quality that lands inside the limit, all inside your browser.

## What happens to your scan

- Fit, not stretch: the signature is scaled to fit the target box with its proportions intact and centred on a pure white canvas. A wide signature gets white bands above and below; nothing is distorted or cropped.
- Paper clean-up: Contrast (default 1.4x, range 1 to 3) and Brightness (default 1.1x, range 0.8 to 2) are applied to every pixel. Raising both pushes greyish phone-photo paper towards white and makes the ink darker.
- Optional monochrome: tick Force Pure Black & White and every pixel becomes black or white depending on the Ink Darkness Threshold (default 128, range 50 to 200). Raise the threshold if faint strokes disappear; lower it if the paper texture shows up as specks.
- Size search: the image is encoded as JPEG starting at quality 0.85 and adjusted for up to 12 rounds. Quality goes down whenever the file is over your limit, and up when it is more than 5 KB under, so you get a file just inside the cap rather than one that is needlessly blurry.

The output panel shows the final size in KB and flags it if it is still over the limit. Download Clean Signature saves a JPG named signature_resized_under_20kb.jpg (the number follows your Max KB Limit).

## Common specifications

Change the three fields to match the notice you are applying under. Typical values that candidates meet:

- 350 × 150 px, under 20 KB: the default here and a common pattern on recruitment portals.
- 140 × 60 px, 10 to 20 KB: seen on some older bank and PSU forms.
- 3.5 × 1.5 cm: at 100 pixels per centimetre this is the same 350 × 150 px box.

Always read the official notice, since limits differ between exams and change between years. Some portals also set a minimum size (for example 10 KB); because a clean 350 × 150 signature compresses very well, check the reported size against any minimum as well as the maximum.

## Worked example

You sign on white paper, photograph it with your phone in daylight and get a 2.8 MB, 4000 × 3000 JPG with a slightly grey background. Crop the photo close around the signature first, using your phone's editor, so the strokes fill the frame. Upload it, leave 350 × 150 and 20 KB, and nudge Contrast to about 1.8 until the paper looks white in the output preview. If the strokes look patchy, tick monochrome and raise the threshold to around 150. The output is a small white-background JPG ready for the form. For the matching photograph, use an exam-specific photo resizer such as the SSC Photo Resizer, or Compress Image to 20KB for other uploads.

## Privacy

Signatures are sensitive. Everything on this page, from reading the file to the JPEG search, runs on a canvas in your tab; the image is not uploaded or stored by SopKit.`,
		features: [
			"Opens at 350 × 150 pixels with a 20 KB cap, editable for any form",
			"Fits the signature on a white canvas without stretching or cropping",
			"Contrast and Brightness sliders to whiten grey phone-photo paper",
			"Optional pure black and white mode with an adjustable ink threshold",
			"Twelve-round JPEG quality search that lands just inside the KB limit",
			"Live output size readout with an over-limit warning",
		],
		howToUse: {
			name: "How to resize a signature to under 20 KB",
			steps: [
				{ name: "Crop and upload", text: "Crop your scan or photo tightly around the signature, then upload the image file." },
				{ name: "Match the form", text: "Set Width (px), Height (px) and Max KB Limit to the values in the exam or job notice; the defaults are 350, 150 and 20." },
				{ name: "Clean the background", text: "Raise Contrast and Brightness until the paper is white and the ink is dark in the Signature Output preview." },
				{ name: "Use monochrome if needed", text: "Tick Force Pure Black & White and move the Ink Darkness Threshold until strokes are solid and specks are gone." },
				{ name: "Check and download", text: "Confirm the reported KB is inside the limit, then press Download Clean Signature." },
			],
		},
		faqs: [
			{ question: "What size should a signature be for online forms?", answer: "It depends on the notice, but 350 × 150 pixels in JPG under 20 KB is a common requirement and is this tool's default. Change the fields if your form states different values." },
			{ question: "My signature looks grey. How do I make the background white?", answer: "Increase Contrast and Brightness. If that is not enough, turn on Force Pure Black & White, which turns every pixel fully white or fully black around the threshold you set." },
			{ question: "Will the signature be stretched to fit 350 × 150?", answer: "No. It is scaled to fit inside the box with its proportions unchanged and centred on white, so a signature of a different shape gets white margins." },
			{ question: "The portal says my file is too small. What can I do?", answer: "Some forms set a minimum such as 10 KB. Increase Width and Height within the allowed range, or turn monochrome off so the image carries more detail." },
			{ question: "Is my signature uploaded to SopKit?", answer: "No. The image is processed on a canvas in your browser and the JPG is saved straight to your device." },
		],
		seoDescription: "Resize a scanned signature to 350×150 px under 20 KB for exam and job forms. Whiten the paper, add contrast and download a JPG without uploading it.",
	},
};
