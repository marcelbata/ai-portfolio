# 002 — StayBrief
## Product
A local multilingual evidence desk for small Guangzhou accommodation teams. It answers narrow recurring guest questions from a dated register, identifies superseded guidance, and routes uncertain requests to staff. It does not book travel, give immigration advice, or provide live times. The [municipal tourism bureau's June 2026 response](https://wglj.gz.gov.cn/xxgk/qt/rdjyzxta/rdjy/content/post_10860678.html) describes an explicit need for multilingual support across hotels, airports and attractions. The service already offers translation assistance; this prototype explores a complementary staff workflow, not a substitute. Commercial hypothesis: a one-off setup fee for a property-specific FAQ and ongoing document updates. No customer interviews, revenue or willingness to pay have been validated.

## Architecture
Static browser ES modules; 12 curated cards (8 public including one historical, 4 fictional property policies). Three authored translations per card. Source snapshots checked 2027-01-01. BM25 baseline uses Latin words and Han characters over title and all translations. Enhanced retrieval matches curated multilingual concept aliases, prioritizes complete concept sets, then bounded BM25, and penalizes superseded cards. A conservative decision gate requires one full non-superseded topic and rejects obvious real-time, guarantee, or unsupported requests. Only the matching authored translation is shown; there is no generative model or vector database. Scores are not probabilities. The older May source remains visible only as historical evidence for the Gaozeng exit; the new December source is not applied to unrelated routes.

Sources: [December Transport Bureau guide](https://www.gz.gov.cn/zwfw/zxfw/jtfw/content/post_11132091.html), [May English visitor guide](https://www.gz.gov.cn/guangzhouinternational/visitors/travellinginGZ/content/post_10808184.html), [June tourism bureau response](https://wglj.gz.gov.cn/xxgk/qt/rdjyzxta/rdjy/content/post_10860678.html). The source facts are paraphrased in the curated cards. No affiliation or real property is implied.

## Reproduce
From repository root: `python3 -m http.server 8000 --directory dist`, visit `http://localhost:8000/projects/staybrief/`. Node 18+:
```sh
node --test tests/*.test.mjs
node tests/staybrief-eval.mjs
```

## Evaluation
42 authored questions frozen before implementing the search module; 33 answerable and 9 unsupported/multi-topic. Not independently collected or externally annotated. The four visible development scenarios are separate smoke cases. Evaluation compares whether the expected current card appears in top 3 (not whether it was selected), and whether the actual response matches the fixture's expected card/handoff. The same fixture evaluates both retrieval methods. No post-evaluation threshold tuning.

| Metric | Measured |
| --- | --- |
| BM25 Recall@3 (answerable) | 29/33 (87.9%) |
| Concept-enhanced Recall@3 | 33/33 (100%) |
| Coverage | 31/42 (73.8%) |
| Correct among answered | 31/31 (100%) |
| Correct handoff (unsupported) | 9/9 |
| False rejections (answerable) | 2/33 (6.1%) |

These small-sample results are not deployment estimates. Two Chinese cases were conservatively rejected: a broad direct-rail alias collided with the specific Gaozeng topic; mixed-script T3 token boundaries missed a valid direct-rail query. Both appear in the saved result; no threshold was lowered to improve them. Tests verify the outdated exit, multilingual route distinctions, and refusal to guarantee nighttime operations. A production evaluation should collect real visitor questions across properties and languages, evaluate novel paraphrases/adversarial inputs, add a stronger retrieval model, enforce document expiry and staff approval, and protect customer information. The curated alias gate cannot recognize all out-of-scope questions, mixed intents or temporal requests. It is not a general-purpose RAG system.

See [fixture](tests/staybrief-cases.json) and [results](staybrief-results.json).
