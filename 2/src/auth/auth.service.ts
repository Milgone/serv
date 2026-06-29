import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/user-role.enum';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { PasswordService } from './password.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordService: PasswordService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.usersService.findByUsername(dto.username);
    if (exists) {
      throw new ConflictException('Пользователь с таким логином уже существует.');
    }

    const user = await this.usersService.create({
      username: dto.username,
      email: dto.email || null,
      passwordHash: await this.passwordService.hash(dto.password),
      role: UserRole.User,
    });
    const token = await this.issueToken(user);

    return { token, user: this.usersService.toSafeUser(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsernameWithSecrets(dto.username);
    if (!user) {
      throw new UnauthorizedException('Неверный логин или пароль.');
    }

    const isValid = await this.passwordService.verify(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Неверный логин или пароль.');
    }

    const token = await this.issueToken(user);
    return { token, user: this.usersService.toSafeUser(user) };
  }

  async createAdmin(username: string, password: string, email?: string) {
    const exists = await this.usersService.findByUsername(username);
    if (exists) {
      throw new BadRequestException('Администратор уже существует.');
    }

    return this.usersService.create({
      username,
      email: email || null,
      passwordHash: await this.passwordService.hash(password),
      role: UserRole.Admin,
    });
  }

  private async issueToken(user: User) {
    const token = randomBytes(32).toString('hex');
    await this.usersService.saveAuthToken(user, token);
    return token;
  }
}
