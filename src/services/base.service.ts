import { createClient } from '@/utils/supabase/client'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { ERROR_MESSAGES } from '@/constants'

export abstract class BaseService {
  protected supabase: SupabaseClient

  constructor(supabaseClient?: SupabaseClient) {
    this.supabase = supabaseClient || createClient()
  }

  protected async getCurrentUser(): Promise<User> {
    const { data: { user }, error } = await this.supabase.auth.getUser()
    
    if (error || !user) {
      throw new Error(ERROR_MESSAGES.AUTH_REQUIRED)
    }
    
    return user
  }

  protected handleError(error: unknown, context: string): never {
    console.error(`[${context}]`, error)
    
    if (error instanceof Error) {
      throw error
    }
    
    throw new Error(`${ERROR_MESSAGES.UNKNOWN_ERROR}: ${context}`)
  }

  protected logOperation(operation: string, details?: unknown): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${this.constructor.name}] ${operation}`, details || '')
    }
  }
}
