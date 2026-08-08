import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import {
  TransactionQueryDtoSchema,
  UpdateCategoryDtoSchema,
} from '@app/shared'
import type { AuthenticatedRequest } from '../auth/supabase-auth.guard'
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard'
import { CurrentUserId } from '../auth/current-user.decorator'
import {
  GetSummariesUseCase,
  GetTransactionUseCase,
  ImportTransactionsUseCase,
  ListTransactionsUseCase,
  UpdateCategoryUseCase,
} from './transactions.usecases'

@Controller('transactions')
@UseGuards(SupabaseAuthGuard)
export class TransactionsController {
  constructor(
    private readonly importUseCase: ImportTransactionsUseCase,
    private readonly listUseCase: ListTransactionsUseCase,
    private readonly getUseCase: GetTransactionUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly summariesUseCase: GetSummariesUseCase,
  ) {}

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  async import(
    @CurrentUserId() userId: string,
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file: Express.Multer.File,
    @Body('source') source: string,
  ) {
    if (!file) {
      throw new BadRequestException('CSVファイルが必要です')
    }
    return this.importUseCase.execute(userId, req.userEmail, source, file.buffer)
  }

  @Get()
  async list(@CurrentUserId() userId: string, @Query() query: Record<string, string>) {
    const parsed = TransactionQueryDtoSchema.parse(query)
    return this.listUseCase.execute(userId, parsed)
  }

  @Get('summaries')
  async summaries(@CurrentUserId() userId: string) {
    return this.summariesUseCase.execute(userId)
  }

  @Get(':id')
  async get(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.getUseCase.execute(userId, id)
  }

  @Patch(':id/category')
  async updateCategory(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const { category } = UpdateCategoryDtoSchema.parse(body)
    return this.updateCategoryUseCase.execute(userId, id, category)
  }
}
