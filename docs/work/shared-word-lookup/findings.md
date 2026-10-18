# Findings

The original ArticleReader owned lookup state, optional translation/pronunciation work, saving and presentation. Its useWords hook loaded the collection even without lookup. Extraction moves that state into an interaction-only module; ArticleReader retains a lightweight openWordLookup adapter and existing contextual callbacks. Generic selection skips the reader-owned region.

The global host has one debounced selectionchange listener and no text scan, per-word wrapper, polling, or provider call. It filters the range's actual boundary elements as well as text-node parents; textarea selection needs an active-editor guard. The panel uses useWords(false) to avoid the collection read. Only successful explicit saves notify mounted collections via vocabulary-word-saved.

A React.lazy/Suspense first version introduced roughly 300ms of reveal delay: matched local cold tests measured 490–492ms including 180ms selection debounce. Resolving the dynamic import before mounting retains the lazy chunk and removes that delay; current evidence is in evidence.json. Import failure remains retryable and navigation invalidates pending imports.

The popup is a native dialog so selection inside existing Popup dialogs is supported in the top layer. Its bounds react to size, visual viewport and root zoom changes only while open. The 200% CSS zoom check exposed doubled geometry; measurements now convert to CSS coordinates. Browser zoom/device safe areas remain separate acceptance limits.

Known old E2E limitation: reading-dictionary-recovery and reading-word-meaning fixtures inject legacy localStorage history and inspect legacy raw stores. They timed out before opening the synthetic story in current account-scoped storage. Do not count them as passing. New shared-word-lookup coverage uses the current curated reader and scoped cloudEntities records, including context save, word+flashcard transaction and reload.

Skills: project-maintenance, ui-ux-pro-max (popover focus/viewport query), performance, vercel-react-best-practices; systematic-debugging for observed failures; verification-before-completion for final evidence. Existing CSS owner retained; no parallel agents, dependency/lock regeneration, data reset or remote action.
