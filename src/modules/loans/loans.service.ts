import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { BooksService } from '../books/books.service';
import { MembersService } from '../members/members.service';

/**
 * Kontrak data Peminjaman.
 * - loanDate   : waktu peminjaman (ISO 8601)
 * - returnDate : waktu pengembalian (ISO 8601); null = masih dipinjam (aktif)
 */
export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string;
  returnDate: string | null;
}

/** Batas maksimum peminjaman aktif per member. */
export const MAX_ACTIVE_LOANS = 3;

/**
 * LoansService: business logic peminjaman.
 * Dependensi (BooksService, MembersService) disuntik lewat constructor;
 * tersedia karena LoansModule meng-import BooksModule & MembersModule.
 */
@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);

  private nextId = 1;
  private loans: Loan[] = [];

  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  /** Ambil seluruh riwayat peminjaman. */
  findAll(): Loan[] {
    return this.loans;
  }

  /** Ambil satu peminjaman; lempar 404 bila tidak ditemukan. */
  findOne(id: number): Loan {
    const loan = this.loans.find((l) => l.id === id);
    if (!loan) {
      throw new NotFoundException(`Loan dengan id ${id} tidak ditemukan`);
    }
    return loan;
  }

  /** Daftar peminjaman aktif (belum dikembalikan) milik satu member. */
  findActiveByMember(memberId: number): Loan[] {
    this.membersService.findOne(memberId); // 404 bila member tidak ada
    return this.loans.filter(
      (l) => l.memberId === memberId && l.returnDate === null,
    );
  }

  /**
   * Buat peminjaman baru. Urutan validasi:
   * 1) input berupa bilangan bulat positif   -> 400
   * 2) member harus ada                      -> 404 (dari MembersService)
   * 3) buku harus ada                        -> 404 (dari BooksService)
   * 4) member belum meminjam >= 3 buku aktif -> 400
   * 5) stok buku > 0                         -> 400 (dari BooksService)
   * Stok baru dikurangi setelah semua validasi lolos.
   */
  create(memberId: number, bookId: number): Loan {
    if (!Number.isInteger(memberId) || memberId <= 0) {
      throw new BadRequestException('memberId harus bilangan bulat > 0');
    }
    if (!Number.isInteger(bookId) || bookId <= 0) {
      throw new BadRequestException('bookId harus bilangan bulat > 0');
    }

    const member = this.membersService.findOne(memberId);
    const book = this.booksService.findOne(bookId);

    const activeCount = this.findActiveByMember(memberId).length;
    if (activeCount >= MAX_ACTIVE_LOANS) {
      throw new BadRequestException(
        `Member ${member.name} sudah meminjam ${activeCount} buku (maksimal ${MAX_ACTIVE_LOANS})`,
      );
    }

    this.booksService.decreaseStock(bookId); // 400 bila stok habis

    const loan: Loan = {
      id: this.nextId++,
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };
    this.loans.push(loan);
    this.logger.log(
      `Loan #${loan.id}: ${member.name} meminjam "${book.title}"`,
    );
    return loan;
  }

  /** Kembalikan buku: isi returnDate dan tambah stok buku kembali. */
  returnBook(id: number): Loan {
    const loan = this.findOne(id);
    if (loan.returnDate !== null) {
      throw new BadRequestException(
        `Loan ${id} sudah dikembalikan pada ${loan.returnDate}`,
      );
    }
    loan.returnDate = new Date().toISOString();
    this.booksService.increaseStock(loan.bookId);
    this.logger.log(`Loan #${loan.id} dikembalikan`);
    return loan;
  }
}
