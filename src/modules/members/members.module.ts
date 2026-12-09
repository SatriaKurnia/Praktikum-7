import { Module } from '@nestjs/common';
import { MembersController } from './members.controller';
import { MembersService } from './members.service';

/**
 * MembersModule: feature module domain Anggota.
 * exports MembersService agar modul lain (LoansModule) dapat memakainya.
 */
@Module({
  controllers: [MembersController],
  providers: [MembersService],
  exports: [MembersService], // WAJIB: dipakai LoansModule
})
export class MembersModule {}
