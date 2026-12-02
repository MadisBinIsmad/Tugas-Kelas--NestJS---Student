import { Test, TestingModule } from '@nestjs/testing';
import { StudentsService } from './students.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('StudentsService', () => {
  let service: StudentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StudentsService, { provide: PrismaService, useValue: {} }],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
