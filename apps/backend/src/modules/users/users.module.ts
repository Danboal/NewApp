import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ProfileEntity } from './entities/profile.entity'
import { UsersRepository } from './users.repository'

@Module({
  imports: [TypeOrmModule.forFeature([ProfileEntity])],
  providers: [UsersRepository],
  exports: [UsersRepository],
})
export class UsersModule {}
