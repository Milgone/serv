import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { Booking } from './bookings/booking.entity';
import { BookingsModule } from './bookings/bookings.module';
import { User } from './users/user.entity';
import { UsersModule } from './users/users.module';
import { Workshop } from './workshops/workshop.entity';
import { WorkshopsModule } from './workshops/workshops.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqljs',
      location: process.env.DB_PATH || 'db.sqlite',
      autoSave: true,
      entities: [User, Workshop, Booking],
      synchronize: true,
    }),
    UsersModule,
    AuthModule,
    WorkshopsModule,
    BookingsModule,
  ],
})
export class AppModule {}
