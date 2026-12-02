import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';

@Injectable()
export class StudentsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private get students() {
    return this.prisma.db.orm.public.Student;
  }

  private notFound(id: string): never {
    throw new NotFoundException(`Mahasiswa dengan id ${id} tidak ditemukan`);
  }

  async create(dto: CreateStudentDto) {
    return this.students.create(dto);
  }

  async findAll() {
    return this.students.all();
  }

  async findOne(id: string) {
    const student = await this.students.first({ id });
    if (!student) this.notFound(id);
    return student;
  }

  async update(id: string, dto: UpdateStudentDto) {
    const student = await this.students.where({ id }).update(dto);

    if (!student) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Gagal memperbarui data. Mahasiswa dengan id ${id} tidak ditemukan`,
      });
    }

    return {
      statusCode: 200,
      message: 'Data mahasiswa berhasil diperbarui',
      data: student,
    };
  }

  async remove(id: string) {
    const student = await this.students.where({ id }).delete();

    if (!student) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Gagal menghapus data. Mahasiswa dengan id ${id} tidak ditemukan`,
      });
    }

    return {
      statusCode: 200,
      message: 'Data mahasiswa berhasil dihapus',
      data: student,
    };
  }
}
