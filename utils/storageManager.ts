import { 
  SaraMemoryItem, 
  SaraReminderItem, 
  SaraTimerItem, 
  TeacherSubject,
  ExplanationData,
  UserProfile,
  SaraUserSettings,
  AssistantEmotion
} from '../types';

export type { SaraUserSettings };

export interface ChatMessage {
  id: string;
  sender: 'user' | 'sara';
  text: string;
  emotion?: AssistantEmotion;
  timestamp: number;
  explanationData?: ExplanationData;
}

const STORAGE_KEYS = {
  SETTINGS: 'sara_user_settings_v2',
  CHAT_HISTORY: 'sara_chat_history_v2',
  MEMORIES: 'sara_user_memories_v2',
  TIMERS: 'sara_active_timers_v2',
  REMINDERS: 'sara_active_reminders_v2',
  USERS: 'sara_registered_users_v2',
  CURRENT_USER: 'sara_current_user_session_v2',
  PREMIUM_PLAN: 'sara_active_premium_plan_v2',
  SECURITY_METRICS: 'sara_security_metrics_v2',
  SESSION_START: 'sara_session_start_time_v2',
  LEGACY_MEMORIES: 'sara_user_memories',
  LEGACY_TIMERS: 'sara_active_timers',
  LEGACY_REMINDERS: 'sara_active_reminders',
  LEGACY_API_KEY: 'sara_custom_api_key',
  LEGACY_VOICE_ID: 'sara_voice_id'
};

export const DEVELOPER_DP_URL = 'https://instagram.fbek1-5.fna.fbcdn.net/v/t51.82787-19/760899551_17985105291048428_3465735790654244329_n.jpg?stp=dst-jpg_s150x150_tt6&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLmRqYW5nby4xMDgwLmMyIn0&_nc_ht=instagram.fbek1-5.fna.fbcdn.net&_nc_cat=108&_nc_oc=Q6cZ2gFfw-DejqcCjyyEXYQDL7oDucXy3KWUJX3zrtr_KzWgpzf_32fHHOVROHVAc0uMi3YNYqvgZB6bzWt87hRBi9i2&_nc_ohc=qoMFQZjrOtEQ7kNvwHeexyL&_nc_gid=L6U4wCfmiLkUMOEhJwv8jw&edm=AP4sbd4BAAAA&ccb=7-5&oh=00_AQGo9kRrNCbAc-ZBI5uzCTqHBbxLhBH-qNk7Ny7bP6lEEQ&oe=6A8F2E1A&_nc_sid=7a9f4b';

export const MASTER_ADMIN_ACCOUNT: UserProfile = {
  id: 'user-master-admin-nirbhay',
  firstName: 'Nirbhay',
  lastName: 'Admin',
  email: 'nirbhaysharma885@gmail.com',
  password: 'Nishu@885',
  gender: 'male',
  createdAt: '2026-01-01T00:00:00.000Z'
};

export const SECONDARY_ADMIN_ACCOUNT: UserProfile = {
  id: 'user-master-admin-jack',
  firstName: 'Jack',
  lastName: 'Admin',
  email: 'program.pc.jack@gmail.com',
  password: 'Nishu@885',
  gender: 'male',
  createdAt: '2026-01-01T00:00:00.000Z'
};

const DEFAULT_SETTINGS: SaraUserSettings = {
  voiceId: 'Kore',
  theme: 'light',
  appThemeId: 'rose_velvet',
  language: 'hi-IN',
  autoSpeech: true,
  soundEffects: true,
  assistantVoiceFeedback: true,
  dailyDataCleanMode: 'permanent',
  teacherSubject: 'English',
  customApiKey: '',
  preferredBoardType: 'whiteboard',
  version: 2
};

const INITIAL_MEMORIES: SaraMemoryItem[] = [
  { id: '1', key: 'Friend Name', value: 'Dost', createdAt: new Date().toISOString() },
  { id: '2', key: 'Relationship', value: 'Caring Best Friend & Teacher', createdAt: new Date().toISOString() },
  { id: '3', key: 'Favorite Vibe', value: 'Warm conversations, mathematics learning, and caring check-ins', createdAt: new Date().toISOString() }
];

const INITIAL_CHAT: ChatMessage[] = [
  { 
    id: 'msg-init-1', 
    sender: 'sara', 
    text: "Hey dost! Kaise ho? Main Sara hoon, aapki caring friend aur learning partner! Mujhse baat karo na! ❤️", 
    emotion: 'happy',
    timestamp: Date.now() 
  }
];

// Safe storage wrapper with memory fallback
class StorageEngine {
  private memoryCache: Map<string, string> = new Map();

  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (e) {
      console.warn(`LocalStorage read error for key: ${key}`, e);
    }
    return this.memoryCache.get(key) || null;
  }

  setItem(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch (e) {
      console.warn(`LocalStorage write error for key: ${key}`, e);
    }
    this.memoryCache.set(key, value);
  }

  removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch (e) {
      console.warn(`LocalStorage remove error for key: ${key}`, e);
    }
    this.memoryCache.delete(key);
  }
}

const storage = new StorageEngine();

// --- 1. SETTINGS PERSISTENCE ---
export const getStoredSettings = (): SaraUserSettings => {
  try {
    const raw = storage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
    // Migration from legacy keys if available
    const legacyKey = storage.getItem(STORAGE_KEYS.LEGACY_API_KEY) || '';
    const legacyVoice = storage.getItem(STORAGE_KEYS.LEGACY_VOICE_ID) || 'Kore';
    const migrated: SaraUserSettings = {
      ...DEFAULT_SETTINGS,
      customApiKey: legacyKey,
      voiceId: legacyVoice
    };
    storage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(migrated));
    return migrated;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveStoredSettings = (settings: Partial<SaraUserSettings>): SaraUserSettings => {
  const current = getStoredSettings();
  const updated = { ...current, ...settings };
  storage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  return updated;
};

// --- 2. CHAT HISTORY PERSISTENCE ---
export const getStoredChatHistory = (): ChatMessage[] => {
  try {
    const raw = storage.getItem(STORAGE_KEYS.CHAT_HISTORY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(-50); // Keep last 50 messages for smooth performance
      }
    }
  } catch (e) {
    console.warn("Error loading chat history:", e);
  }
  return INITIAL_CHAT;
};

export const saveStoredChatHistory = (history: ChatMessage[]): void => {
  try {
    const trimmed = history.slice(-50);
    storage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(trimmed));
  } catch (e) {
    console.warn("Error saving chat history:", e);
  }
};

export const clearStoredChatHistory = (): void => {
  storage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(INITIAL_CHAT));
};

// --- 3. MEMORIES PERSISTENCE ---
export const getStoredMemories = (): SaraMemoryItem[] => {
  try {
    const raw = storage.getItem(STORAGE_KEYS.MEMORIES) || storage.getItem(STORAGE_KEYS.LEGACY_MEMORIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}
  return INITIAL_MEMORIES;
};

export const saveStoredMemories = (memories: SaraMemoryItem[]): void => {
  storage.setItem(STORAGE_KEYS.MEMORIES, JSON.stringify(memories));
  storage.setItem(STORAGE_KEYS.LEGACY_MEMORIES, JSON.stringify(memories));
};

export const addOrUpdateMemory = (key: string, value: string): SaraMemoryItem[] => {
  const current = getStoredMemories();
  const cleanKey = key.trim();
  const cleanVal = value.trim();
  const idx = current.findIndex(m => m.key.toLowerCase() === cleanKey.toLowerCase());
  let updated: SaraMemoryItem[];

  if (idx >= 0) {
    updated = [...current];
    updated[idx] = { ...updated[idx], value: cleanVal, createdAt: new Date().toISOString() };
  } else {
    const newItem: SaraMemoryItem = {
      id: 'mem-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      key: cleanKey,
      value: cleanVal,
      createdAt: new Date().toISOString()
    };
    updated = [newItem, ...current];
  }
  saveStoredMemories(updated);
  return updated;
};

export const deleteStoredMemory = (id: string): SaraMemoryItem[] => {
  const current = getStoredMemories();
  const updated = current.filter(m => m.id !== id);
  saveStoredMemories(updated);
  return updated;
};

export const updateStoredMemory = (id: string, key: string, value: string): SaraMemoryItem[] => {
  const current = getStoredMemories();
  const updated = current.map(m => m.id === id ? { ...m, key: key.trim(), value: value.trim() } : m);
  saveStoredMemories(updated);
  return updated;
};

export const clearStoredMemories = (): SaraMemoryItem[] => {
  const empty: SaraMemoryItem[] = [];
  saveStoredMemories(empty);
  return empty;
};

// --- 4. TIMERS & REMINDERS PERSISTENCE ---
export const getStoredTimers = (): SaraTimerItem[] => {
  try {
    const raw = storage.getItem(STORAGE_KEYS.TIMERS) || storage.getItem(STORAGE_KEYS.LEGACY_TIMERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
};

export const saveStoredTimers = (timers: SaraTimerItem[]): void => {
  storage.setItem(STORAGE_KEYS.TIMERS, JSON.stringify(timers));
  storage.setItem(STORAGE_KEYS.LEGACY_TIMERS, JSON.stringify(timers));
};

export const getStoredReminders = (): SaraReminderItem[] => {
  try {
    const raw = storage.getItem(STORAGE_KEYS.REMINDERS) || storage.getItem(STORAGE_KEYS.LEGACY_REMINDERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
};

export const saveStoredReminders = (reminders: SaraReminderItem[]): void => {
  storage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
  storage.setItem(STORAGE_KEYS.LEGACY_REMINDERS, JSON.stringify(reminders));
};

// --- 5. USER ACCOUNTS PERSISTENCE ---
export const getStoredUsers = (): UserProfile[] => {
  try {
    const raw = storage.getItem(STORAGE_KEYS.USERS);
    let usersList: UserProfile[] = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) usersList = parsed;
    }
    // Always guarantee master admin is seeded
    const hasAdmin = usersList.some(u => u.email.toLowerCase() === MASTER_ADMIN_ACCOUNT.email.toLowerCase());
    if (!hasAdmin) {
      usersList = [MASTER_ADMIN_ACCOUNT, ...usersList];
      storage.setItem(STORAGE_KEYS.USERS, JSON.stringify(usersList));
    }
    return usersList;
  } catch (e) {}
  return [MASTER_ADMIN_ACCOUNT];
};

export const saveStoredUsers = (users: UserProfile[]): void => {
  const hasAdmin = users.some(u => u.email.toLowerCase() === MASTER_ADMIN_ACCOUNT.email.toLowerCase());
  const finalUsers = hasAdmin ? users : [MASTER_ADMIN_ACCOUNT, ...users];
  storage.setItem(STORAGE_KEYS.USERS, JSON.stringify(finalUsers));
};

export const isUserSuspended = (emailOrId?: string): boolean => {
  if (!emailOrId) return false;
  try {
    const raw = storage.getItem('sara_permanently_suspended_users');
    if (raw) {
      const list: string[] = JSON.parse(raw);
      if (Array.isArray(list) && list.includes(emailOrId.trim().toLowerCase())) {
        return true;
      }
    }
  } catch {}
  return false;
};

export const getCurrentUser = (): UserProfile | null => {
  try {
    const raw = storage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (raw) {
      const parsed: UserProfile = JSON.parse(raw);
      if (isUserSuspended(parsed.email) || isUserSuspended(parsed.id)) {
        parsed.status = 'suspended';
      }
      return parsed;
    }
  } catch (e) {}
  return null;
};

export const setCurrentUser = (user: UserProfile | null): void => {
  if (user) {
    storage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    storage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

// --- PREMIUM PLANS PERSISTENCE ---
export type PremiumPlanType = 'none' | 'standard' | 'pro' | 'max' | 'admin_lifetime';

export interface StoredPremiumState {
  plan: PremiumPlanType;
  isActive: boolean;
  activatedAt?: string;
  source?: 'purchase' | 'promo' | 'admin';
}

export const isUserAdmin = (email?: string): boolean => {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  if (clean.includes('nirbhayadmin')) return true;
  return clean === MASTER_ADMIN_ACCOUNT.email.toLowerCase() || clean === SECONDARY_ADMIN_ACCOUNT.email.toLowerCase();
};

export const getStoredPremiumPlan = (): StoredPremiumState => {
  try {
    const currentUser = getCurrentUser();
    if (isUserAdmin(currentUser?.email)) {
      return { plan: 'admin_lifetime', isActive: true, source: 'admin', activatedAt: '2026-01-01T00:00:00.000Z' };
    }
    const raw = storage.getItem(STORAGE_KEYS.PREMIUM_PLAN);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (e) {}
  return { plan: 'none', isActive: false };
};

export const setStoredPremiumPlan = (plan: PremiumPlanType, source: 'purchase' | 'promo' | 'admin' = 'purchase'): StoredPremiumState => {
  const state: StoredPremiumState = {
    plan,
    isActive: plan !== 'none',
    activatedAt: new Date().toISOString(),
    source
  };
  storage.setItem(STORAGE_KEYS.PREMIUM_PLAN, JSON.stringify(state));
  return state;
};

export const isPremiumPlanActive = (userEmail?: string): boolean => {
  if (isUserAdmin(userEmail)) {
    return true;
  }
  const current = getStoredPremiumPlan();
  return current.isActive && current.plan !== 'none';
};

export const calculateAgeFromDOB = (dobString?: string): number | undefined => {
  if (!dobString) return undefined;
  const birthDate = new Date(dobString);
  if (isNaN(birthDate.getTime())) return undefined;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age >= 0 ? age : 0;
};

export const registerUser = (userData: { 
  firstName: string; 
  lastName: string; 
  email: string; 
  password?: string; 
  gender?: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  conversationTone?: 'friendly_normal' | 'general_knowledge' | 'mature_flirty' | 'study_academic';
  interests?: string[];
}): { success: boolean; message: string; user?: UserProfile } => {
  const users = getStoredUsers();
  const emailClean = userData.email.trim().toLowerCase();
  
  if (!userData.firstName.trim()) return { success: false, message: 'First name is required' };
  if (!emailClean) return { success: false, message: 'Email is required' };
  if (!userData.password || userData.password.length < 4) return { success: false, message: 'Password must be at least 4 characters' };

  const existing = users.find(u => u.email.toLowerCase() === emailClean);
  if (existing) {
    return { success: false, message: 'An account with this email already exists. Please log in.' };
  }

  const calculatedAge = calculateAgeFromDOB(userData.dateOfBirth);

  const newUser: UserProfile = {
    id: 'user-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    firstName: userData.firstName.trim(),
    lastName: userData.lastName.trim(),
    email: emailClean,
    password: userData.password,
    gender: userData.gender || 'female',
    dateOfBirth: userData.dateOfBirth,
    age: calculatedAge,
    conversationTone: userData.conversationTone || 'friendly_normal',
    interests: userData.interests || ['General Knowledge', 'Friendly Chat'],
    createdAt: new Date().toISOString()
  };

  const updatedUsers = [...users, newUser];
  saveStoredUsers(updatedUsers);
  setCurrentUser(newUser);

  // Update friend memory name & DOB info
  addOrUpdateMemory('Friend Name', `${newUser.firstName} ${newUser.lastName}`.trim());
  if (newUser.dateOfBirth) {
    addOrUpdateMemory('Birthday / DOB', newUser.dateOfBirth);
  }
  if (calculatedAge !== undefined) {
    addOrUpdateMemory('Age', `${calculatedAge} years old`);
  }

  return { success: true, message: 'Account created successfully!', user: newUser };
};

export const loginUser = (email: string, password: string): { success: boolean; message: string; user?: UserProfile } => {
  const users = getStoredUsers();
  const emailClean = email.trim().toLowerCase();

  if (isUserSuspended(emailClean)) {
    return { 
      success: false, 
      message: 'This account has been permanently suspended by administrator. Public access is disabled.' 
    };
  }
  
  const user = users.find(u => u.email.toLowerCase() === emailClean);
  if (!user) {
    return { success: false, message: 'No account found with this email. Please create an account.' };
  }

  if (user.password !== password) {
    return { success: false, message: 'Incorrect password. Please try again or reset password.' };
  }

  if (isUserSuspended(user.id) || isUserSuspended(user.email) || user.status === 'suspended' || user.status === 'disabled') {
    return { 
      success: false, 
      message: 'This account has been permanently suspended by administrator. Access restricted.' 
    };
  }

  setCurrentUser(user);
  addOrUpdateMemory('Friend Name', `${user.firstName} ${user.lastName}`.trim());
  return { success: true, message: `Welcome back, ${user.firstName}!`, user };
};

export interface SecurityAuditData {
  sessionStart: number;
  nameChangeCount: number;
  emailChangeCount: number;
  passwordChangeCount: number;
  dataCleanMode: 'auto' | 'manual' | 'permanent';
  lastCleanedTimestamp: number | null;
  manualCleanCount: number;
}

export const getSecurityAuditData = (): SecurityAuditData => {
  try {
    let sessionStart = Number(storage.getItem(STORAGE_KEYS.SESSION_START));
    if (!sessionStart || isNaN(sessionStart)) {
      sessionStart = Date.now();
      storage.setItem(STORAGE_KEYS.SESSION_START, String(sessionStart));
    }
    const raw = storage.getItem(STORAGE_KEYS.SECURITY_METRICS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        sessionStart,
        nameChangeCount: parsed.nameChangeCount || 0,
        emailChangeCount: parsed.emailChangeCount || 0,
        passwordChangeCount: parsed.passwordChangeCount || 0,
        dataCleanMode: parsed.dataCleanMode || 'permanent',
        lastCleanedTimestamp: parsed.lastCleanedTimestamp || null,
        manualCleanCount: parsed.manualCleanCount || 0
      };
    }
    return {
      sessionStart,
      nameChangeCount: 0,
      emailChangeCount: 0,
      passwordChangeCount: 0,
      dataCleanMode: 'permanent',
      lastCleanedTimestamp: null,
      manualCleanCount: 0
    };
  } catch {
    return {
      sessionStart: Date.now(),
      nameChangeCount: 0,
      emailChangeCount: 0,
      passwordChangeCount: 0,
      dataCleanMode: 'permanent',
      lastCleanedTimestamp: null,
      manualCleanCount: 0
    };
  }
};

export const saveSecurityAuditData = (data: Partial<SecurityAuditData>): SecurityAuditData => {
  const current = getSecurityAuditData();
  const updated = { ...current, ...data };
  storage.setItem(STORAGE_KEYS.SECURITY_METRICS, JSON.stringify(updated));
  return updated;
};

export const incrementAuditMetric = (type: 'name' | 'email' | 'password'): void => {
  const current = getSecurityAuditData();
  if (type === 'name') current.nameChangeCount += 1;
  if (type === 'email') current.emailChangeCount += 1;
  if (type === 'password') current.passwordChangeCount += 1;
  saveSecurityAuditData(current);
};

export const cleanSecurityDataLogs = (mode: 'auto' | 'manual' | 'permanent' = 'manual'): SecurityAuditData => {
  const current = getSecurityAuditData();
  const newSessionStart = Date.now();
  storage.setItem(STORAGE_KEYS.SESSION_START, String(newSessionStart));
  const updated: SecurityAuditData = {
    sessionStart: newSessionStart,
    nameChangeCount: 0,
    emailChangeCount: 0,
    passwordChangeCount: 0,
    dataCleanMode: mode,
    lastCleanedTimestamp: Date.now(),
    manualCleanCount: current.manualCleanCount + 1
  };
  saveSecurityAuditData(updated);
  return updated;
};

export const getUsageDuration = (): { hours: number; minutes: number; seconds: number; formatted: string } => {
  const data = getSecurityAuditData();
  const diffMs = Math.max(0, Date.now() - data.sessionStart);
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const formatted = hours > 0 ? `${hours} hr ${minutes} min` : `${minutes} min ${seconds}s`;
  return { hours, minutes, seconds, formatted };
};

export const updateUserProfile = (
  id: string, 
  updates: { 
    firstName: string; 
    lastName: string; 
    email: string; 
    password?: string; 
    gender?: 'male' | 'female' | 'other';
    dateOfBirth?: string;
    conversationTone?: 'friendly_normal' | 'general_knowledge' | 'mature_flirty' | 'study_academic';
    interests?: string[];
  }
): { success: boolean; message: string; user?: UserProfile } => {
  const users = getStoredUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return { success: false, message: 'User not found' };

  const emailClean = updates.email.trim().toLowerCase();
  const duplicate = users.find(u => u.email.toLowerCase() === emailClean && u.id !== id);
  if (duplicate) return { success: false, message: 'Another account is already using this email.' };

  const current = users[index];
  const isNameChanged = (current.firstName.trim() !== updates.firstName.trim()) || (current.lastName.trim() !== updates.lastName.trim());
  const isEmailChanged = current.email.toLowerCase() !== emailClean;
  const isPasswordChanged = !!updates.password && updates.password !== current.password;

  if (isNameChanged) incrementAuditMetric('name');
  if (isEmailChanged) incrementAuditMetric('email');
  if (isPasswordChanged) incrementAuditMetric('password');

  const nameCount = (current.nameChangeCount || 0) + (isNameChanged ? 1 : 0);
  const emailCount = (current.emailChangeCount || 0) + (isEmailChanged ? 1 : 0);
  const passCount = (current.passwordChangeCount || 0) + (isPasswordChanged ? 1 : 0);

  const finalDOB = updates.dateOfBirth !== undefined ? updates.dateOfBirth : users[index].dateOfBirth;
  const calculatedAge = calculateAgeFromDOB(finalDOB);

  const updated: UserProfile = {
    ...users[index],
    firstName: updates.firstName.trim(),
    lastName: updates.lastName.trim(),
    email: emailClean,
    dateOfBirth: finalDOB,
    age: calculatedAge,
    nameChangeCount: nameCount,
    emailChangeCount: emailCount,
    passwordChangeCount: passCount,
    ...(updates.password ? { password: updates.password } : {}),
    ...(updates.gender ? { gender: updates.gender } : {}),
    ...(updates.conversationTone ? { conversationTone: updates.conversationTone } : {}),
    ...(updates.interests ? { interests: updates.interests } : {})
  };

  users[index] = updated;
  saveStoredUsers(users);
  setCurrentUser(updated);
  addOrUpdateMemory('Friend Name', `${updated.firstName} ${updated.lastName}`.trim());
  if (updated.dateOfBirth) {
    addOrUpdateMemory('Birthday / DOB', updated.dateOfBirth);
  }
  if (calculatedAge !== undefined) {
    addOrUpdateMemory('Age', `${calculatedAge} years old`);
  }
  if (updated.conversationTone) {
    addOrUpdateMemory('Conversation Style', updated.conversationTone);
  }

  return { success: true, message: 'Account details saved successfully!', user: updated };
};

export const getUserAccountPassword = (identifier?: string): { success: boolean; password?: string; message: string } => {
  const users = getStoredUsers();
  const currentUser = getCurrentUser();
  
  if (!identifier && !currentUser) {
    return { success: false, message: 'No logged in user found. Please login or provide your email.' };
  }
  
  const targetUser = identifier 
    ? users.find(u => u.email.toLowerCase() === identifier.trim().toLowerCase() || u.id === identifier)
    : currentUser;
    
  if (!targetUser || !targetUser.password) {
    return { success: false, message: 'Account password could not be retrieved.' };
  }
  
  return { 
    success: true, 
    password: targetUser.password, 
    message: `Account password retrieved successfully for ${targetUser.email}` 
  };
};

export const resetUserPassword = (email: string, newPassword: string): { success: boolean; message: string } => {
  const users = getStoredUsers();
  const emailClean = email.trim().toLowerCase();
  const index = users.findIndex(u => u.email.toLowerCase() === emailClean);
  
  if (index === -1) {
    return { success: false, message: 'No account registered with this email.' };
  }

  if (!newPassword || newPassword.length < 4) {
    return { success: false, message: 'Password must be at least 4 characters long.' };
  }

  users[index].password = newPassword;
  saveStoredUsers(users);
  
  const current = getCurrentUser();
  if (current && current.email.toLowerCase() === emailClean) {
    setCurrentUser({ ...current, password: newPassword });
  }

  return { success: true, message: 'Password reset successfully! You can now log in.' };
};

// --- 6. BACKUP / EXPORT / IMPORT RECOVERY ---
export const exportAllUserData = (): string => {
  const backup = {
    exportedAt: new Date().toISOString(),
    version: 2,
    currentUser: getCurrentUser(),
    users: getStoredUsers(),
    settings: getStoredSettings(),
    chatHistory: getStoredChatHistory(),
    memories: getStoredMemories(),
    timers: getStoredTimers(),
    reminders: getStoredReminders()
  };
  return JSON.stringify(backup, null, 2);
};

export const importUserData = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    if (data.currentUser) setCurrentUser(data.currentUser);
    if (Array.isArray(data.users)) saveStoredUsers(data.users);
    if (data.settings) saveStoredSettings(data.settings);
    if (Array.isArray(data.chatHistory)) saveStoredChatHistory(data.chatHistory);
    if (Array.isArray(data.memories)) saveStoredMemories(data.memories);
    if (Array.isArray(data.timers)) saveStoredTimers(data.timers);
    if (Array.isArray(data.reminders)) saveStoredReminders(data.reminders);
    return true;
  } catch (e) {
    console.error("Failed to import user backup data:", e);
    return false;
  }
};
