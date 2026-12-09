import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { LoansService, type Loan } from './loans.service';

/** Bentuk body request pembuatan peminjaman. */
interface CreateLoanDto {
  memberId: number;
  bookId: number;
}

/** LoansController: routing HTTP untuk resource /loans. */
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  /** GET /loans : seluruh riwayat peminjaman. */
  @Get()
  findAll(): Loan[] {
    return this.loansService.findAll();
  }

  /** GET /loans/member/:memberId/active : peminjaman aktif milik satu member (nilai plus). */
  @Get('member/:memberId/active')
  findActiveByMember(@Param('memberId', ParseIntPipe) memberId: number): Loan[] {
    return this.loansService.findActiveByMember(memberId);
  }

  /** POST /loans : buat peminjaman baru. */
  @Post()
  create(@Body() dto: CreateLoanDto): Loan {
    return this.loansService.create(dto?.memberId, dto?.bookId);
  }

  /** PATCH /loans/:id/return : kembalikan buku, stok bertambah (nilai plus). */
  @Patch(':id/return')
  returnBook(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.returnBook(id);
  }
}
