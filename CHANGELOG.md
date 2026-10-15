# 5.2.0 — Local rebuild (2026-10-15)

- Shared agent instructions, scoped docs, task checkpoints and pinned project skills.
- New responsive learning workspace, Light/Dark/System themes and book/checkmark branding.
- Practice hub and preserved legacy News redirect.
- Safer credential-free backups, legacy Reading recovery and flashcard reference merging.
- Shared settings, deduplicated translations and improved audio/microphone/timer cleanup.
- Removed unused heavy dependencies; added regression tests, browser tests, CI and repeatable mobile measurements.

# Changelog

## Local Pami v3 rebuild · 2026-10-15

- Chibi School Club shell across all existing routes, Pami kitten poses/avatar/icons, three light palettes plus Night, optional sound and reduced motion.
- Durable assessment with versioned72-item bank, honest independent results, on-demand roadmap exercises and nine working lesson types.
- Additive learning stores, checkpoint/replay safety, backup v2 with recording preservation and shared validated provider gateway.
- Real event-derived progress, explicit revision proposals preserving opened lessons, and searchable paginated vocabulary.
- Local implementation; physical-device, live-provider and user acceptance are tracked separately. No remote publication.


All notable changes to this project will be documented in this file.

## [2.1.3] - 2026-01-12

### Added

- **Voice Speed Control**
  - Adjustable reading speed from 0.5x (slow) to 2.0x (fast).
  - Persistence setting saved to local storage.
  - Real-time application for news reading.

## [2.1.1] - 2026-01-12

### Enhanced

- **Browser TTS Quality Improvements**
  - Intelligent neural voice detection and filtering (Google Neural, Microsoft Premium, Apple Enhanced)
  - Auto-selection of highest quality voices with prioritization system
  - Optimized speech parameters: rate 0.95 (clearer), pitch 1.05 (more natural)
  - Reduced voice list to show only high-quality options

### Added

- **Volume Control for News Reading**
  - Real-time volume slider (0-100%) with visual feedback
  - Mute/unmute toggle with dynamic icon indicators
  - Volume control appears only during active speech playback
  - Click-to-open tooltip interface with integrated mute button
  - Persistent volume settings saved to localStorage
  - Automatic speech restart when volume changes mid-playback for immediate effect

### Fixed

- Browser TTS volume control now properly applies changes during active speech
- Volume slider UX improved: click-based instead of hover for better mobile experience
- Volume button visibility optimized to reduce UI clutter when not speaking

---

## [2.1.0] - Previous Release

- Auto-translate feature for news articles
- Enhanced news article scraping
- Roleplay mode improvements
