export interface TranscriptionPart {
  text: string;
  sender: 'user' | 'sara';
  timestamp: number;
}

export enum ConnectionStatus {
  IDLE = 'IDLE',
  CALLING = 'CALLING',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTING = 'DISCONNECTING',
  DISCONNECTED = 'DISCONNECTED',
  FAILED = 'FAILED',
  ERROR = 'ERROR'
}

export type VoiceAssistantState = 'IDLE' | 'LISTENING' | 'THINKING' | 'SPEAKING';

export type TeacherSubject = 
  | 'General'
  | 'Mathematics'
  | 'Science'
  | 'English'
  | 'Hindi'
  | 'Computer Science'
  | 'General Knowledge';

export interface ExplanationStep {
  stepNumber: number;
  title: string;
  explanation: string;
  mathExpression?: string;
  codeSnippet?: string;
}

export interface ExplanationData {
  id: string;
  topic: string;
  question: string;
  conceptUsed?: string;
  givenInfo?: string;
  steps: ExplanationStep[];
  finalAnswer: string;
  summary?: string;
  exampleOrPractice?: string;
  createdAt: number;
  subject?: TeacherSubject;
}

export interface SaraMemoryItem {
  id: string;
  key: string;
  value: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  gender?: 'male' | 'female' | 'other';
  dateOfBirth?: string; // YYYY-MM-DD
  age?: number;
  status?: 'active' | 'suspended' | 'disabled';
  conversationTone?: 'friendly_normal' | 'general_knowledge' | 'mature_flirty' | 'study_academic';
  interests?: string[];
  avatar?: string;
  nameChangeCount?: number;
  emailChangeCount?: number;
  passwordChangeCount?: number;
  createdAt: string;
}

export type AssistantEmotion = 
  | 'normal' 
  | 'happy' 
  | 'crying' 
  | 'angry' 
  | 'blushing' 
  | 'crazy' 
  | 'sad' 
  | 'jealous' 
  | 'excited' 
  | 'thoughtful';

export interface SaraUserSettings {
  voiceId: string;
  assistantCustomName?: string;
  theme?: 'system' | 'light' | 'dark';
  appThemeId?: string;
  language?: string;
  autoSpeech?: boolean;
  soundEffects?: boolean;
  assistantVoiceFeedback?: boolean; // Controls assistant background voice notifications (e.g., Profile saved, API changed)
  dailyDataCleanMode?: 'auto' | 'manual' | 'permanent'; // Data clean mode (Automatic Clean, Manual Clean, Permanent Save)
  teacherSubject?: TeacherSubject;
  customApiKey?: string;
  preferredBoardType?: 'whiteboard' | 'blackboard';
  version?: number;
}

export interface SaraReminderItem {
  id: string;
  message: string;
  targetTimeMs: number;
  formattedTargetTime: string;
  createdAt: string;
  isTriggered: boolean;
}

export interface SaraTimerItem {
  id: string;
  label: string;
  totalSeconds: number;
  targetTimeMs: number;
  createdAt: string;
  isCompleted: boolean;
}

export type ErrorSeverity = 'critical' | 'warning' | 'info';
export type ErrorCategory = 
  | 'AI' 
  | 'VOICE' 
  | 'CALL' 
  | 'NETWORK' 
  | 'ANDROID' 
  | 'PC_BRIDGE' 
  | 'DATABASE' 
  | 'AUTH' 
  | 'UI' 
  | 'API'
  | 'Hardware & Permissions' 
  | 'API & Authentication' 
  | 'Network & Internet' 
  | 'Browser Engine' 
  | 'System Runtime';

export interface DiagnosticItem {
  id: string;
  code: string;
  whichError: string;
  kindOfError: ErrorCategory;
  severity: ErrorSeverity;
  description: string;
  howToFix: string;
  howToResolve: string;
  actionType?: 'open_settings_api' | 'request_mic' | 'enable_notifications' | 'refresh_page' | 'check_network' | 'open_whatsapp' | 'test_tts';
  actionLabel?: string;
  timestamp: number;
}
