import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SecurityEvent {
  action: string;
  resourceType?: string;
  resourceId?: string;
}

export function useSecurityAudit() {
  const [isLogging, setIsLogging] = useState(false);

  const logSecurityEvent = async (event: SecurityEvent) => {
    if (isLogging) return;
    
    setIsLogging(true);
    try {
      // Call the security logging function
      const { error } = await supabase.rpc('log_security_event', {
        p_action: event.action,
        p_resource_type: event.resourceType || null,
        p_resource_id: event.resourceId || null
      });

      if (error) {
        console.error('Failed to log security event:', error);
      }
    } catch (error) {
      console.error('Security logging error:', error);
    } finally {
      setIsLogging(false);
    }
  };

  // Pre-defined security event loggers
  const logLoginAttempt = () => logSecurityEvent({ action: 'login_attempt' });
  const logLogout = () => logSecurityEvent({ action: 'logout' });
  const logProfileAccess = (profileId: string) => 
    logSecurityEvent({ 
      action: 'profile_access', 
      resourceType: 'profile', 
      resourceId: profileId 
    });
  const logMessageSent = (messageId: string) => 
    logSecurityEvent({ 
      action: 'message_sent', 
      resourceType: 'message', 
      resourceId: messageId 
    });
  const logPhotoUpload = (photoId: string) => 
    logSecurityEvent({ 
      action: 'photo_upload', 
      resourceType: 'photo', 
      resourceId: photoId 
    });
  const logSuspiciousActivity = (details: string) => 
    logSecurityEvent({ 
      action: 'suspicious_activity', 
      resourceType: 'security', 
      resourceId: details 
    });

  return {
    logSecurityEvent,
    logLoginAttempt,
    logLogout,
    logProfileAccess,
    logMessageSent,
    logPhotoUpload,
    logSuspiciousActivity,
    isLogging
  };
}