import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { TenantUserService } from './tenant-user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UserController],
  providers: [
    UserService,
    TenantUserService,
    createTenantRepositoryProvider(User),
  ],
  exports: [UserService, TenantUserService, TypeOrmModule],
})
export class UserModule {}
