import { useRef } from 'react';
import { useDialogFocus } from '@/hooks/useDialogFocus';

interface ChangelogModalProps {
  onClose: () => void;
}

export default function ChangelogModal({ onClose }: ChangelogModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef, onClose);
  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Changelog"
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-surface border border-line rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-surface border-b border-line px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-ink">Changelog</h2>
          <button data-intent="secondary"
            onClick={onClose}
            aria-label="Close changelog"
            className="p-1 text-muted hover:text-ink transition-colors"
          >
            ✕
          </button>
        </div>
        
        <div className="px-6 py-4 space-y-6">
          <div><h3 className="font-semibold text-ink">v5.2.0 · Local rebuild</h3><p className="mt-2 text-sm text-muted">New light and dark themes, simpler navigation, mobile practice layouts, safer backups, and more reliable audio controls.</p></div>
          {/* Version 5.1.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-blue-600 text-on-accent rounded text-sm font-bold shadow-[0_0_15px_rgba(139,92,246,0.5)]">v5.1.0</span>
              <span className="text-xs text-muted border border-blue-500/30 px-2 py-0.5 rounded-full">New Feature</span>

            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500">
              <div>
                <h4 className="text-sm font-medium text-ink">✍️ Reading Exercise Mode</h4>
                <p className="text-xs text-muted mt-1">
                  Transform passive reading into active practice! We&apos;ve added a new interactive <strong>Exercise Mode</strong> to all reading materials.
                </p>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                   <li>
                     <span className="text-secondary font-medium">Smart Cloze Tests:</span> The system automatically hides key words based on the text&apos;s CEFR level (A1-C2), creating personalized fill-in-the-blank exercises.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">Interactive Learning:</span> Type your answers directly into the text. Get instant feedback with <span className="text-success">Green</span> (Correct) and <span className="text-danger">Red</span> (Incorrect) indicators.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">Smart Hints:</span> Stuck on an incorrect answer? Hover over any red word to reveal the correct answer in a tooltip.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">Optimized Performance:</span> Enjoy a seamless typing experience with our newly optimized rendering engine.
                   </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 5.0.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v5.0.0</span>
              <span className="text-xs text-muted border border-line px-2 py-0.5 rounded-full">Feature Update</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500">
              <div>
                <h4 className="text-sm font-medium text-ink">🎧 Daily Dictation</h4>
                <p className="text-xs text-muted mt-1">
                  Master your listening skills with our new <strong>YouTube Dictation</strong> feature!
                </p>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                   <li>
                     <span className="text-secondary font-medium">YouTube Integration:</span> Practice with any YouTube video that has captions. Just paste the URL and start learning.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">Smart Hint System:</span> Stuck on a word? The improved hint system reveals the correct prefix + one next character to guide you without giving it all away.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">History & Progress:</span> Auto-save your sessions, track completion percentage, and easily resume previous dictations from the new History Sidebar.
                   </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 4.0.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v4.0.0</span>
              <span className="text-xs text-muted border border-line px-2 py-0.5 rounded-full">Big Update</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500">
              <div>
                <h4 className="text-sm font-medium text-ink">🚀 Rebranding: CoachMyEnglish</h4>
                <p className="text-xs text-muted mt-1">
                  We are excited to introduce our new identity: <strong>CoachMyEnglish</strong>!
                  This major update brings a fresh new look, a friendly brain mascot logo, and a unified learning experience.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-ink">📖 Unified Article Reader</h4>
                <p className="text-xs text-muted mt-1">
                  A powerful, consistent reading engine across Daily Reading, Stories, and Conversations.
                </p>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                   <li>
                     <span className="text-secondary font-medium">Advanced TTS Controls:</span> Full playback control (Play, Pause, Stop), paragraph skipping, and auto-scrolling.
                     Paragraph play buttons now smartly toggle state.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">Auto-Translate:</span> Toggle instant Vietnamese translation for the active paragraph while listening.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">Interactive Learning:</span> Click any word for instant dictionary lookup, translation, and pronunciation.
                   </li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-medium text-ink">🎓 IELTS & Smart Reading</h4>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                   <li>
                     <span className="text-secondary font-medium">IELTS Support:</span> Stories organized by IELTS Band (4.0 - 9.0) with auto-mapping to CEFR levels.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">Reading History:</span> Manually &quot;Mark as Read&quot; to track progress. Includes backup support for history and generated stories.
                   </li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-medium text-ink">🗣️ Enhanced Conversation Mode</h4>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                   <li>
                     <span className="text-secondary font-medium">Immersive Audio:</span> Refined TTS with persistent voice assignments for speakers and hidden speaker names for better listening focus.
                   </li>
                   <li>
                     <span className="text-secondary font-medium">Core Improvements:</span> Universal volume control across all high-quality voices (Edge, ElevenLabs). Improved history management.
                   </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Version 3.4.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v3.4.0</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500/30">
              <div>
                <h4 className="text-sm font-medium text-ink">🎯 Enhanced Reading Practice</h4>
                <p className="text-xs text-muted mt-1">
                  Integrated <strong>Microsoft Edge Neural TTS</strong> with 22 high-quality voices (Ava, Emma, Brian, Andrew).
                  Free and unlimited usage with natural human-like speech for reading articles.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">🔧 TTS Improvements</h4>
                <p className="text-xs text-muted mt-1">
                  Set <strong>Edge Neural</strong> as default TTS provider. Added request cancellation to prevent audio overlap.
                  Hidden Puter AI (limited credit) from provider options.
                </p>
              </div>
            </div>
          </div>

          {/* Version 3.3.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v3.3.0</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500">
              <div>
                <h4 className="text-sm font-medium text-ink">⭐ Enhanced Learning Experience</h4>
                <p className="text-xs text-muted mt-1">
                  Updated <strong>Custom Q&A</strong> list functionality for better practice sessions. 
                  Refined <strong>AI Speaking models</strong> for more accurate assessment and natural feedback.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">🔊 Audio & Voice Updates</h4>
                <p className="text-xs text-muted mt-1">
                  Integrated a new <strong>TTS engine</strong> for improved reading practice. 
                  Optimized default voice selection and resolved critical <strong>mobile audio playback</strong> and recording stability issues.
                </p>
              </div>
            </div>
          </div>

          {/* Version 3.2.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v3.2.0</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500">
              <div>
                <h4 className="text-sm font-medium text-ink">📝 Custom Q&A List</h4>
                <p className="text-xs text-muted mt-1">
                  Practice with your own questions! Paste a list of interview or study questions, and the AI will act as your interviewer.
                  It features an <strong>Interactive Flow</strong> where you can retry questions or move to the next one at your own pace.
                  Includes detailed assessment and sample answers for every response.
                </p>
              </div>
            </div>
          </div>

          {/* Version 3.1.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v3.1.0</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-line">
              <div>
                <h4 className="text-sm font-medium text-ink">🧠 OpenAI Human-like Voices</h4>
                <p className="text-xs text-muted mt-1">
                   Experience ultra-realistic text-to-speech with <strong>OpenAI&apos;s neural voices</strong> (Nova, Alloy, Echo, etc.) via Puter AI. 
                   Enjoy natural intonation and pacing for a much improved listening and shadowing experience.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">📱 Mobile Optimization</h4>
                <p className="text-xs text-muted mt-1">
                   Fixed audio playback issues on mobile browsers. Ensuring smooth and consistent voice performance across all devices without needing complex interactions.
                </p>
              </div>
            </div>
          </div>

          {/* Version 3.0.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-blue-600/30 text-accent rounded text-sm font-bold shadow-[0_0_10px_rgba(139,92,246,0.3)]">v3.0.0</span>
              <span className="text-xs text-muted border border-blue-500/30 px-2 py-0.5 rounded-full">Major Update</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500">
              <div>
                <h4 className="text-sm font-medium text-ink">🎙️ Revamped Speaking Mode</h4>
                <p className="text-xs text-muted mt-1">
                   Speaking practice has been split into two dedicated sections for focused learning:
                </p>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                  <li>
                    <span className="text-secondary font-medium">IPA Pronunciation:</span> Master individual sounds and words with our new <strong>&quot;Zero-Latency&quot;</strong> recognition engine. Features 44 standard IPA sounds, visual tongue placement guides, and instant feedback.
                  </li>
                  <li>
                    <span className="text-secondary font-medium">Role Play:</span> Practice natural conversations in varied scenarios with AI partners. Improved &quot;Sticky Mic&quot; stability ensures uninterrupted dialogue flow.
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">📚 Word Pronunciation Practice</h4>
                <p className="text-xs text-muted mt-1">
                   Practice pronunciation directly from <strong>My Vocabulary</strong>. Each word now features:
                </p>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                  <li>
                    <span className="text-secondary font-medium">Practice Button:</span> One-tap access to pronunciation practice with speech recognition.
                  </li>
                  <li>
                    <span className="text-secondary font-medium">Progress Bar:</span> Visual feedback showing your pronunciation score (0-100) with color-coded progress.
                  </li>
                  <li>
                    <span className="text-secondary font-medium">Score Tracking:</span> Your best scores are saved and synced across devices via export/import.
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">⚙️ Technical Improvements</h4>
                <p className="text-xs text-muted mt-1">
                   Enhanced speech recognition stability, updated settings backup to include pronunciation scores, and various UI/UX refinements.
                </p>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                  <li>
                    <span className="text-secondary font-medium">Voice Recording Playback:</span> IPA practice now records your pronunciation and lets you replay it with a small speaker icon next to your result. Recording is stored in memory only and cleared when you close the modal.
                  </li>
                </ul>
              </div>
            </div>
          </div>
          {/* Version 2.2.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-blue-500/20 text-accent rounded text-sm font-bold">v2.2.0</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500/30">
              <div>
                <h4 className="text-sm font-medium text-ink">💾 Backup & Restore</h4>
                <p className="text-xs text-muted mt-1">
                   Added <strong>Data Export/Import</strong> functionality. 
                   Easily <strong>backup your progress</strong> and transfer learning data (history, vocabulary, settings) between devices.
                   Smart merge ensures <strong>no data loss</strong> and automatic deduplication.
                </p>
              </div>
            </div>
          </div>

          {/* Version 2.1.3 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v2.1.3</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500/30">
              <div>
                <h4 className="text-sm font-medium text-ink">🎚️ Voice Speed Control</h4>
                <p className="text-xs text-muted mt-1">
                   New <strong>reading speed adjustment</strong> capability. 
                   Customize speaking rate from <strong>0.5x to 2.0x</strong> for better listening comprehension.
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v2.1.2</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500/30">
              <div>
                <h4 className="text-sm font-medium text-ink">📰 Enhanced Reading Experience</h4>
                <p className="text-xs text-muted mt-1">
                   Added <strong>instant word lookup</strong> directly on articles with two modes: Quick Meaning (Vietnamese only) and Study Mode. 
                   Seamlessly <strong>add words to your collection</strong> for future learning without leaving the article. 
                   Improved tooltip positioning and performance.
                </p>
              </div>
            </div>
          </div>

          {/* Version 2.1.1 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v2.1.1</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500/30">
              <div>
                <h4 className="text-sm font-medium text-ink">🔊 Volume Control</h4>
                <p className="text-xs text-muted mt-1">
                  Real-time volume control for reading practice with mute toggle, visual slider (0-100%), 
                  and persistent settings saved to localStorage.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">✨ Enhanced Browser TTS</h4>
                <p className="text-xs text-muted mt-1">
                  Intelligent neural voice detection (Google Neural, Microsoft Premium, Apple Enhanced). 
                  Auto-selection of highest quality voices with optimized speech parameters for clearer, 
                  more natural sound.
                </p>
              </div>
            </div>
          </div>

          {/* Version 2.1.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v2.1.0</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-blue-500/30">
              <div>
                <h4 className="text-sm font-medium text-ink">🗣️ Speaking Mode</h4>
                <p className="text-xs text-muted mt-1">
                  Unified speaking practice with two powerful modes:
                </p>
                <ul className="list-disc list-inside text-xs text-muted mt-1 space-y-1">
                  <li>
                    <span className="text-secondary font-medium">Role Play:</span> Practice conversations in specific scenarios (shopping, traveling, etc.)
                  </li>
                  <li>
                    <span className="text-secondary font-medium">Opinions:</span> Answer thought-provoking questions and get feedback on your reasoning
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">✨ Enhanced Assessment</h4>
                <p className="text-xs text-muted mt-1">
                  New detailed analysis including <strong>2 Levels Up</strong> and <strong>Native Level (C2)</strong> sample answers to help you improve faster.
                  Improved scoring logic for more accurate assessment.
                </p>
              </div>
            </div>
          </div>

          {/* Version 2.0.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-panel text-muted rounded text-sm font-bold">v2.0.0</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-line">
              <div>
                <h4 className="text-sm font-medium text-ink">� Daily Reading</h4>
                <p className="text-xs text-muted mt-1">
                  Read English articles with AI-powered text-to-speech. Features auto-translate to Vietnamese, 
                  paragraph-by-paragraph reading, and vocabulary lookup integration.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">🎭 Role Play Speaking Practice</h4>
                <p className="text-xs text-muted mt-1">
                  AI-powered conversational practice with real-time assessment. Supports CEFR (A1-C2) and IELTS 
                  (4.0-9.0) levels. Features voice input, auto-speak responses, conversation history, 
                  and personalized feedback with improvement suggestions.
                </p>
              </div>
            </div>
          </div>

          {/* Version 1.0.0 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 bg-hover text-secondary rounded text-sm font-bold">v1.0.0</span>
              <span className="text-xs text-muted">Initial Release</span>
            </div>
            <div className="space-y-3 pl-3 border-l-2 border-line">
              <div>
                <h4 className="text-sm font-medium text-ink">🔍 Word Search</h4>
                <p className="text-xs text-muted mt-1">
                  Search and learn English vocabulary with definitions, pronunciations, and examples. 
                  Powered by Free Dictionary API with both US and UK audio pronunciations.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">📚 My Words</h4>
                <p className="text-xs text-muted mt-1">
                  Save and organize your vocabulary collection. Track learning progress with status 
                  indicators (New, Learning, Reviewing, Mastered) and filter words by categories.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-ink">🃏 Flashcards</h4>
                <p className="text-xs text-muted mt-1">
                  Study with interactive flashcards using spaced repetition algorithm. Flip cards to 
                  reveal meanings, mark as correct/incorrect, and focus on words you need to practice most.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
