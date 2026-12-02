---
name: cv-foundation-flywheel
description: Use when running one iteration of an in-house vision foundation platform, from the question and data version through train, gates, shadow deploy, and the next collection pass.
---

# One foundation iteration

This is the loop. Open the named skill for the step you are in. Do not skip the question, the license gate, or the eval gate.

## Existing task model

If a detector, segmenter, or classifier is already in the repo, do not open with pretraining. Run `cv-assess-existing`, then `cv-improve-loop`. Come back here only when that loop says the encoder features are the limit.

## Before any GPU

Write one sentence: what this iteration is allowed to change, and what number would make you keep the checkpoint.

Examples: "Another 10M licensed images should move the frozen linear probe by at least one point." "A distilled student should match the teacher within the gate on the internal suite."

If you cannot write the sentence, stop. A cluster run without a question is how the platform fills disks.

Set a compute cap in GPU-hours before launch (`cv-fm-architecture`). Stop when the cap is hit even if the loss is still falling.

## Steps

1. **Registry.** Read the last promoted encoder: data version, commit, eval file, embedding dim (`cv-fm-continuous-training`). Iteration 0 has no promotion. Use a public checkpoint you may use (DINOv2 or CLIP, `cv-vision-language`) as the teacher or baseline, and say so.
2. **Data.** `cv-fm-data-sourcing`, then `cv-fm-data-curation`, then `cv-fm-data-shards`. Stop if any included row has an unknown license. Splits are by source id, already frozen.
3. **Stage choice.** Smallest stage that can answer the sentence:
   - new encoder or a new objective: `cv-fm-pretraining`
   - more steps on the same objective: `cv-fm-distributed-train` resumed from the last good checkpoint
   - a head, a probe, LoRA, or a smaller student: `cv-fm-adaptation`
4. **Train.** `cv-fm-distributed-train`. Single GPU proves the step. Then the cluster. NaN loss or a dead data loader stops the run. Save on SIGTERM.
5. **Gates.** `cv-fm-evaluation` on the frozen suite. A failed gate does not deploy. Write the numbers from the run file.
6. **Ship a smaller model only if the sentence asked for one.** Distill in `cv-fm-adaptation`, then export with `cv-export-runtimes`. Task APIs stay in `cv-model-serving`. Vector APIs are `cv-fm-embeddings-platform`.
7. **Shadow, then maybe A/B.** `cv-fm-continuous-training`. Shadow logs scores. Promotion is a registry write after shadow matches the gate. A/B is after that, not instead of it.
8. **Collect.** Production misses and drift slices go to the labeling queue (`cv-labeling`) and the next ledger. They do not get concatenated into yesterday's train shards.

## Iteration record

Append one JSON object (or one MLflow run) before you call the iteration done:

```json
{
  "iteration": 4,
  "question": "probe +1 point from source X",
  "data_version": "2026-04-02",
  "code_commit": "<git sha>",
  "checkpoint": "registry://encoder/4",
  "gates": {"internal_probe": 0.61, "previous": 0.60, "passed": true},
  "decision": "promote"
}
```

`decision` is `promote`, `reject`, or `continue`. Reject still gets a record.

## Stop

- License unknown or non-commercial data in a commercial train.
- Gate fail.
- Loss NaN, or throughput collapsed and you have not profiled it.
- Compute cap exceeded.
- The same data version and code commit as the last promotion (nothing new to learn).

## Do not

- Do not pretrain from random init on a web crawl because a downstream detector was weak. Fix the head and the labels first (`cv-detection`, `cv-training`).
- Do not deploy the checkpoint that was still training when the job died.
- Do not treat a demo image as a gate.
