import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common'
import { AcceptShareDtoSchema } from '@app/shared'
import type { AuthenticatedRequest } from '../auth/supabase-auth.guard'
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard'
import { CurrentUserId } from '../auth/current-user.decorator'
import {
  AcceptShareUseCase,
  CreateInviteUseCase,
  ListPartnersUseCase,
} from './sharing.usecases'

@Controller('sharing')
@UseGuards(SupabaseAuthGuard)
export class SharingController {
  constructor(
    private readonly createInviteUseCase: CreateInviteUseCase,
    private readonly acceptShareUseCase: AcceptShareUseCase,
    private readonly listPartnersUseCase: ListPartnersUseCase,
  ) {}

  @Post('invites')
  async createInvite(@CurrentUserId() userId: string, @Req() req: AuthenticatedRequest) {
    return this.createInviteUseCase.execute(userId, req.userEmail)
  }

  @Post('accept')
  async accept(@CurrentUserId() userId: string, @Body() body: unknown) {
    const { token } = AcceptShareDtoSchema.parse(body)
    await this.acceptShareUseCase.execute(userId, token)
    return { success: true }
  }

  @Get('partners')
  async partners(@CurrentUserId() userId: string) {
    return this.listPartnersUseCase.execute(userId)
  }
}
