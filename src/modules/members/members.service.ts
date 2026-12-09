import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

/** Jenis keanggotaan yang diizinkan. */
export type MemberType = 'student' | 'lecturer' | 'public';
export const MEMBER_TYPES: readonly MemberType[] = [
  'student',
  'lecturer',
  'public',
];

/** Kontrak data Anggota perpustakaan. */
export interface Member {
  id: number;
  name: string;
  email: string;
  memberType: MemberType;
}

/**
 * MembersService: business logic domain Anggota (in-memory).
 * Di-export oleh MembersModule agar dapat dipakai LoansService lewat DI.
 */
@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  private nextId = 3;
  private members: Member[] = [
    { id: 1, name: 'Citra Lestari', email: 'citra@example.com', memberType: 'student' },
    { id: 2, name: 'Dewi Anggraini', email: 'dewi@example.com', memberType: 'lecturer' },
  ];

  /** Ambil seluruh anggota. */
  findAll(): Member[] {
    return this.members;
  }

  /** Ambil satu anggota; lempar 404 bila tidak ditemukan. */
  findOne(id: number): Member {
    const member = this.members.find((m) => m.id === id);
    if (!member) {
      throw new NotFoundException(`Member dengan id ${id} tidak ditemukan`);
    }
    return member;
  }

  /** Tambah anggota baru setelah validasi input sederhana. */
  create(data: Omit<Member, 'id'>): Member {
    const { name, email, memberType } = data ?? ({} as Omit<Member, 'id'>);

    if (typeof name !== 'string' || name.trim() === '') {
      throw new BadRequestException('Field name wajib diisi (string)');
    }
    if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
      throw new BadRequestException('Format email tidak valid');
    }
    if (!MEMBER_TYPES.includes(memberType)) {
      throw new BadRequestException(
        `memberType harus salah satu dari: ${MEMBER_TYPES.join(', ')}`,
      );
    }
    if (this.members.some((m) => m.email === email)) {
      throw new BadRequestException(`Email ${email} sudah terdaftar`);
    }

    const member: Member = {
      id: this.nextId++,
      name: name.trim(),
      email,
      memberType,
    };
    this.members.push(member);
    this.logger.log(`Member ditambahkan: #${member.id} ${member.name}`);
    return member;
  }
}
