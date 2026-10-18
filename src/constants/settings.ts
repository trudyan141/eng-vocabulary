import {DEFAULT_SKILLS_MODEL} from './skills-models';
import type { AppSettings } from '@/types';

export const DEFAULT_SETTINGS: AppSettings = {
  dictationAutoNext: false, listeningAutoPlay: false,
  geminiSkillsModel: DEFAULT_SKILLS_MODEL,
  tts: { provider: 'browser', speed: 1 },
  roleplay: { autoSubmit: false, silenceDuration: 2000 },
  theme: 'system', palette: 'sunshine', soundEffects: false, mascotEnabled: true, reducedMotion: false,
};
