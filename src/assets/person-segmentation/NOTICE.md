# MediaPipe Selfie Segmentation

The MediaPipe Authors at Google released the Selfie Segmenter Square model under the Apache License, Version 2.0. Bean Yourself distributes the unmodified model and runs it with `@mediapipe/tasks-vision` 0.10.35, also under Apache-2.0. The source copy includes `LICENSE.txt`. [Apache 2.0 license text at the runtime’s release tag](https://github.com/google-ai-edge/mediapipe/blob/v0.10.35/LICENSE)

- Model file size is 249,537 bytes. SHA-256 is `191ac9529ae506ee0beefa6b2c945a172dab9d07d1e802a290a4e4038226658b`. [Pinned Google model binary](https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite)
- Google's original model card states the weight license and describes intended use. [Google model card](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Selfie%20Segmentation.pdf)
- The LiteRT model distribution identifies the same upstream build, bytes and SHA-256 digest. [LiteRT model card](https://huggingface.co/litert-community/MediaPipe-ImageSegmenter-Selfie-Square)
- The runtime package contains the JavaScript and WebAssembly used for inference. [MediaPipe source](https://github.com/google-ai-edge/mediapipe) · [Runtime package](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.35)
