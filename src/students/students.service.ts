import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { Student } from './entities/student.entity.js';

@Injectable()
export class StudentsService {
  private students: Student[] = [
    { id: 1, name: 'Andi Pratama', email: 'andi@example.com', major: 'Informatika' },
    { id: 2, name: 'Budi Santoso', email: 'budi@example.com', major: 'Sistem Informasi' },
    { id: 3, name: 'Citra Lestari', email: 'citra@example.com', major: 'Teknik Komputer' },
  ];
  private nextId = 4;

  create(createStudentDto: CreateStudentDto): Student {
    const student: Student = { id: this.nextId++, ...createStudentDto };
    this.students.push(student);
    return student;
  }

  findAll(): Student[] {
    return this.students;
  }

  findOne(id: number): Student {
    const student = this.students.find((item) => item.id === id);
    if (!student) throw new NotFoundException(`Mahasiswa dengan id ${id} tidak ditemukan`);
    return student;
  }

  update(id: number, updateStudentDto: UpdateStudentDto): Student {
    const student = this.findOne(id);
    Object.assign(student, updateStudentDto);
    return student;
  }

  remove(id: number): Student {
    const student = this.findOne(id);
    this.students = this.students.filter((item) => item.id !== id);
    return student;
  }
}
