import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { CreateWorkshopDto } from './dto/create-workshop.dto';
import { UpdateWorkshopDto } from './dto/update-workshop.dto';
import { Workshop } from './workshop.entity';

@Injectable()
export class WorkshopsService {
  constructor(
    @InjectRepository(Workshop)
    private readonly workshopsRepository: Repository<Workshop>,
  ) {}

  async findAll() {
    const workshops = await this.workshopsRepository
      .createQueryBuilder('workshop')
      .leftJoinAndSelect('workshop.bookings', 'booking')
      .orderBy('workshop.startsAt', 'ASC')
      .getMany();

    return workshops.map((workshop) => this.toResponse(workshop));
  }

  async findOne(id: number) {
    const workshop = await this.workshopsRepository
      .createQueryBuilder('workshop')
      .leftJoinAndSelect('workshop.bookings', 'booking')
      .where('workshop.id = :id', { id })
      .getOne();

    if (!workshop) {
      throw new NotFoundException('Мастер-класс не найден.');
    }

    return this.toResponse(workshop);
  }

  async create(dto: CreateWorkshopDto, admin: User) {
    const workshop = this.workshopsRepository.create({
      title: dto.title,
      description: dto.description,
      startsAt: new Date(dto.starts_at),
      durationMinutes: dto.duration_minutes || 120,
      capacity: dto.capacity,
      price: dto.price || 0,
      createdBy: admin,
    });

    const saved = await this.workshopsRepository.save(workshop);
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateWorkshopDto) {
    const workshop = await this.workshopsRepository.findOne({ where: { id } });
    if (!workshop) {
      throw new NotFoundException('Мастер-класс не найден.');
    }

    if (dto.title !== undefined) {
      workshop.title = dto.title;
    }
    if (dto.description !== undefined) {
      workshop.description = dto.description;
    }
    if (dto.starts_at !== undefined) {
      workshop.startsAt = new Date(dto.starts_at);
    }
    if (dto.duration_minutes !== undefined) {
      workshop.durationMinutes = dto.duration_minutes;
    }
    if (dto.capacity !== undefined) {
      workshop.capacity = dto.capacity;
    }
    if (dto.price !== undefined) {
      workshop.price = dto.price;
    }

    await this.workshopsRepository.save(workshop);
    return this.findOne(id);
  }

  async remove(id: number) {
    const workshop = await this.workshopsRepository.findOne({ where: { id } });
    if (!workshop) {
      throw new NotFoundException('Мастер-класс не найден.');
    }

    await this.workshopsRepository.remove(workshop);
  }

  async getEntityForBooking(id: number) {
    const workshop = await this.workshopsRepository
      .createQueryBuilder('workshop')
      .leftJoinAndSelect('workshop.bookings', 'booking')
      .where('workshop.id = :id', { id })
      .getOne();

    if (!workshop) {
      throw new NotFoundException('Мастер-класс не найден.');
    }

    return workshop;
  }

  toResponse(workshop: Workshop) {
    const bookedSeats = this.countBookedSeats(workshop);

    return {
      id: workshop.id,
      title: workshop.title,
      description: workshop.description,
      starts_at: workshop.startsAt,
      duration_minutes: workshop.durationMinutes,
      capacity: workshop.capacity,
      price: Number(workshop.price),
      booked_seats: bookedSeats,
      available_seats: Math.max(workshop.capacity - bookedSeats, 0),
      created_at: workshop.createdAt,
      updated_at: workshop.updatedAt,
    };
  }

  ensureHasSeats(workshop: Workshop, seats: number) {
    if (workshop.startsAt.getTime() <= Date.now()) {
      throw new BadRequestException('Нельзя записаться на прошедший мастер-класс.');
    }

    const bookedSeats = this.countBookedSeats(workshop);
    if (bookedSeats + seats > workshop.capacity) {
      throw new BadRequestException('Недостаточно свободных мест.');
    }
  }

  private countBookedSeats(workshop: Workshop): number {
    return (workshop.bookings || []).reduce((sum, booking) => sum + booking.seats, 0);
  }
}
