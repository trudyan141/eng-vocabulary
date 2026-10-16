# Chat UI revision · user feedback 16/10/2026

User rejected the worksheet-like layout: oversized title/context/objectives/audio settings pushed the actual conversation and composer below the fold. User explicitly asked to research and implement a conventional back-and-forth chat. This supersedes that UI arrangement; keep existing learning/data/audio behavior and Chibi palette.

References reviewed: [assistant-ui Thread](https://www.assistant-ui.com/elements/thread) (message list, composer, scroll anchor, accessible states), [Vercel AI Elements Conversation](https://elements.ai-sdk.dev/components/conversation) (conversation viewport/composer separation). Use the interaction pattern with existing state and providers; no new package/runtime needed. Local UX skill search for chat returned no verified relevant match; framework primary references guide the revision.

Design: existing Sunshine paper #FFFDF4, surface #FFFFFF, ink #44365D, accent #7550B4/wash #F0E7FB, user bubble #FFF1C6; inherited Sakura/Mint/Night tokens. Existing Nunito, title17–20px, message16px/1.65. Compact title/identity row, collapsible context/objectives/audio, transcript scrolling between header and anchored composer. AI bubbles left, learner right, per-attempt feedback collapsed. Keep newest messages visible while following; preserve scroll position when reading history. Extra lesson actions in an explicit menu; same controls in Opinions/Questions. Native viewport resize handles keyboard; minimum touch targets44px for primary input controls.

Acceptance: new and restored Roleplay shows first AI message and input together at320/390/430/768/1280; multiple turns preserve order/alignment, composer stays visible, long transcript scrolls independently. Feedback/hints/history/voice/navigation still reachable; keyboard focus, four themes, no overflow. Preserve draft/retry/cancel/backup behavior. Physical keyboards/ASR/scoring gates remain separate.

No push/main change. Preserve existing dirty source and unrelated Reading plan docs. Verification/results live in checkpoint and chat-ui evidence; previous UI hashes no longer current.

Pami stays visible as the compact header avatar in active chat; the draggable overlay is suppressed only on this surface so it cannot cover messages or composer. No mascot preference is modified; other routes keep the floating companion.
