# Pothole detector model

`pothole-detector.onnx` is the single-class YOLO26n pothole detector from [DarshanM0di/potholedetect](https://huggingface.co/DarshanM0di/potholedetect), pinned to model revision `f45b4f7` and SHA-256 `4b1a73a0ead1d08eb41bba6dd84d74e79dfd1bac2b41ba443b02c9e9f43588dd`.

The upstream model card identifies the weight as MIT licensed and describes its validation metrics as 80.9% precision, 66.0% recall, 73.9% mAP50, and 48.2% mAP50-95 on a held-out split from the same dataset. These are the model author's reported results; RoadGuard has not independently reproduced them. The card warns that performance varies by image conditions. The referenced training dataset is [Pothole IDTB2 on Roboflow Universe](https://universe.roboflow.com/bak-6b12k/pothole-idtb2).

The application runs inference through ONNX Runtime WebAssembly on the Next.js server. It uses a 0.45 confidence threshold and accepts only class 0. NMS is embedded in the exported ONNX model. Detection confidence and image-space box coverage are shown as triage signals. The model does not estimate physical dimensions, depth, repair material, or engineering severity; field inspection must establish those values.

Keep this model and attribution with the application when redistributing the project. Review the upstream model and dataset terms before using them for a municipal production service.
