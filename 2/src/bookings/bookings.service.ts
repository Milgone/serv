import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { WorkshopsService } from '../workshops/workshops.service';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,
    private readonly workshopsService: WorkshopsService,
  ) {}

  async findMine(user: User) {
    const bookings = await this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.workshop', 'workshop')
      .leftJoinAndSelect('workshop.bookings', 'workshopBooking')
      .where('booking.userId = :userId', { userId: user.id })
      .orderBy('booking.createdAt', 'DESC')
      .getMany();

    return bookings.map((booking) => this.toResponse(booking));
  }

  async findMineById(id: number, user: User) {
    const booking = await this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.workshop', 'workshop')
      .leftJoinAndSelect('workshop.bookings', 'workshopBooking')
      .where('booking.id = :id', { id })
      .andWhere('booking.userId = :userId', { userId: user.id })
      .getOne();

    if (!booking) {
      throw new NotFoundException('Бронирование не найдено.');
    }

    return this.toResponse(booking);
  }

  async create(dto: CreateBookingDto, user: User) {
    const workshop = await this.workshopsService.getEntityForBooking(dto.workshop);

    const exists = await this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.userId = :userId', { userId: user.id })
      .andWhere('booking.workshopId = :workshopId', { workshopId: workshop.id })
      .getExists();

    if (exists) {
      throw new BadRequestException('Вы уже забронировали этот мастер-класс.');
    }

    this.workshopsService.ensureHasSeats(workshop, dto.seats);

    const booking = await this.bookingsRepository.save(
      this.bookingsRepository.create({
        user,
        workshop,
        seats: dto.seats,
      }),
    );

    return this.findMineById(booking.id, user);
  }

  async remove(id: number, user: User) {
    const booking = await this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.id = :id', { id })
      .andWhere('booking.userId = :userId', { userId: user.id })
      .getOne();

    if (!booking) {
      throw new NotFoundException('Бронирование не найдено.');
    }

    await this.bookingsRepository.remove(booking);
  }

  private toResponse(booking: Booking) {
    return {
      id: booking.id,
      workshop: booking.workshop.id,
      workshop_detail: this.workshopsService.toResponse(booking.workshop),
      seats: booking.seats,
      created_at: booking.createdAt,
    };
  }
}
