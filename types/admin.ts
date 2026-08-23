export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'MODERATOR' | 'SUPPORT';

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  avatar?: string;
  isMfaEnabled?: boolean;
  isActive: boolean;
  lastLoginAt: string;
  createdAt: string;
  allowedIpList?: string[];
  department?: string;
  forceLogoutTimestamp?: number;
}

export interface AdminRoleDefinition {
  role: AdminRole;
  title: string;
  description: string;
  badgeColor: string;
  permissions: {
    canManageUsers: boolean;
    canDeleteUsers: boolean;
    canManageAi: boolean;
    canManageVoice: boolean;
    canManageThemes: boolean;
    canManagePricing: boolean;
    canProcessRefunds: boolean;
    canManageApiKeys: boolean;
    canAccessDatabase: boolean;
    canSendBroadcasts: boolean;
    canManageCms: boolean;
    canManageSecurity: boolean;
    canAssignRoles: boolean;
    canViewAuditLogs: boolean;
    canExecuteEmergency: boolean;
    canExportBackups: boolean;
    canRestoreBackups: boolean;
  };
}

export interface AuditLogEntry {
  id: string;
  adminUid: string;
  adminEmail: string;
  adminRole: AdminRole;
  action: string;
  category: 'AUTH' | 'USER' | 'AI' | 'VOICE' | 'THEME' | 'BILLING' | 'SECURITY' | 'EMERGENCY' | 'SYSTEM' | 'CMS';
  targetResource: string;
  targetId?: string;
  timestamp: string;
  result: 'SUCCESS' | 'FAILURE' | 'WARNING' | 'BLOCKED';
  reason?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

export interface ManagedUser {
  id: string;
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  gender?: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  age?: number;
  status: 'active' | 'suspended' | 'disabled' | 'pending_verification';
  planTier: 'free' | 'pro' | 'vip_max';
  planExpiresAt?: string;
  aiRequestsToday: number;
  aiRequestsTotal: number;
  voiceMinutesUsed: number;
  memoriesCount: number;
  lastActiveAt: string;
  createdAt: string;
  lastLoginIp?: string;
  deviceInfo?: string;
  restrictions?: string[];
  notes?: string;
}

export interface AiSystemSettings {
  defaultModel: string;
  availableModels: string[];
  fallbackModel: string;
  systemPrompt: string;
  assistantPersona: 'friendly_companion' | 'smart_mentor' | 'caring_bestie' | 'professional_ai';
  languageTone: 'natural_hinglish' | 'pure_hindi' | 'pure_english';
  temperature: number;
  topP: number;
  maxOutputTokens: number;
  freeTierDailyLimit: number;
  proTierDailyLimit: number;
  vipTierDailyLimit: number;
  isAiEnabled: boolean;
  isMaintenanceMode: boolean;
  maintenanceReason?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface VoiceSystemSettings {
  defaultVoiceId: string;
  availableVoiceIds: string[];
  speechRate: number;
  speechPitch: number;
  freeVoiceQuotaMinutes: number;
  proVoiceQuotaMinutes: number;
  vipVoiceQuotaMinutes: number;
  isVoiceEnabled: boolean;
  isGeminiLiveEnabled: boolean;
  isWebSpeechFallbackEnabled: boolean;
  isMaintenanceMode: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface ManagedTheme {
  id: string;
  name: string;
  subtitle: string;
  category: 'free' | 'premium' | '3d_multicolor' | '3d_premium';
  isLocked: boolean;
  lockedBadge?: string;
  is3D?: boolean;
  previewColor: string;
  bgGradient: string;
  cardBg: string;
  cardBorder: string;
  accentTextColor: string;
  headerTextColor: string;
  order: number;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlanConfig {
  id: 'free' | 'pro' | 'vip_max';
  name: string;
  tagline: string;
  badge: string;
  priceMonthlyInr: number;
  priceYearlyInr: number;
  priceLifetimeInr?: number;
  currency: string;
  aiRequestLimitPerDay: number;
  voiceCallLimitMinutes: number;
  memoryLimit: number;
  features: string[];
  isPopular?: boolean;
  isAvailable: boolean;
  trialDays: number;
}

export interface TransactionRecord {
  id: string;
  transactionNumber: string;
  userId: string;
  userEmail: string;
  userName: string;
  planId: 'pro' | 'vip_max';
  amount: number;
  currency: string;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'Wallet' | 'Admin_Grant';
  gatewayRef?: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED' | 'REFUNDED';
  createdAt: string;
  refundReason?: string;
  refundedAt?: string;
  refundedBy?: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'in_app' | 'push' | 'maintenance' | 'feature' | 'promotion';
  targetAudience: 'ALL' | 'FREE' | 'PRO' | 'VIP_MAX' | 'SPECIFIC_USERS';
  targetUserIds?: string[];
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'EXPIRED';
  scheduledAt?: string;
  publishedAt?: string;
  expiresAt?: string;
  actionUrl?: string;
  createdAt: string;
  createdBy: string;
}

export interface AppAnnouncement {
  id: string;
  title: string;
  content: string;
  type: 'banner' | 'modal_popup' | 'ribbon';
  bannerBgGradient: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  isActive: boolean;
  startsAt: string;
  endsAt: string;
  clickUrl?: string;
  dismissible: boolean;
  createdAt: string;
  createdBy: string;
}

export interface CmsArticle {
  id: string;
  slug: string;
  category: 'faq' | 'help' | 'tutorial' | 'about_app' | 'about_developer' | 'privacy' | 'terms' | 'guidelines' | 'changelog';
  title: string;
  contentMarkdown: string;
  version: string;
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface SecurityEvent {
  id: string;
  type: 'FAILED_LOGIN' | 'SUSPICIOUS_IP' | 'BRUTE_FORCE_TRIGGER' | 'PRIVILEGE_ESCALATION_ATTEMPT' | 'UNAUTHORIZED_ACCESS';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  adminEmail?: string;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  description: string;
  isResolved: boolean;
  resolvedBy?: string;
}

export interface GlobalAppSettings {
  appName: string;
  appLogoUrl: string;
  appVersion: string;
  isRegistrationEnabled: boolean;
  allowedAuthMethods: ('google' | 'email_password' | 'guest')[];
  defaultLanguage: string;
  defaultThemeId: string;
  defaultVoiceId: string;
  isGlobalMaintenanceMode: boolean;
  maintenanceMessage?: string;
  maxFileUploadMb: number;
  contactSupportEmail: string;
  supportTelegramUrl: string;
  updatedAt: string;
  updatedBy: string;
}

export interface EmergencyControlsState {
  aiKillSwitch: boolean;
  voiceKillSwitch: boolean;
  registrationKillSwitch: boolean;
  paymentKillSwitch: boolean;
  cloudSyncKillSwitch: boolean;
  globalMaintenanceMode: boolean;
  lastTriggeredBy?: string;
  lastTriggeredAt?: string;
  reason?: string;
}

export interface AdminDashboardMetrics {
  totalUsers: number;
  activeUsersToday: number;
  newUsersToday: number;
  onlineUsersNow: number;
  freeUsersCount: number;
  proUsersCount: number;
  vipMaxUsersCount: number;
  totalAiRequests24h: number;
  totalVoiceMinutes24h: number;
  totalRevenueMonthlyInr: number;
  todayRevenueInr: number;
  failedRequestsCount24h: number;
  errorRatePercentage: number;
  firestoreStorageUsageMb: number;
  firebaseReads24h: number;
  firebaseWrites24h: number;
  systemHealthStatus: 'HEALTHY' | 'DEGRADED' | 'CRITICAL';
  geminiApiStatus: 'HEALTHY' | 'WARNING' | 'DOWN';
  firestoreStatus: 'HEALTHY' | 'WARNING' | 'DOWN';
  voiceEngineStatus: 'HEALTHY' | 'WARNING' | 'DOWN';
}
