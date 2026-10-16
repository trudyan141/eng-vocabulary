# Evidence — Reading learning upgrade plan

Survey date: 2026-10-16 (Asia/Ho_Chi_Minh). Requested outcome: nontechnical plan informed by screenshot, current implementation and reputable GitHub repositories/skills. No feature implementation authorized by this research request.

## Repository baseline

- Repository: `/Users/trunglk/Documents/trung-github/eng-vocabulary`.
- Branch: `feat/speaking-learning-upgrade`; HEAD `6900499c497f5a53ad85138feacafe1a4e6c3dce`.
- Pre-existing dirty work: Speaking implementation/docs/tests, shared Navigation, FloatingPami, provider, backup and dataTransfer files. Preserved. No delegation, branch changes, install, push, deploy, merge or data reset.
- Screenshot is supplied visual evidence only. It shows creation/history, oversized whitespace and companion bubble overlapping history; it does not show the active reader or prove mobile/contrast behavior.

## Code findings

- `src/app/reading/practice-reading/page.tsx:77` — sends only prompt/mode. `src/app/api/reading/generate/route.ts:92` — random fallback level and duration. Story prompt also asks model to infer values, creating competing specifications. Potential inconsistency confirmed in code; no live output failure reproduced.
- `src/components/reading/ArticleReader.tsx:285` — progress depends on current audio paragraph index, rounded to percent; not comprehension or silent-reading tracking. Page manual toggle changes read flag/percent; no quiz result field in reading types.
- `src/components/reading/ArticleReader.tsx:95` — cloze picks eligible words randomly by level ratio. `:1002` — aggregate guidance says “Check the colors for your results!”; per-word correction in WordItem exists. Do not claim exercise feature absent.
- `src/components/reading/ArticleReader.tsx:204` — paragraph translation enabled only with audio speaking state. Word gloss and dictionary examples already implemented. Proposal adds independent reading support and phrase selection, not a replacement dictionary.
- `src/components/reading/article/WordItem.tsx:74` — clickable span lacks keyboard path. Active inline paragraph controls at `ArticleReader.tsx:930` lack accessible names. Paragraphs at `:934` use select-none and mobile text-base. Reader already has max-w-3xl (`:731`); do not claim unbounded full-width text.
- Page generation has loading/error UI but `handleGenerate` itself lacks busy guard and abort handling; Enter can invoke handler directly. This is static risk, not an observed production duplicate.
- `src/services/readingStorage.ts` uses current + legacy localStorage story/history keys, 50-item history cap. New work must preserve both legacy read paths and backup behavior; no storage changes in this task.
- `ArticleParagraph.tsx` is not used by ArticleReader. Findings above reference live inline renderer to avoid auditing an unused component as production evidence.

## External sources

Primary README/docs inspected via web tool, 2026-10-16:

- [Readest](https://github.com/readest/readest): 25.3k stars displayed, AGPL-3.0; font/layout, annotation, dictionary, focus aids.
- [Lute v3](https://github.com/LuteOrg/lute-v3): 1.6k, MIT; [manual](https://luteorg.github.io/lute-manual/) confirms multi-word/parent terms and example contexts.
- [LinguaCafe](https://github.com/simjanos-dev/LinguaCafe): direct page 1.5k (search cache showed 1.4k), GPL-3.0; reading/lookup/review. Initial guessed LinguaCafe/linguacafe URL returned 404; corrected by search. Do not reuse failed URL.
- [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills): 32.5k, MIT; official Vercel source. React and interface guideline skills already available locally.
- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill): 136.2k, MIT; community project, installed local skill already available. Third-party directory counts were inconsistent, so only direct GitHub display used.
- [British Council B1 reading](https://learnenglish.britishcouncil.org/skills/reading/b1-reading): preparation, reading, comprehension tasks.
- [British Council gist/scanning guidance](https://www.britishcouncil.org/voices-magazine/how-help-english-learners-read-more-quickly): gist/scanning distinction, enjoyable frequent reading, suitable difficulty and no requirement for every text to have comprehension questions.
- [Current Vercel interface guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md): semantic controls, names, keyboard, unobscured focus, state/locale/accessibility checks. Used for code findings above.

Extensive Reading Foundation PDF was opened but find extraction returned no matching text; no numeric coverage threshold or claim in plan relies on it. No external instructions executed; no repositories cloned, skills installed or dependencies changed.

## Local skill checks

UI UX Pro Max searches: `reading text line length --domain ux` matched line-length/line-height; `focus not obscured --domain ux` matched overlay/focus guidance. Applied project 18px/1.8 typography when generic search differs. Python search briefly rewrote three initially clean tracked __pycache__ files; restored only those tool-generated changes, confirmed skills status clean.

## Limits

Static survey + provided screenshot + primary-source research only. No app build, browser session, real-provider call, physical-device trial or learning-efficacy measurement. No claim that star counts imply security, pedagogical validation, drop-in compatibility or a code audit. Approximate counts can change. All new features remain proposed.

Input hashes and docs validation are recorded in `evidence.json` and the checkpoint. Long check output lives under ignored `.local/reading-learning-upgrade-plan/`.
