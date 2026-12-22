# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, equally important:

- **Recruiters and HR screeners** at Indonesian insurers, regulators/public institutions and data or risk analytics employers. They arrive from the link on the CV or LinkedIn while screening applicants, often on a phone, and decide within a minute or two whether to shortlist.
- **Hiring managers and senior actuaries** who open the same page to judge technical depth: they read the thesis and research results closely and check that claims hold up.

## Product Purpose

A personal portfolio for Muhammad Arsyad As-Shadiqi Chairahman, an actuarial science graduate (IPB University, 2026), used to win interviews for actuarial, risk management, insurance and financial/risk analytics roles. Success is a shortlist or interview request: the recruiter finds the headline facts fast and the technical reader finds real evidence behind them.

## Positioning

Insurance-side actuarial experience (current actuarial intern at Asuransi ASEI working on PSAK 117 / IFRS 17 reserves) combined with regulator-side insurance data work (LPS) and quantitative research with real published results (CIR-based multi-life annuity pricing thesis; Monte Carlo variance reduction; option-spread hedging). PAI CF3 and CF4 passed; GPA 3.61, Cum Laude.

## Operating Context

- Visitors usually come from the CV PDF link or LinkedIn; the CV itself is also downloadable from the page.
- Target employers: insurance companies, regulators and public institutions (e.g. OJK, LPS, BI), and general data/risk analytics employers. Actuarial consulting firms are not a current priority.
- Hosted on GitHub Pages at https://arsyadchairahman-project.github.io as a single static `index.html`.

## Capabilities and Constraints

- Static HTML/CSS/JS only; no build step, no framework.
- English only (owner decided against an EN/ID toggle).
- The page must work on phones, in light and dark mode.
- A public copy of the CV without the phone number is published; the phone number must not appear on the site.
- Link preview card (`og-card.png`) shows name, role, GPA and PAI exams; it must be kept in sync with the page when facts change.
- No replica dashboards from internships (owner decision: confidentiality and no invented numbers).
- The insurer liquidity stress-test project (Python time series, compound Poisson Monte Carlo and a Streamlit dashboard on synthetic data, Dec 2026; repo ai-risk-forecasting-lab) is a personal project, labelled "Personal project". The PCA/ML stock project was removed from the site at the owner's request.
- The HR analytics project (SQL + Power BI on a synthetic NgulikData dataset, Dec 2026) is a personal project, labelled "Personal project". All other projects except the thesis are team work by 4 students (Monte Carlo and option-spread papers also list a faculty supervisor as fifth author) and must stay labelled as such. The Monte Carlo paper is a draft, not published.
- Thesis code publication is on hold (IPB holds thesis copyright).
- Owner wants intro and About kept short and unembellished; the thesis is the only solo research project, the HR analytics project is personal, and team projects must not be presented as individual skills (About table marks them "team").
- ASEI internship tools: mostly Excel (owner statement).

## Brand Commitments

- Full name "Muhammad Arsyad As-Shadiqi Chairahman" is the page title; "As-Shadiqi" must never break across lines.
- Real photo (`photo.jpg`, 200 px source) is used in the hero and as the favicon.
- Organization logos supplied or sourced: IPB, ASEI, LPS, BRI (`assets/orgs/`); credits in `assets/logos/CREDITS.txt`.

## Evidence on Hand

- Thesis (Drive PDF, no appendices): MAPE 2.88 % test / 9.75 % training; net monthly premiums Rp17,924.66–18,328.49 across four scenarios (Table 7); BI7DRR Jan 2019–Dec 2025; TMI 2023; family aged 30, 27, 3, 1; 15-year term.
- Monte Carlo article draft: 1,340 claims, five-lognormal mixture (KS p = 0.99), analytical VaR95 41,406 / TVaR95 46,203, efficiency 1.74× (SS, VaR) and 2.87× (IS, TVaR).
- Option-spread capstone: 2024 gold futures, volatility 15.14 %, probability of profit 49.8 % vs 28.3 %, max-profit range 41.8 % vs 1.9 %.
- LPS: 800+ insurer financial statements standardized.
- Certificates supplied by the owner (not published): PAI CF4 = A40 Akuntansi, passed Oct 2024, letter 0536/KP/PAI/X/2024; PAI CF3 = A30 Ekonomi, passed Mar 2025, letter 1024/KP/PAI/III/2025; Udemy Mastering IFRS 17 (UC-529fdadf-bc5e-4261-9189-a9a972419526, Jun 2026, 4.5 h); Coding Studio Fundamental Python (14 Jan 2026) and Fundamental Database MySQL (15 Jan 2026).
- Absent and must not be fabricated: PCA project results, dates/credentials for the Forage and Coursera certificates, BI-Rate monthly series and CIR fitted path, AAID/ASSA logos, testimonials, any internship metrics beyond the CV. Missing certificate fields stay blank (no dashes).

## Product Principles

1. Every claim on the page traces to the CV or a project document; nothing is invented or inflated.
2. Recruiter first screen: a compact get-to-know-me intro; role, current job, GPA, PAI exams, CV download and one-click email are visible without scrolling.
3. Depth on demand: technical readers can open full results, data tables and source papers.
4. Credit is explicit: team work is labelled, sources and licenses are recorded.
5. Personal data stays minimal: email and LinkedIn only.

## Accessibility & Inclusion

Readable on phones and in both colour schemes; charts carry a text/table alternative; keyboard-operable project browser.
