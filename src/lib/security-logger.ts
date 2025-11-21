import { supabase } from './supabase'

export type SecurityEventType =
  | 'login_success'
  | 'login_failed'
  | 'logout'
  | 'password_change'
  | 'password_reset_request'
  | 'password_reset_complete'
  | 'account_locked'
  | 'suspicious_activity'
  | 'rate_limit_exceeded'
  | 'admin_action'

export type SecuritySeverity = 'low' | 'medium' | 'high' | 'critical'

export interface SecurityLogData {
  eventType: SecurityEventType
  userId?: string
  email?: string
  ipAddress?: string
  userAgent?: string
  metadata?: Record<string, any>
  severity?: SecuritySeverity
}

class SecurityLogger {
  private async logToDatabase(logData: SecurityLogData): Promise<void> {
    try {
      // Check if security_logs table exists by attempting a simple query
      const { error: testError } = await supabase
        .from('security_logs')
        .select('id')
        .limit(1)

      // If table doesn't exist, skip database logging
      if (testError && testError.code === '42P01') { // PostgreSQL table doesn't exist error
        return // Silently skip - security logging is optional
      }

      const { error } = await supabase
        .from('security_logs')
        .insert({
          event_type: logData.eventType,
          user_id: logData.userId || null,
          email: logData.email || null,
          ip_address: logData.ipAddress || null,
          user_agent: logData.userAgent || null,
          metadata: logData.metadata || {},
          severity: logData.severity || 'info',
        })

      if (error) {
        console.error('Error logging security event to database:', error)
      }
    } catch (error) {
      console.error('Failed to log security event:', error)
    }
  }

  private logToConsole(logData: SecurityLogData): void {
    const timestamp = new Date().toISOString()
    const logLevel = this.getLogLevel(logData.severity || 'low')

    console[logLevel](`[${timestamp}] SECURITY [${logData.severity?.toUpperCase() || 'LOW'}] ${logData.eventType}:`, {
      userId: logData.userId,
      email: logData.email,
      ipAddress: logData.ipAddress,
      metadata: logData.metadata,
    })
  }

  private getLogLevel(severity: SecuritySeverity): 'log' | 'warn' | 'error' {
    switch (severity) {
      case 'low':
      case 'medium':
        return 'log'
      case 'high':
        return 'warn'
      case 'critical':
        return 'error'
      default:
        return 'log'
    }
  }

  async log(logData: SecurityLogData): Promise<void> {
    // Log to console immediately
    this.logToConsole(logData)

    // Log to database asynchronously
    this.logToDatabase(logData)
  }

  // Convenience methods for common events
  async logLoginSuccess(userId: string, email: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.log({
      eventType: 'login_success',
      userId,
      email,
      ipAddress,
      userAgent,
      severity: 'low',
    })
  }

  async logLoginFailed(email: string, reason: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.log({
      eventType: 'login_failed',
      email,
      ipAddress,
      userAgent,
      metadata: { reason },
      severity: 'medium',
    })
  }

  async logPasswordChange(userId: string, email: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.log({
      eventType: 'password_change',
      userId,
      email,
      ipAddress,
      userAgent,
      severity: 'medium',
    })
  }

  async logRateLimitExceeded(identifier: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.log({
      eventType: 'rate_limit_exceeded',
      ipAddress,
      userAgent,
      metadata: { identifier },
      severity: 'high',
    })
  }

  async logSuspiciousActivity(description: string, userId?: string, email?: string, ipAddress?: string, metadata?: Record<string, any>): Promise<void> {
    await this.log({
      eventType: 'suspicious_activity',
      userId,
      email,
      ipAddress,
      metadata: { description, ...metadata },
      severity: 'high',
    })
  }

  // Helper to extract request info
  extractRequestInfo(request: Request): { ipAddress: string; userAgent: string } {
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      request.headers.get('x-client-ip') ||
      'unknown'

    const userAgent = request.headers.get('user-agent') || 'unknown'

    return { ipAddress, userAgent }
  }
}

// Export singleton instance
export const securityLogger = new SecurityLogger()