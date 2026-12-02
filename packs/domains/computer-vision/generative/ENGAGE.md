# Generative data

| Skill | Use when |
|---|---|
| `gas-cv-generative-aug` | Adding synthetic or diffusion images to train, never to val |
| `gas-cv-diffusion-finetune` | Fine-tune a diffusion model for that synthetic set |
| `gas-cv-controlnet` | Condition diffusion on edges, depth, or pose |
| `gas-cv-inpainting` | Fill a masked region |
| `gas-cv-super-resolution` | Upscale or restore, then measure the downstream metric |

Rendering and diffusion are data tools. The metric stays on real images (`gas-cv-metrics`, `gas-cv-domain-shift`).
