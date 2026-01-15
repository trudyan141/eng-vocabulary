# Speaking Mode Implementation

## Tasks

## Current Sprint

- [/] Word lookup tooltip for news page

- [/] Text selection handler
- [ ] Tooltip UI with search button
- [ ] Word definition display
- [ ] Integration with dictionary API

## New Features

- [x] Implement TTS Speed Control
  - [x] Update Types & Defaults
  - [x] Update Service Logic
  - [x] Add Speed Slider to Settings
  - [x] Verify functionality

## Mobile Audio & TTS Improvements (v3.1.0)

- [x] Fix Mobile Audio Playback ("Audio Context Unlock")
- [x] Integrate OpenAI Voices (Nova, Alloy, etc.) via Puter
- [x] Implement Explicit "Sign in with Puter" for mobile support
- [x] Fix Vercel CORS issue (Fallback to URL playback)
- [x] Update CSP in `next.config.ts`
- [x] Revert default voice to 'Browser' for reliability
- [x] Add "Human-like voice" recommendation in News Reader and Settings
- [x] Set default voice to 'Karen' (en-AU) with smart fallback for Mobile/Desktop

## Custom Q&A Mode

- [ ] Add `SpeakingType: 'custom_qa'` and session fields <!-- id: 9 -->
- [ ] Implement `continueCustomQA` API endpoint <!-- id: 10 -->
- [ ] Update `WelcomeScreen` to accept custom questions <!-- id: 11 -->
- [ ] Implement `custom_qa` logic in `SpeakingPage` <!-- id: 12 -->

## Completed

## Types & Data

- [x] Add `SpeakingType: 'roleplay' | 'opinions'`
- [x] Add score fields to session (pronunciationLevel, vocabularyLevel, phrasesLevel, score)
- [x] Update HistoryItem with type and score

## API

- [x] Add `generateOpinionQuestion` action
- [x] Update assessment prompt with breakdown levels
- [x] Add score calculation logic

## Components

- [x] Fix delete button on mobile (Sidebar)
- [x] Add type dropdown to WelcomeScreen
- [x] Update Sidebar to show type tags + score
- [x] Update parseUserRequest to detect "opinion"

## Navigation

- [x] Rename "Roleplay" → "Speaking" (Sidebar Label)

## Testing

- [x] Research Android speech recognition limitations.
- [x] Create implementation plan for Android fix.
- [x] Implement initial auto-restart logic.
- [x] Fixed speech results "loop"/loss on mobile restarts.
- [x] Fix News Detail loading on mobile (Safari/Chrome Mobile).
- [x] Verify all fixes (Build passed).

## Improvements (User Feedback)

- [x] Fix text spacing (dính chữ)
- [x] Fix score calculation (N/A pronunciation)
- [x] Improve Mobile Speech Input Visibility
  - [x] Inspect and modify ChatInput styling
  - [x] Implement auto-expand or large view for input
- [x] Update App Version to 2.2.0
- [x] Add Data Export/Import to Changelog
- [ ] Investigate Security of API Key Export
- [x] Implement Data Export/Import in Settings
  - [x] Create dataTransfer service (Export/Merge logic)
  - [x] Add Export/Import buttons to Settings page
  - [x] Verify data persistence and deduplication
- [ ] Refactor Settings Page
  - [ ] Create `src/components/settings` directory
  - [ ] Extract `VoiceProviderSettings`
  - [ ] Extract `AvailableVoices`
  - [ ] Extract `SpeakingModeSettings`
  - [ ] Extract `GeminiSettings`
  - [ ] Extract `DataManagement`
  - [ ] Extract `StorageSettings`
  - [ ] Extract `AppInstallation`
  - [ ] Extract `AboutSettings` & `ChangelogModal`
  - [ ] Update `src/app/settings/page.tsx` to use new components
- [x] Add Two Levels Up Sample Answer (e.g. A1 -> B1)
- [x] Restore Native Level Sample Answer (C2)
- [x] Update Changelog (v2.1.0)
- [x] Add Custom News Source (Add/Delete/Reset)
