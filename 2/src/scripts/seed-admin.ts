import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { randomBytes, scrypt as scryptCallback } from 'crypto';
import { promisify } from 'util';
import { Booking } from '../bookings/booking.entity';
import { User } from '../users/user.entity';
import { UserRole } from '../users/user-role.enum';
import { Workshop } from '../workshops/workshop.entity';

const scrypt = promisify(scryptCallback);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;

  return `${salt}:${derivedKey.toString('hex')}`;
}

async function seed() {
  const dataSource = new DataSource({
    type: 'sqljs',
    location: process.env.DB_PATH || 'db.sqlite',
    autoSave: true,
    entities: [User, Workshop, Booking],
    synchronize: true,
  });

  await dataSource.initialize();

  const users = dataSource.getRepository(User);
  const exists = await users.findOne({ where: { username: 'admin' } });

  if (!exists) {
    await users.save(
      users.create({
        username: 'admin',
        email: 'admin@example.com',
        passwordHash: await hashPassword('StrongPass123'),
        role: UserRole.Admin,
      }),
    );
    console.log('Администратор admin / StrongPass123 создан.');
  } else {
    console.log('Администратор admin уже есть.');
  }

  await dataSource.destroy();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
