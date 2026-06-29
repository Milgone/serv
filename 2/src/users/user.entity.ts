import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { Workshop } from '../workshops/workshop.entity';
import { UserRole } from './user-role.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column({ type: 'text', nullable: true })
  email: string | null;

  @Column({ select: false })
  passwordHash: string;

  @Column({ type: 'text', default: UserRole.User })
  role: UserRole;

  @Column({ type: 'text', nullable: true, select: false })
  authToken: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Workshop, (workshop) => workshop.createdBy)
  createdWorkshops: Workshop[];

  @OneToMany(() => Booking, (booking) => booking.user)
  bookings: Booking[];
}
