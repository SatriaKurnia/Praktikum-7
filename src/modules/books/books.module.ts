import { Module } from '@nestjs/common';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';

/**
 * BooksModule: feature module domain Buku.
 * exports BooksService agar modul lain (LoansModule) dapat memakainya.
 */
@Module({
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService], // WAJIB: dipakai LoansModule
})
export class BooksModule {}
