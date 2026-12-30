# GIF frame encoder in Blood

`gif.wasm` makes one GIF frame: palette, dithering and LZW. It writes the same bytes as `src/lib/gif/encode-gif.ts` in about a third of the time. `src/lib/gif/gif-worker.js` uses the JavaScript encoder instead when the module does not load, is not supported or crashes.

[Blood](https://github.com/anomalyco/blood) is a young language without a promise of compatibility, so the built file is kept here next to its source. The site never builds it: `scripts/copy-vendor-assets.mjs` copies it to `public/vendor/blood/`, and `tests/unit/gif-same-bytes.test.ts` compares its output with the JavaScript encoder. Nothing else reads this folder.

## Building

Built with Blood 0.0.28 (`#de7e0ab5`) on Linux x86-64. The same version gives the same file, SHA-256 `706c415d6489e3762dea36270dc6c750346430e74b1b48a186176a41bc7af2d8`.

```sh
cd wasm-src/gif
export BLOOD_DB=$(mktemp -d)
blood load .
blood build --release --target wasm32-unknown-unknown --emit cdylib -o gif.wasm
cd ../..
node scripts/copy-vendor-assets.mjs
bun test tests/unit/gif-same-bytes.test.ts
```

Browsers keep files from `public/vendor` for some minutes. Give the module a new file name when the numbers that `src/lib/gif/blood-encoder.ts` passes to it change, so that a new page never meets an old module.
