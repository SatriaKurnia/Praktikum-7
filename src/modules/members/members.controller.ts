import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { MembersService, type Member } from './members.service';

/** MembersController: routing HTTP untuk resource /members. */
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  /** GET /members : daftar semua anggota. */
  @Get()
  findAll(): Member[] {
    return this.membersService.findAll();
  }

  /** GET /members/:id : detail anggota (400 bila id bukan angka, 404 bila tidak ada). */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Member {
    return this.membersService.findOne(id);
  }

  /** POST /members : tambah anggota baru. */
  @Post()
  create(@Body() createMemberDto: Omit<Member, 'id'>): Member {
    return this.membersService.create(createMemberDto);
  }
}
