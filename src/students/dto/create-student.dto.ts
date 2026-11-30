import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateStudentDto {
  @IsString({ message: 'Nama harus berupa string' })
  @MinLength(3)
  name: string;

  @IsEmail({}, { message: 'Email tidak valid' })
  email: string;

  @IsString({ message: 'Jurusan harus berupa string' })
  @MinLength(1)
  major: string;
}
//tambahkan pipe dan exception filter untuk validasi input pada controller, sehingga jika input tidak valid akan mengembalikan response error dengan status code 400 dan pesan error yang sesuai
