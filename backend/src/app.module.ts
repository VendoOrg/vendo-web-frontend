import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { AuthModule } from './modules/auth/auth.module';
import { MarketplaceModule } from './modules/marketplace/marketplace.module';
import { PaymentModule } from './modules/payment/payment.module';
import { VaultModule } from './modules/vault/vault.module';
import { AdminModule } from './modules/admin/admin.module';
import { ModerationModule } from './modules/moderation/moderation.module';

import { JwtStrategy } from './common/strategies/jwt.strategy';
import { ApiKeyStrategy } from './common/strategies/api-key.strategy';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // JWT
    JwtModule.registerAsync({
      isGlobal: true,
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'vendo-dev-secret-key',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
          algorithm: 'HS256',
        },
      }),
      inject: [ConfigService],
    }),

    // Passport & Auth
    PassportModule.register({ defaultStrategy: 'jwt' }),

    // Application Modules
    AuthModule,
    MarketplaceModule,
    PaymentModule,
    VaultModule,
    AdminModule,
    ModerationModule,
  ],
  controllers: [AppController],
  providers: [AppService, JwtStrategy, ApiKeyStrategy],
})
export class AppModule {}
