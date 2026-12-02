# Deployment

Export stays in `gas-cv-export-runtimes`. One FastAPI process stays in `gas-cv-model-serving`. Raspberry Pi and Jetson stay in `gas-cv-edge-deploy`.

| Skill | Use when |
|---|---|
| `gas-cv-triton` | A Triton model repository |
| `gas-cv-deepstream` | A DeepStream pipeline on the device |
| `gas-cv-web-infer` | ONNX Runtime Web or WebGPU in a browser |
| `gas-cv-coreml-app` | A Core ML model inside an Apple app |
| `gas-cv-litert-android` | LiteRT or TFLite inside an Android app |
| `gas-cv-hailo-coral` | A Hailo accelerator or a Coral Edge TPU |
| `gas-cv-cloud-serve` | A SageMaker or Vertex endpoint |
| `gas-cv-batch-infer` | An offline pass over many images |
| `gas-cv-stream-scale` | Many live cameras on one GPU |
| `gas-cv-infer-cost` | Money or GPU-time per prediction |

GPU memory stays in `gas-cv-performance`.
