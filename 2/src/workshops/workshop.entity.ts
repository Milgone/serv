import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { User } from '../users/user.entity';

@Entity('workshops')
export class Workshop {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ type: 'datetime' })
  startsAt: Date;

  @Column({ default: 120 })
  durationMinutes: number;

  @Column()
  capacity: number;

  @Column({ type: 'real', default: 0 })
  price: number;

  @ManyToOne(() => User, (user) => user.createdWorkshops, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  createdBy: User | null;

  @OneToMany(() => Booking, (booking) => booking.workshop)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
