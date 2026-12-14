# CSS ownership contract

Mandatory for every UI feature, bug fix and component update. Read with [design system](system.md). The previous repeated patch approach is prohibited.

## Cascade order

`theme → base → components → utilities → app-intents → app-components → app-states`

The order is declared once, before Tailwind import in globals.css. All authored selectors/keyframes belong to an application layer. Framework imports, font faces and Tailwind theme/variant declarations stay at root.

- `app-intents`: shared semantic button defaults, only in globals.css. These cannot override a component's explicit shape, size or paint. Never put component layout in a global intent selector.
- `app-components`: the owner of each component's layout and visual rules. This layer intentionally follows utilities, so a component class controls its geometry; use a prop or scoped modifier instead of trying to override it with conflicting utilities.
- `app-states`: reduced motion and shared recording states. Preserve media/attribute conditions when moving a rule. Normal component geometry does not belong here.

## Owners

| File | Responsibility |
| --- | --- |
| src/app/globals.css | Palette/type tokens, app shell, shared cards/actions, reading utilities and shared practice controls |
| src/components/roleplay/speaking-workspace.css | Speaking setup, transcript, composer, objectives and history |
| src/components/practice/history-controls.css | Shared history search/filter disclosure and pagination for Speaking, Reading and Dictation |
| src/components/practice/practice-workspace.css | Shared history archive shell/cards for Speaking/Reading/Listening; Reading/Dictation practice shell, rail, setup and Dictation player/answer/transcript surfaces |
| src/components/listening/dictation/dictation-learning.css | Generated Dictation setup, sentence controls, hint/alignment, picker, summary and transcript workspace layout; source modifier only for shared lesson grid |
| src/components/ui/LessonAudioPlayer.tsx + globals.css lesson-player rules | Shared visual lesson audio surface for Skills and Dictation; callers retain playback ownership |
| src/app/reading/today-news/news-sources.css | News toolbar spacing, source items, selection and destructive source actions |
| src/components/ui/popup.css | Shared native dialog popup for settings/tips, visible-viewport overlay geometry, zoom/keyboard bounds and scrolling |
| src/components/speaking/capture-review.css | Shared local recording review/measurements/status and IPA practice/progress bars in modal, word and sound cards; shared Popup and Switch keep their owners |
| src/components/speaking/speaking-assessment-result.css | Shared Speaking scores, criterion disclosures, corrections, recovery actions and rubric summary groups across Skills, chat, placement, Shadowing and IPA |
| src/components/reading/article/vocabulary-list.css | Shared Vocabulary Review panel, inline heading and separated word actions; imported directly by VocabularyList |
| src/components/reading/reading-learning.css | Reading setup selectors, learning views, shared ArticleReader typography custom properties, assistance/quiz/review surfaces |
| src/components/manga/floating-pami.css | All floating Pami geometry, menus, bubbles and gestures; shared archive/result visibility state prevents history or grading-feedback occlusion |
| src/components/feature-link.css | Illustrated feature links |
| src/components/example-sentence.css | Shared vocabulary example row: centered speaker/copy, wrapping and spacing |
| src/app/practice/practice.css | Practice hub |
| src/components/shadowing/shadowing.css | Shadowing setup, lesson/compare, media and cursor history layout; shared shell/player/Popup/Switch retain original owners |
| src/components/skills/assessment.css | Assessment hero modifiers (`.club-hero.assessment-hero`) and fixed-form fieldsets, takes/task list (`.assessment-fixed`) |
| src/components/skills/lesson-feedback.css | Lesson feedback/loading states and Skills dictation answer panel |
| src/components/practice/dictation-feedback.css | Shared Dictation/Skills nearest-correction word alignment |
| src/components/cloud/cloud-learning.css | Account/progress text wrapping and activity-row grid; shared Card/Popup/button tokens unchanged |
| src/components/read-aloud/read-aloud.css | Read Aloud setup, library, annotated reader, waveform recorder, score cards and word detail |

A selector has exactly one owner for the same complete layer/media/supports context, including selectors inside comma groups. A responsive or interaction variant is allowed; a repeated base declaration later in the file is not. Do not redefine another component in a route stylesheet. Do not style generic tags globally to repair one screen. Keep dynamic position/progress values in custom properties consumed by the owner; static positioning stays in CSS.

## Required workflow

1. Find the existing class and every selector that can match the element. Inspect component callers, intent/variant, utilities, responsive/state rules and inline style.
2. Reproduce with computed style and geometry. Identify the winning declaration and why it wins. Equal-looking selectors and import order are not a stable component API.
3. Edit/consolidate the owning rule. Delete obsolete patches and duplicate properties. Do not add `!important`, important utilities, unlayered route CSS or another broad selector to win a specificity contest.
4. Shared controls (`practice-submit`, mode choices, VI switch and icon actions) must not receive competing geometry/paint utilities at call sites. Expose a scoped modifier or component prop if a variant is necessary. Keep interaction hit area separate from visible track/icon geometry.
5. Run `npm run check:css` and `npm run check`. The guard parses every CSS source, including currently unused stylesheets. It blocks duplicate selector ownership across files, duplicate properties, unlayered selectors and importance escalation; JSX checks block important utilities and conflicting shared-control utilities.
6. Browser verification must cover the affected pages on narrow/mobile/desktop, all themes, focus/keyboard, expanded/collapsed, disabled/loading/error, reduced motion and route navigation. Use the production build for acceptance; development is for local investigation. For shared CSS, run the route sweep and shared control/card/audio checks. New input hashes invalidate old evidence.

The guard checks structural conflicts, not every possible intersection of different selectors or dynamic inline values. Computed-style/browser assertions remain required. A passing static check never justifies skipping visual inspection or claiming future CSS can never regress.

## Saved-word pronunciation

Each UK/US speaker shows its own accent label and IPA directly underneath in the always-visible saved-word header. Expansion controls examples, translations and detail; it never hides basic playback or IPA. Long IPA wraps within the header without truncating the word or pushing actions outside the viewport.

## Compact Speaking setup

The fixed Speaking workspace owns vertical scrolling; its underlying document must not scroll at the same time. Keep setup top spacing compact (8px), avoid viewport-sized decorative gaps, and fit ordinary desktop heights such as 1280×720. Short/mobile screens may use one content scroller so every control remains reachable. All three modes provide selectable prompt examples.

Missing legacy IPA must offer a compact load/retry action in the visible word header. Fetch actual dictionary IPA, save missing fields transactionally, and preserve existing edits; never invent phonetic text.

## Shared controls and word headings

Same function uses the same component rather than copied JSX/CSS. All immediate on/off switches use `src/components/ui/Switch.tsx`:48×28 pill track,22px thumb,≥44px touch target, shared focus/disabled/reduced-motion behavior. Text/icons are children of the same inline control; callers must not add conflicting geometry/paint. Settings, Speaking and Reading share it. Confirmation checkboxes remain checkboxes. CSS/AST checks reject copied switch roles outside this owner.

Dictionary and word-detail headings display available IPA adjacent to the word, wrapping on narrow screens. No bare word-only detail header when IPA exists. Dictionary first; missing phonetics may use Gemini and retain partial results, never overwrite existing IPA. Exhaustion/unavailable data stays explicit and retryable.

Shared word lookup (`components/word-lookup/WordTooltip.tsx`) owns its existing `.word-tooltip` selector in `src/app/globals.css`. Fixed top-layer positioning is measured only while open, clamped to visual viewport and CSS zoom; content scrolls within the popup. The old Reading-only component is removed rather than maintaining competing popup variants.
