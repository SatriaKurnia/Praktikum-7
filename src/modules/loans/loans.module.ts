import { Module } from '@nestjs/common';
import { LoansController } from './loans.controller';
import { LoansService } from './loans.service';
import { BooksModule } from '../books/books.module';
import { MembersModule } from '../members/members.module';

/**
 * LoansModule: modul peminjaman.
 * imports BooksModule & MembersModule untuk memakai BooksService dan
 * MembersService yang di-export keduanya (komunikasi antar modul via DI).
 */
@Module({
  imports: [BooksModule, MembersModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
