# UI review

Source: [Vercel Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md), read 2026-10-15. Scope: new shell, theme, Home/hub components, settings controls and changed practice controls. This is a scoped review, not certification of every legacy screen.

- src/components/Navigation.tsx — semantic links, aria-current, named theme control, skip link and mobile safe area checked.
- src/components/FeatureLink.tsx — real links and focus/hover treatment checked.
- src/app/page.tsx — labelled combobox, keyboard suggestions, stale-response guard, loading state and desktop-only focus checked.
- src/components/settings/AvailableVoices.tsx — voice controls converted to named buttons with selected state; labelled speed range checked.
- src/components/reading/article/ReaderControls.tsx — named back, volume, mute, translation and external article controls; selected exercise state checked.
- src/app/globals.css — semantic light/dark colors, reduced motion, visible grouped search focus and safe area checked. Automated contrast findings on audited routes were corrected before final Lighthouse run.
- src/components/settings/ChangelogModal.tsx — dialog name, Escape, focus containment and restore added.

Browser evidence and remaining physical-device/provider checks: [verification](verification.md). Legacy content states, all huge user collections and complete URL-state synchronization were not exhaustively audited.
