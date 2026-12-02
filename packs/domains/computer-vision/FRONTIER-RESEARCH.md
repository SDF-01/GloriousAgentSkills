# Frontier vision research

Survey date: 2026-12-02. Every link below was opened or returned as an arXiv page during this review. Papers that were only named in passing, and were not opened, are not listed.

This note is the reading list and the gap list. The skills under `frontier/skills/` turn the gaps into design checks. They are not summaries of the papers.

## Reading list

### Backbones and scaling

| Paper | Year | Link | Takeaway |
|---|---|---|---|
| Zhai, Kolesnikov, Houlsby, Beyer. Scaling Vision Transformers. Google Research. | 2022 | https://arxiv.org/abs/2106.04560 | Error, data, and compute trade off. Fit the curve on your proxies before you buy the next run. |
| Dehghani et al. Scaling Vision Transformers to 22 Billion Parameters. Google Research. | 2023 | https://arxiv.org/abs/2302.05442 | A 22B ViT needed model-parallel sharding and a stability recipe, not a wider copy of ViT-B. |
| Beyer et al. FlexiViT: One Model for All Patch Sizes. Google Research. | 2023 | https://arxiv.org/abs/2212.08013 | Randomize patch size in training if one checkpoint must serve several compute budgets. |
| Dehghani et al. Patch n' Pack: NaViT. Google DeepMind. NeurIPS 2023. | 2023 | https://arxiv.org/abs/2307.06304 | Pack native-resolution images into one sequence. Do not squash every photo to a square. |
| Riquelme et al. Scaling Vision with Sparse Mixture of Experts. Google Brain. | 2021 | https://arxiv.org/abs/2106.05974 | A sparse ViT can match a dense one at lower inference compute if routing is measured. |
| Bolya et al. Token Merging: Your ViT But Faster. Cited by Minderer et al. | 2023 | https://arxiv.org/abs/2210.09461 | Merge similar tokens to cut sequence length. Measure the dense-task drop, not only classification. |

### Self-supervised objectives

| Paper | Year | Link | Takeaway |
|---|---|---|---|
| He, Chen, Xie, Li, Dollár, Girshick. Masked Autoencoders Are Scalable Vision Learners. Meta FAIR. | 2022 | https://arxiv.org/abs/2111.06377 | High-ratio pixel reconstruction with a light decoder. The encoder never sees mask tokens. |
| Zhou et al. iBOT. ByteDance and JHU. | 2022 | https://arxiv.org/abs/2111.07832 | Masked prediction of an online teacher tokenizer, plus a class-token distillation. |
| Assran et al. I-JEPA. Meta FAIR. | 2023 | https://arxiv.org/abs/2301.08243 | Predict target-block embeddings from a context block. Do not reconstruct pixels. |
| Oquab et al. DINOv2. Meta AI Research and Inria. | 2023 | https://arxiv.org/abs/2304.07193 | Curated data plus a scaled teacher-student recipe, then distill the 1B teacher. |
| Siméoni et al. DINOv3. Meta AI Research. | 2025 | https://arxiv.org/abs/2508.10104 | Long schedules degrade dense maps. Gram anchoring is the fix they measured. |
| Darcet, Oquab, Mairal, Bojanowski. Vision Transformers Need Registers. Meta FAIR and Inria. | 2024 | https://arxiv.org/abs/2309.16588 | High-norm background tokens are a scratchpad. Extra register tokens keep that off the patch grid. |

### Image-text pretraining

| Paper | Year | Link | Takeaway |
|---|---|---|---|
| Radford et al. Learning Transferable Visual Models From Natural Language Supervision. OpenAI. | 2021 | https://arxiv.org/abs/2103.00020 | Batch softmax contrastive learning on image-text pairs. The batch is the negative set. |
| Zhai, Mustafa, Kolesnikov, Beyer. Sigmoid Loss for Language Image Pre-Training. Google Research. | 2023 | https://arxiv.org/abs/2303.15343 | Pairwise sigmoid loss removes the global softmax. Batch size and loss scale separate. |
| Tschannen et al. SigLIP 2. Google DeepMind. | 2025 | https://arxiv.org/abs/2502.14786 | Stage sigmoid loss, captioning, self-distillation, and masked prediction. NaFlex keeps aspect ratio. |
| Yu et al. CoCa. Google Research. | 2022 | https://arxiv.org/abs/2205.01917 | One graph, contrastive loss on unimodal embeddings and a captioning loss on the decoder. |

### Vision-language model design

| Paper | Year | Link | Takeaway |
|---|---|---|---|
| Liu, Li, Wu, Lee. Visual Instruction Tuning (LLaVA). UW-Madison and Microsoft Research. | 2023 | https://arxiv.org/abs/2304.08485 | A vision encoder, a connector, and an LLM. Instruction data can be text-generated. Say if a teacher VLM wrote it. |
| Beyer et al. PaliGemma. Google DeepMind. | 2024 | https://arxiv.org/abs/2407.07726 | Image plus a task prefix, text out, including locations as tokens. Transfer is the point of the base. |
| Chen et al. InternVL. Shanghai AI Lab and partners. | 2024 | https://arxiv.org/abs/2312.14238 | Scale the vision tower, then align it to a language model in stages. |
| Wang et al. Qwen2-VL. Alibaba Qwen Team. | 2024 | https://arxiv.org/abs/2409.12191 | Dynamic resolution and 2D rotary positions. Compress 2x2 visual tokens before the LLM. |
| Xiao et al. Florence-2. Microsoft. | 2023 | https://arxiv.org/abs/2311.06242 | One sequence model, many tasks via a prompt, fed by a large auto-annotation loop. |
| Deitke et al. Molmo and PixMo. Allen Institute for AI. | 2024 | https://arxiv.org/abs/2409.17146 | Open data collected without a proprietary VLM teacher. Pointing is a grounding channel. |
| Bolya et al. Perception Encoder. Meta FAIR. | 2025 | https://arxiv.org/abs/2504.13181 | The best features for language or for dense tasks may sit in intermediate layers. |

### Segmentation, detection, video, tokens

| Paper | Year | Link | Takeaway |
|---|---|---|---|
| Kirillov et al. Segment Anything. Meta FAIR. | 2023 | https://arxiv.org/abs/2304.02643 | A promptable mask model and a data engine built SA-1B. The loop is the product, not one checkpoint. |
| Ravi et al. SAM 2. Meta FAIR. | 2024 | https://arxiv.org/abs/2408.00714 | Streaming memory for video masks. Prompts on later frames correct the masklet. |
| Liu et al. Grounding DINO. IDEA and Tsinghua. | 2023 | https://arxiv.org/abs/2303.05499 | Language in the detector, not a CLIP score on crops. |
| Minderer, Gritsenko, Houlsby. Scaling Open-Vocabulary Object Detection (OWLv2). Google DeepMind. | 2024 | https://arxiv.org/abs/2306.09683 | Self-training boxes on web pairs. Rare-class AP is the number that moved. |
| Assran, Bardes, et al. V-JEPA 2. Meta FAIR. | 2025 | https://arxiv.org/abs/2506.09985 | Action-free video pretraining, then a small action-conditioned predictor for planning. |
| Esser, Rombach, Ommer. Taming Transformers (VQGAN). Heidelberg University. | 2021 | https://arxiv.org/abs/2012.09841 | A CNN codebook, then a transformer on the codes. |
| Yu et al. MAGVIT-v2. Google. | 2024 | https://arxiv.org/abs/2310.05737 | A shared discrete tokenizer for images and video is the bottleneck for an LLM-style generator. |

### Data engines

| Paper | Year | Link | Takeaway |
|---|---|---|---|
| Schuhmann et al. LAION-5B. LAION. | 2022 | https://arxiv.org/abs/2210.08402 | Billions of CLIP-filtered pairs, plus NSFW and watermark scores. Filtering is not a license. |
| Gadre, Ilharco, Fang, et al. DataComp. | 2023 | https://arxiv.org/abs/2304.14108 | Fix the training code and the eval. Compete on the filter. |
| Fang et al. Data Filtering Networks. | 2023 | https://arxiv.org/abs/2309.17425 | A filter model trained on high-quality data beats a filter that is merely good at ImageNet. |
| Xu et al. Demystifying CLIP Data (MetaCLIP). Meta FAIR. | 2023 | https://arxiv.org/abs/2309.16671 | Balance a raw pool against a metadata concept list. Do not only threshold a CLIP score. |

### Evaluation, grounding, interpretability

| Paper | Year | Link | Takeaway |
|---|---|---|---|
| Guan, Liu, et al. HallusionBench. University of Maryland. | 2024 | https://arxiv.org/abs/2310.14566 | Control questions separate language hallucination from visual illusion. |
| Song et al. Both Text and Images Leaked (MM-Detect). | 2024 | https://arxiv.org/abs/2411.03823 | Contamination can enter in text pretraining or in the vision stage. Report both. |
| Darcet et al. Vision Transformers Need Registers. | 2024 | https://arxiv.org/abs/2309.16588 | Read the feature map. High-norm background tokens are an interpretability failure, not a colormap. |

Thirty-seven sources. A 3D foundation-model skill was not added. Geometry skills already cover stereo, COLMAP, and NeRF or Gaussian splatting. A paper in that family was not opened in this pass, so it is not cited here.

## What the pack already covered

The gap analysis below is against the 184 skills that existed before this sub-pack.

`gas-cv-fm-pretraining` chooses MAE, DINO-style, or CLIP-style and points at the official configs. `gas-cv-fm-scaling`, `gas-cv-fm-stability`, `gas-cv-fm-patch`, and `gas-cv-fm-architecture` cover proxy curves, loss spikes, the patch grid, and GPU-hours. `gas-cv-fm-data-curation` covers dedup, NSFW, and mixture weights. `gas-cv-vision-language` runs CLIP, OpenCLIP, and DINOv2. `gas-cv-detection` runs Grounding DINO and now records OWLv2 self-training as the same task. `gas-cv-segmentation` runs SAM 2 inference. `gas-cv-videomae` and `gas-cv-action-recognition` cover clip models. `gas-cv-generative-aug` covers diffusion images for a train set. `gas-cv-fm-evaluation` is the internal gate and the model card.

## What was missing

- A sigmoid contrastive loss, and when it replaces softmax.
- Latent block prediction (I-JEPA, V-JEPA) as its own objective.
- Dense-feature collapse on long DINO schedules (Gram anchoring) and register tokens.
- Native aspect ratio and packed sequences, as opposed to one square size.
- A VLM design: encoder, connector, LLM, and whether a teacher VLM wrote the instructions.
- Which layer is read out, not only the final embedding.
- Discrete visual tokens versus continuous features.
- A data-filter experiment with the trainer held fixed.
- The SAM-style data engine, as opposed to calling a released SAM checkpoint.
- Token merging and a vision MoE as efficiency choices.
- Video pretraining whose second stage is an action-conditioned predictor.
- Eval that asks about contamination and about visual versus language failure.
- A design review that makes a team write these choices down before a cluster job.

## Proposed skills

| Skill | Purpose | Key sources |
|---|---|---|
| `gas-cv-frontier-router` | Pick one frontier skill. | This note |
| `gas-cv-frontier-design` | Walk a design doc before pretraining. | ViT-22B, DataComp, SigLIP 2 |
| `gas-cv-siglip` | Choose sigmoid versus softmax contrastive loss. | SigLIP, SigLIP 2, CoCa |
| `gas-cv-jepa` | Predict embeddings of masked blocks, not pixels. | I-JEPA, V-JEPA 2 |
| `gas-cv-dense-ssl` | Keep dense maps alive on a long teacher-student run. | DINOv2, DINOv3 |
| `gas-cv-vit-registers` | Add register tokens and inspect the feature map. | Darcet et al. |
| `gas-cv-native-resolution` | Pack native aspect ratios instead of squashing to a square. | NaViT, FlexiViT, Qwen2-VL, SigLIP 2 |
| `gas-cv-vlm-design` | Specify encoder, connector, LLM, and instruction provenance. | LLaVA, PaliGemma, InternVL, Qwen2-VL, Florence-2 |
| `gas-cv-layer-align` | Choose which layer is read for language or for dense tasks. | Perception Encoder |
| `gas-cv-visual-tokens` | Decide discrete codes versus continuous features. | VQGAN, MAGVIT-v2 |
| `gas-cv-data-filtering` | Compete on the filter with train and eval fixed. | DataComp, DFN, MetaCLIP, LAION-5B |
| `gas-cv-sam-engine` | Build a promptable-mask data loop. | SAM, SAM 2 |
| `gas-cv-token-merge` | Merge tokens only if the dense metric holds. | ToMe |
| `gas-cv-vision-moe` | Sparse experts only with a measured routing and a dense baseline. | V-MoE |
| `gas-cv-video-world` | Action-free video pretraining, then a small action head. | V-JEPA 2 |
| `gas-cv-frontier-eval` | Report contamination and the benchmark list before a headline number. | MM-Detect, HallusionBench |
| `gas-cv-vlm-grounding` | Separate language failure from visual failure, and require a pointer. | HallusionBench, Molmo |

OWLv2 is not a new skill. It is recorded on `gas-cv-detection`.
