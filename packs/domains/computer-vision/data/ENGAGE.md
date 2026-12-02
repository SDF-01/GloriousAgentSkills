# Data engine

Labels, schemas, simulator images, and the version a run trained on. The foundation crawl (license, dedup, shards) stays in `../foundation/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `gas-cv-sim-data` | Isaac Sim, Unity Perception, or BlenderProc images |
| `gas-cv-auto-label` | A teacher proposes labels a person still accepts |
| `gas-cv-dataset-qa` | Review the set in FiftyOne before training |
| `gas-cv-data-contract` | A versioned schema for each record |
| `gas-cv-privacy-redaction` | Blur faces, plates, or contact text before sharing |
| `gas-cv-dataset-card` | Describe the dataset. Not a model card |
| `gas-cv-long-tail` | Mine an unlabeled pool for rare classes |
| `gas-cv-label-ontology` | Class definitions and ontology versions |
| `gas-cv-labeler-qa` | Agreement between labelers |
| `gas-cv-data-versioning` | Pin the files with DVC or LakeFS |

Active learning, frame sampling, and the registry or shadow path stay in the skills that already owned them: `gas-cv-fm-continuous-training`, `gas-cv-video-data`, and `gas-cv-fm-evaluation`.
