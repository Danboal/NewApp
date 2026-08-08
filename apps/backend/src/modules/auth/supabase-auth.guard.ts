import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { createClient } from '@supabase/supabase-js'
import type { Request } from 'express'

export interface AuthenticatedRequest extends Request {
  userId: string
  userEmail: string | null
}

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const authHeader = request.headers.authorization

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('認証トークンが必要です')
    }

    const token = authHeader.slice(7)
    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new UnauthorizedException('Supabase設定が不足しています')
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    const { data: { user }, error } = await supabase.auth.getUser(token)

    if (error || !user) {
      throw new UnauthorizedException('無効なトークンです')
    }

    request.userId = user.id
    request.userEmail = user.email ?? null
    return true
  }
}
