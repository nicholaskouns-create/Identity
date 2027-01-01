# Vision model for Iconographia

`mobilenetv2-12-int8.onnx` — MobileNet v2-1.0, int8, from the ONNX Model Zoo (github.com/onnx/models, validated/vision/classification/mobilenet), Apache License 2.0 (`LICENSE-onnx-models-Apache-2.0.txt`). ImageNet-1k classifier; `imagenet-labels.txt` is the zoo's synset list. Input 1×3×224×224, RGB scaled to [0,1], normalized by mean (0.485, 0.456, 0.406) and standard deviation (0.229, 0.224, 0.225). Runs in the browser with onnxruntime-web; no server.

It recognizes the 1000 ImageNet classes only: everyday objects and animals, not iconographic subjects. Its labels on an engraving are what a modern photo classifier sees in it, recorded as such.
