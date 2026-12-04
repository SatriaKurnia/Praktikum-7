import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // WAJIB: agar service bisa dipakai modul lain (Orders)
})
export class UsersModule { }
