import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Workshop } from './workshop.entity';
import { WorkshopsService } from './workshops.service';

describe('WorkshopsService', () => {
  let service: WorkshopsService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        WorkshopsService,
        {
          provide: getRepositoryToken(Workshop),
          useValue: {},
        },
      ],
    }).compile();

    service = moduleRef.get(WorkshopsService);
  });

  it('rejects booking when capacity is not enough', () => {
    const workshop = {
      startsAt: new Date(Date.now() + 60_000),
      capacity: 1,
      bookings: [{ seats: 1 }],
    } as Workshop;

    expect(() => service.ensureHasSeats(workshop, 1)).toThrow(BadRequestException);
  });
});
