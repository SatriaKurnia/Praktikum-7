import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { BooksService, type Book } from './books.service';

/** BooksController: routing HTTP untuk resource /books. */
@Controller('books')
export class BooksController {
  // Dependency Injection: NestJS menyuntik instance BooksService
  constructor(private readonly booksService: BooksService) {}

  /** GET /books : daftar semua buku. */
  @Get()
  findAll(): Book[] {
    return this.booksService.findAll();
  }

  /** GET /books/:id : detail buku (400 bila id bukan angka, 404 bila tidak ada). */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Book {
    return this.booksService.findOne(id);
  }

  /** POST /books : tambah buku baru. */
  @Post()
  create(@Body() createBookDto: Omit<Book, 'id'>): Book {
    return this.booksService.create(createBookDto);
  }
}
