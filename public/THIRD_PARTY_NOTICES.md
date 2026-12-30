# Third-Party Open-Source Notices

SopKit integrates open-source libraries and compatible components under their respective open-source licenses. Original copyright and license notices are preserved below.

---

## 1. Bean Yourself (`https://github.com/07rjain/Bean-yourself`)

```
MIT License

Copyright (c) 2026 JellyKit Community contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 2. JellyKit i18n (`https://github.com/paipiange/jellykit-i18n`)

```
MIT License

Copyright (c) 2026 paipiange

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 3. MediaPipe Selfie Segmentation Model & Runtime

The MediaPipe Authors at Google released `@mediapipe/tasks-vision` (v0.10.35) and the unmodified Selfie Segmenter Square (`selfie_segmenter.tflite`, SHA-256 `191ac9529ae506ee0beefa6b2c945a172dab9d07d1e802a290a4e4038226658b`) model under the **Apache License, Version 2.0**. Full Apache 2.0 license text is stored at `src/assets/person-segmentation/LICENSE.txt`.

---

## 4. Key Browser Processing Dependencies

- `@breezystack/lamejs` (LAME in JavaScript, <https://lame.sourceforge.net>) — LGPL-3.0-or-later (dynamically loaded on-demand in client browser for MP3 encoding). SopKit uses a changed copy, made faster in December 2026. Its source, with a list of the changes, is in `src/lib/engines/lame/`, under the same licence.
- `@jspawn/qpdf-wasm` & `qpdf` — Apache-2.0
- `@jsquash/avif`, `@jsquash/jpeg`, `@jsquash/jxl`, `@jsquash/oxipng`, `@jsquash/qoi` — Apache-2.0 / BSD-3-Clause / Mozilla-2.0
- `pdfjs-dist` — Apache-2.0
- `pdf-lib` — MIT
- `tesseract.js` & `@tesseract.js-data/eng` — Apache-2.0
- `sql.js` — MIT
- `wasm-src/sums` (checksums of large files), built with the Blood compiler and its standard library, Copyright (c) 2026 Anomaly — MIT
- `wasm-src/gif` (the GIF frame encoder), built with the Blood compiler and its standard library, Copyright (c) 2026 Anomaly — MIT
- `mermaid`, `three`, `docx`, `mammoth`, `pptxgenjs`, `read-excel-file`, `write-excel-file`, `papaparse`, `jszip`, `fflate`, `ag-psd`, `heic-to`, `utif`, `gifenc`, `gifuct-js`, `imagetracerjs`, `jsbarcode`, `qrcode`, `jsqr`, `ical.js`, `pkijs`, `asn1js`, `prettier`, `terser`, `dompurify`, `marked`, `markdown-it`, `turndown`, `yaml`, `smol-toml`, `json5`, `jsonc-parser`, `jsonrepair`, `lossless-json`, `fast-json-patch`, `jsonpath-plus`, `quicktype-core`, `mathjs`, `gpt-tokenizer`, `libphonenumber-js`, `iban`, `colorjs.io`, `exifr`, `@tmcw/togeojson`, `@terraformer/wkt`, `@placemarkio/check-geojson` — licensed under their respective MIT, Apache-2.0, ISC, or BSD licenses in `node_modules/*/LICENSE*`.

---

## 5. Liberation Sans fonts

The EPUB to PDF converter embeds Liberation Sans, as shipped with pdfjs-dist, in the PDF files it makes.
Copyright (c) 2007 Red Hat, Inc. Licensed under the GNU General Public License, version 2, with the Liberation font
exception, which allows embedding the fonts in documents. The full licence text is served next to the font files at
`/vendor/fonts/LICENSE_LIBERATION.txt`.
