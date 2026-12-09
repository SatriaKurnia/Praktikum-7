import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

/**
 * Kontrak data Buku.
 * - id    : identitas unik (di-generate service)
 * - isbn  : harus unik antar buku
 * - stock : jumlah eksemplar yang tersedia untuk dipinjam
 */
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  stock: number;
}

/**
 * BooksService: business logic domain Buku (penyimpanan in-memory).
 * Di-export oleh BooksModule agar dapat dipakai LoansService lewat DI.
 */
@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  private nextId = 3;
  private books: Book[] = [
    {
      id: 1,
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      stock: 5,
    },
    {
      id: 2,
      title: 'Pemrograman NestJS',
      author: 'Andi Wijaya',
      isbn: '978-6020000001',
      stock: 1,
    },
  ];

  /** Ambil seluruh buku. */
  findAll(): Book[] {
    return this.books;
  }

  /** Ambil satu buku; lempar 404 bila tidak ditemukan. */
  findOne(id: number): Book {
    const book = this.books.find((b) => b.id === id);
    if (!book) {
      throw new NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
    }
    return book;
  }

  /** Tambah buku baru setelah validasi input sederhana. */
  create(data: Omit<Book, 'id'>): Book {
    const { title, author, isbn, stock } = data ?? ({} as Omit<Book, 'id'>);

    for (const [field, value] of Object.entries({ title, author, isbn })) {
      if (typeof value !== 'string' || value.trim() === '') {
        throw new BadRequestException(`Field ${field} wajib diisi (string)`);
      }
    }
    if (!Number.isInteger(stock) || stock < 0) {
      throw new BadRequestException('Stock harus bilangan bulat >= 0');
    }
    if (this.books.some((b) => b.isbn === isbn.trim())) {
      throw new BadRequestException(`ISBN ${isbn} sudah terdaftar`);
    }

    const book: Book = {
      id: this.nextId++,
      title: title.trim(),
      author: author.trim(),
      isbn: isbn.trim(),
      stock,
    };
    this.books.push(book);
    this.logger.log(`Buku ditambahkan: #${book.id} "${book.title}"`);
    return book;
  }

  /**
   * Kurangi stok saat buku dipinjam (dipanggil LoansService).
   * Menolak bila stok sudah habis (stok harus > 0).
   */
  decreaseStock(id: number): Book {
    const book = this.findOne(id);
    if (book.stock <= 0) {
      throw new BadRequestException(
        `Stok buku "${book.title}" habis, tidak dapat dipinjam`,
      );
    }
    book.stock -= 1;
    this.logger.log(`Stok "${book.title}" berkurang menjadi ${book.stock}`);
    return book;
  }

  /** Tambah stok kembali saat buku dikembalikan (dipanggil LoansService). */
  increaseStock(id: number): Book {
    const book = this.findOne(id);
    book.stock += 1;
    this.logger.log(`Stok "${book.title}" bertambah menjadi ${book.stock}`);
    return book;
  }
}
