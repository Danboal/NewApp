import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthModule } from './modules/auth/auth.module'
import { GeocodingModule } from './modules/geocoding/geocoding.module'
import { SharingModule } from './modules/sharing/sharing.module'
import { TransactionsModule } from './modules/transactions/transactions.module'
import { UsersModule } from './modules/users/users.module'
import { ProfileEntity } from './modules/users/entities/profile.entity'
import { SharePairEntity } from './modules/sharing/entities/share-pair.entity'
import { TransactionEntity } from './modules/transactions/entities/transaction.entity'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [ProfileEntity, TransactionEntity, SharePairEntity],
      synchronize: process.env.NODE_ENV !== 'production',
      ssl: process.env.DATABASE_URL?.includes('supabase')
        ? { rejectUnauthorized: false }
        : false,
      extra: {
        max: 5,
      },
    }),
    AuthModule,
    UsersModule,
    TransactionsModule,
    GeocodingModule,
    SharingModule,
  ],
})
export class AppModule {}
