import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../../users/users.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.getToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Нужна авторизация.');
    }

    const user = await this.usersService.findByToken(token);
    if (!user) {
      throw new UnauthorizedException('Токен не найден или устарел.');
    }

    request.user = user;
    return true;
  }

  private getToken(header?: string): string | null {
    if (!header) {
      return null;
    }

    const [type, value] = header.split(' ');
    if (!value) {
      return null;
    }

    return ['token', 'bearer'].includes(type.toLowerCase()) ? value : null;
  }
}
