// Role Play Speaking Practice Types

// Mode selection
export type RoleplayMode = 'CEFR' | 'IELTS';

// CEFR Levels
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'AUTO';

// IELTS Bands (4.0 to 9.0 in 0.5 steps)
export type IELTSBand = 4.0 | 4.5 | 5.0 | 5.5 | 6.0 | 6.5 | 7.0 | 7.5 | 8.0 | 8.5 | 9.0 | 'AUTO';

// Scenario rules
export interface ScenarioRules {
  tone: 'friendly' | 'formal' | 'casual' | 'professional' | 'neutral';
  maxUserSentences: number;
  aiResponseLength: 'short' | 'medium' | 'long';
}

// Conversation objective
export interface RoleplayObjective {
  id: string;
  description: string;
  hint?: string; // Tips for completing this objective
}

// Role-play scenario
export interface RoleplayScenario {
  title: string;
  userRole: string;
  aiRole: string;
  context: string;
  objectives: RoleplayObjective[];
  rules: ScenarioRules;
}

// Message in conversation
export interface RoleplayMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
  assessmentId?: string; // Links to assessment for user messages
}

// Assessment of user answer
export interface RoleplayAssessment {
  id: string;
  messageId: string;
  estimatedCEFR?: CEFRLevel; // For CEFR mode
  estimatedIELTS?: number; // For IELTS mode (band score)
  levelJustification?: string; // Why this level was estimated
  strengths: string[];
  issues: string[];
  quickFixes: string[];
  improvedAnswerOneLevelUp: string;
  whyThisIsHigher: string[];
}

// Full session
export interface RoleplaySession {
  id: string;
  createdAt: number;
  updatedAt: number;
  mode: RoleplayMode;
  targetLevel: CEFRLevel | IELTSBand;
  topic: string;
  userRoleInput?: string;
  aiRoleInput?: string;
  scenario: RoleplayScenario | null;
  messages: RoleplayMessage[];
  assessments: RoleplayAssessment[];
  suggestions: string[];
  completedObjectiveIds: string[]; // Track completed objectives
  allObjectivesCompleted?: boolean; // Flag when all done
}

// API Request/Response types
export interface GenerateScenarioRequest {
  action: 'generateScenario';
  mode: RoleplayMode;
  targetLevel: CEFRLevel | IELTSBand;
  topic: string;
  userRole?: string;
  aiRole?: string;
  objectiveCount?: number; // User-specified number of objectives (1-5)
  customObjectives?: string[]; // User-defined objective descriptions
}

export interface ContinueRoleplayRequest {
  action: 'continueRoleplayAndAssess';
  mode: RoleplayMode;
  targetLevel: CEFRLevel | IELTSBand;
  scenario: RoleplayScenario;
  conversationHistory: { role: 'user' | 'ai'; content: string }[];
  lastUserMessage: string;
}

export interface RegenerateSuggestionsRequest {
  action: 'regenerateSuggestions';
  mode: RoleplayMode;
  targetLevel: CEFRLevel | IELTSBand;
  scenario: RoleplayScenario;
  conversationHistory: { role: 'user' | 'ai'; content: string }[];
  lastAiMessage: string;
}

export type RoleplayAPIRequest = 
  | GenerateScenarioRequest 
  | ContinueRoleplayRequest 
  | RegenerateSuggestionsRequest;

export interface GenerateScenarioResponse {
  scenario: RoleplayScenario;
  aiMessage: string;
  suggestions: string[];
}

export interface ContinueRoleplayResponse {
  aiMessage: string;
  suggestions: string[];
  assessment: {
    estimatedCEFR?: CEFRLevel;
    estimatedIELTS?: number;
    levelJustification?: string;
    strengths: string[];
    issues: string[];
    quickFixes: string[];
    improvedAnswerOneLevelUp: string;
    whyThisIsHigher: string[];
  };
  objectiveCompleted?: {
    id: string;
    description: string;
  } | null;
  allObjectivesCompleted?: boolean;
  newObjectives?: RoleplayObjective[]; // New objectives when user continues after completion
}

export interface RegenerateSuggestionsResponse {
  suggestions: string[];
}
