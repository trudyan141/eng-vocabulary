# Approved design system · Chibi School Club v3

**User approved 15/10/2026. This is the implementation target; app CSS may still be legacy until W2/W4 acceptance.** Keep the reviewed layout. The old cool-paper/blue workspace, manga tokens and red-panda assets are superseded. [Visual reference](../work/rebuild-audit-2026-10-15/design-review.html) is static demo data, not production code or storage. Product behaviour comes from feature contracts.

## Semantic tokens

| Token | Sunshine default | Sakura | Mint | Night |
|---|---|---|---|---|
| paper | #FFFDF4 | #FFFAFC | #F6FDFF | #29243E |
| surface | #FFFFFF | #FFFFFF | #FFFFFF | #342E4D |
| ink | #44365D | #44365D | #44365D | #FFF6FF |
| muted | #756882 | #756882 | #756882 | #D3C7DD |
| accent / wash | #7550B4 / #F0E7FB | #A54478 / #FCE4F0 | #256C84 / #E0F3FA | #E5C6FF / #4D3D62 |
| primary / foreground | #FFC764 / #593B12 | #FFBBD0 / #702A4C | #9CE3C9 / #245F50 | #FFCE7C / #5D3912 |
| primary base | #DCA346 | #D68EA8 | #6FBAA1 | #BC8C42 |
| hero / line | #FFF1C6 / #ECD390 | #FFEDF4 / #EEC8DB | #E5F8F0 / #B8DFCC | #4D3D55 / #806775 |
| outline | #E9DEEE | #E9DEEE | #E9DEEE | #5E506F |
| success | #26745D | #26745D | #26745D | #ACE6C5 |

Use semantic foreground/background pairs; never globally invert `text-white`. Palette Sunshine/Sakura/Mint independent of light/dark/system. Night is the shared dark rendering of the selected palette. Migrate historic appearance preferences explicitly; preserve voice/provider preferences. Theme bootstrap prevents flash/hydration mismatch; no browser-storage reads/writes during SSR render.

## Type/layout/primitives

Self-host Nunito variable Latin+Vietnamese (existing approved WOFF2+OFL assets under audit/assets, total52192bytes). IPA requires tested glyph fallback. Body/input16–18px, control≥14px, metadata≥12px sparingly, reader18px/1.8lineheight, headings26–32px/800–900. Prototype's smaller metadata is not a production standard.

Spacing4/8/12/16/24/32. Main/sidebar/grid remain as reviewed: desktop primary five learning destinations with secondary tools; mobile Today/Roadmap/Practice/Words/More, Dictionary shortcut, all old features reachable. `/` Dictionary, `/skills` Today; preserve legacy URLs/redirects. Focused lesson has compact back/save controls, no dock crowding input. Account for mobile keyboard and safe-area.

Buttons radius14–16px, border2px/base3–4px, pressed transform2px with fixed height. Panels20–26px, soft base shadow. Ordered lesson rows stay lists, not ornamental candy cards everywhere. Shared semantic icons+labels; icon hit target44–48px, visible focus, proper link/button/dialog/switch semantics. Every family covers loading/empty/error/disabled/success/offline/provider-unavailable, not a pretty ready state only.

## Pami, motion and sound

Approved identity: ivory chibi **kitten**, lavender headphones, mint bow. Use [generated delivery assets/prompts](../work/rebuild-audit-2026-10-15/assets/mascot-generation.md). Atlas768²152734bytes + avatar192²11842bytes, preserve alpha. Ship WebP derivatives, not PNG masters; keep dimensions/aspect ratio reserved to prevent CLS. Same identity in Today/avatar/lesson/brand; export/test dedicated16/32/favicon/apple/maskable assets in W4-SETTINGS.

Single detailed trigger/copy/sound reference: [v3 interaction matrix](../work/rebuild-audit-2026-10-15/motion-sound-mascot-vi.md). Nine poses: idle/hover/love/listening/correct/retry/complete/reminder/thinking. These are generated expression frames + CSS transforms, not a skeletal rig. Hover/focus/tap equivalents; friendly guidance, no shame/streak pressure. Hero≈220–245px desktop/106–126px mobile; lesson pose small and never obscures input/CTA. No global cursor sparkles/canvas/idle loop.

Action motion: press100–150ms, panel/feedback200–280ms, check300ms, avatar400ms, cheer550ms, max8stars <1s. Transform/opacity only, do not wait for animation before Next. OS/manual reduced motion removes JS/CSS motion/particles but keeps pose/text/state. User can hide Pami; idle45s reminder only foreground unsolved/unpaused practice, no sound, dismisses on interaction. Lesson focus overrides nonessential greetings.

Cue sound off on first use; explicit opt-in persisted via shared settings. User-initiated lesson TTS remains separate. No load/nav/hover/reminder autoplay. At most one playback owner; mute/Escape/nav/background/rate/theme cancel pending/active audio and mic/timers as applicable. Bound cue duration/voices, avoid overlap with spoken lesson. Correct feedback follows validated grade; completion celebration follows successful persistence. All outcomes have text/icon when sound/motion disabled.

## Visual acceptance

All 26existing routes and dynamic catalogue examples,320/390/430/768/desktop, three light palettes+Night/system; actual contrast (normal text4.5:1, large3:1), keyboard/focus, touch, safe-area/keyboard, long Vietnamese+IPA, no overflow/covered actions/pressed reflow. Test new assets at actual sizes and performance under production build. Prototype snapshots/contrast pairs are references, not certification for React UI.

## User follow-up · 15/10/2026
The user subsequently requested a draggable floating Pami with occasional emotional encouragement, superseding the earlier fixed-only/no-idle-expression choice. One global companion replaces the tiny page-heading/lesson-buddy duplicates; large hero/gallery poses remain contextual. Position uses a separate non-learning local preference, clamps to viewport/keyboard/mobile dock, avoids focused controls and supports arrows/Home/reset/hide. Occasional foreground expressions are silent, bounded to5s, skipped during lessons/audio/input/dialogs and suppressed by OS/manual reduced motion; learning feedback still supplies pose/text. No screen-wide animation or autoplay sound.

## Follow-up: illustrated feature navigation and Pami tap
Reading/Speaking/Listening/Words feature links share Practice's surface, outlined base, small icon and themed Pami illustration. Floating Pami tap/Enter cycles six distinct friendly poses, finite gestures and complete messages (8s reading window); occasional expressions remain5s and silent. Reduced motion retains pose/text. The Pami menu exposes the shared sound opt-in/mute; muted bubble explains how to enable. Click cues are locally synthesized meow/purr/chirp (no key/network), bounded under0.5s, same single playback owner as other cues; no sounds on drag, hover or idle. Desktop positioning stays outside sidebar; bubbles flip below near the viewport top.

## Companion visibility scope · 15/10/2026
`mascotEnabled` controls only the draggable floating Pami, its greetings and reminders. Switching it off or choosing “Ẩn Pami” must preserve Pami artwork in activity/feature cards, heroes, lessons and the expression gallery. The reusable `ChibiMascot` renders contextual artwork independently of this preference; `FloatingPami` owns the visibility gate. Reduced motion and cue-sound preferences keep their separate behavior.

Floating Pami, its message and menu share a layer above the desktop sidebar (45 vs40), while navigation/modal overlays at50+ retain priority. Verify hit targets where the companion menu extends over the sidebar, rather than checking z-index alone.
