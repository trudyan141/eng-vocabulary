import type { Voice } from '@/types';

export const DEFAULT_EDGE_VOICE = 'en-US-EmmaNeural';

// High-quality English neural voices from Microsoft Edge
// These match the voices available in Edge Browser's Web Speech API
export const EDGE_VOICES: Voice[] = [
  // US English - Natural voices (best quality)
  { id: 'en-US-AvaNeural', name: 'Ava (US Natural)', language: 'en-US', gender: 'female' },
  { id: 'en-US-AndrewNeural', name: 'Andrew (US Natural)', language: 'en-US', gender: 'male' },
  { id: 'en-US-EmmaNeural', name: 'Emma (US Natural)', language: 'en-US', gender: 'female' },
  { id: 'en-US-BrianNeural', name: 'Brian (US Natural)', language: 'en-US', gender: 'male' },
  { id: 'en-US-AnaNeural', name: 'Ana (US Natural)', language: 'en-US', gender: 'female' },
  { id: 'en-US-AriaNeural', name: 'Aria (US Neural)', language: 'en-US', gender: 'female' },
  { id: 'en-US-ChristopherNeural', name: 'Christopher (US Natural)', language: 'en-US', gender: 'male' },
  { id: 'en-US-EricNeural', name: 'Eric (US Natural)', language: 'en-US', gender: 'male' },
  // Multilingual voices
  { id: 'en-US-AvaMultilingualNeural', name: 'Ava Multilingual', language: 'en-US', gender: 'female' },
  { id: 'en-US-AndrewMultilingualNeural', name: 'Andrew Multilingual', language: 'en-US', gender: 'male' },
  { id: 'en-US-EmmaMultilingualNeural', name: 'Emma Multilingual', language: 'en-US', gender: 'female' },
  { id: 'en-US-BrianMultilingualNeural', name: 'Brian Multilingual', language: 'en-US', gender: 'male' },
  // Standard US voices
  { id: 'en-US-JennyNeural', name: 'Jenny (US)', language: 'en-US', gender: 'female' },
  { id: 'en-US-GuyNeural', name: 'Guy (US)', language: 'en-US', gender: 'male' },
  { id: 'en-US-DavisNeural', name: 'Davis (US)', language: 'en-US', gender: 'male' },
  { id: 'en-US-TonyNeural', name: 'Tony (US)', language: 'en-US', gender: 'male' },
  { id: 'en-US-SaraNeural', name: 'Sara (US)', language: 'en-US', gender: 'female' },
  // UK English
  { id: 'en-GB-SoniaNeural', name: 'Sonia (UK)', language: 'en-GB', gender: 'female' },
  { id: 'en-GB-RyanNeural', name: 'Ryan (UK)', language: 'en-GB', gender: 'male' },
  { id: 'en-GB-LibbyNeural', name: 'Libby (UK)', language: 'en-GB', gender: 'female' },
  // Australian English
  { id: 'en-AU-NatashaNeural', name: 'Natasha (AU)', language: 'en-AU', gender: 'female' },
  { id: 'en-AU-WilliamNeural', name: 'William (AU)', language: 'en-AU', gender: 'male' },
];

