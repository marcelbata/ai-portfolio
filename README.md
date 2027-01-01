# Marcel BATAMACK — Applied AI Portfolio

A portfolio of commercially focused prototypes for exploration and interviews. No actual customers, revenue, admissions decisions, or production performance are represented.

## 001 — LeadLens
A bilingual admissions inquiry triage tool. This prototype routes text into five categories, flags uncertain predictions for a human reviewer, suggests an administrative next action, supports manual overrides, and exports an Excel-compatible CSV.

**Why:** agencies and admissions teams spend time routing repetitive questions. Recent [workflow automation demand](https://www.upwork.com/freelance-jobs/apply/Workflow-Automation-Developer-GoHighLevel-n8n-Integration_~022134989833786697860/) and [lead qualification work](https://www.upwork.com/freelance-jobs/apply/HubSpot-Automation-Engineer-Claude-n8n-Apollo-Clay_~022132585468742939722/) indicate related commercial needs, not proof of product-market fit. Target customer: small education consultancies and international admissions teams. Hypothesis: a paid CRM integration and recurring support; no sales are implied.

**Architecture:** browser-only ES modules, Unicode tokenization and accent normalization, multinomial Naive Bayes with Laplace smoothing, vocabulary coverage/margin/score abstention, review queue, CSV export. No APIs, dependencies or network transmission of inquiries. All training and sample content is synthetic. Model score is uncalibrated and not a measure of real-world correctness. Production would require representative consented training data, independent evaluation, calibration, privacy/security review, identity and CRM integration, and operational monitoring.

**Run locally:** from repo root: `python3 -m http.server 8000 --directory dist`. Open http://localhost:8000. **Tests:** `node --test tests/*.test.mjs` (Node 18+). Test cases are authored synthetic smoke cases, not a performance benchmark.

**Hosting:** static website; GitHub Pages supports free non-commercial portfolios and demonstrations from public repositories. Production SaaS requires separate compliant hosting. The site has no billing or production accounts.


## 002 — StayBrief
Multilingual hotel reception evidence retrieval with dated source cards, safe handoff and a reproducible lexical-versus-concept retrieval benchmark. [Demo](https://marcelbata.github.io/ai-portfolio/projects/staybrief/) · [Product, method and evaluation](STAYBRIEF.md). No paid APIs, live transport lookup or generative model.
