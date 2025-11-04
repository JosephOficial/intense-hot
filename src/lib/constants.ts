// ============================================
// CONSTANTS - Centralized Configuration
// ============================================

// Cache Configuration
export const CACHE_CONFIG = {
  // Cache rápido (contadores, listas)
  FAST_STALE_TIME: 30 * 1000, // 30 segundos
  FAST_GC_TIME: 2 * 60 * 1000, // 2 minutos
  
  // Cache médio (profiles, mensagens)
  MEDIUM_STALE_TIME: 2 * 60 * 1000, // 2 minutos
  MEDIUM_GC_TIME: 5 * 60 * 1000, // 5 minutos
  
  // Cache lento (dados estáticos)
  SLOW_STALE_TIME: 10 * 60 * 1000, // 10 minutos
  SLOW_GC_TIME: 30 * 60 * 1000, // 30 minutos
  
  // Configurações legadas (manter compatibilidade)
  STALE_TIME: 2 * 60 * 1000,
  GC_TIME: 5 * 60 * 1000,
  
  // Configurações específicas
  PROFILE_STALE_TIME: 2 * 60 * 1000,
  PROFILE_GC_TIME: 10 * 60 * 1000,
  MESSAGES_STALE_TIME: 1 * 60 * 1000, // 1 minuto
  MESSAGES_GC_TIME: 5 * 60 * 1000,
} as const;

// Upload Configuration
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_VIDEO_SIZE: 50 * 1024 * 1024, // 50MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/webm', 'video/quicktime'],
  ALLOWED_AUDIO_TYPES: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
} as const;

// API Configuration
export const API_CONFIG = {
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  TIMEOUT: 30000, // 30 seconds
} as const;

// Realtime Configuration
export const REALTIME_CONFIG = {
  PRESENCE_UPDATE_INTERVAL: 30000, // 30 seconds
  MESSAGE_CLEANUP_DAYS: 7,
  COUNTDOWN_DURATION: 9, // seconds
} as const;

// User Limits
export const USER_LIMITS = {
  MAX_GROUPS: 2,
  MAX_ROOMS: 2,
  MAX_GALLERY_PHOTOS: 10,
  MAX_GROUP_MEMBERS: 10,
  MAX_ROOM_MEMBERS: 20,
} as const;

// Privacy Settings
export const PRIVACY_LEVELS = {
  PUBLIC: 'public',
  PRIVATE: 'private',
  FRIENDS_ONLY: 'friends',
} as const;

// Friendship Status
export const FRIENDSHIP_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
} as const;

// Message Types
export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  FILE: 'file',
} as const;

// Delivery Status
export const DELIVERY_STATUS = {
  SENT: 'sent',
  DELIVERED: 'delivered',
  READ: 'read',
  FAILED: 'failed',
} as const;
