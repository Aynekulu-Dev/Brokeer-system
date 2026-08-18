import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';
import { DB, DbType } from '../../database/database.module';
import { users } from '../../database/schema';
import { ROLES } from '../../libs/constants';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private db: DbType,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.db.query.users.findFirst({
      where: eq(users.phoneNumber, dto.phoneNumber),
    });
    if (existing) {
      throw new ConflictException('An account with this phone number already exists.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const [user] = await this.db
      .insert(users)
      .values({
        storeName: dto.storeName,
        ownerName: dto.ownerName,
        phoneNumber: dto.phoneNumber,
        city: dto.city,
        passwordHash,
        role: ROLES.CUSTOMER,
      })
      .returning();

    return this.buildSession(user);
  }

  async login(dto: LoginDto) {
    const user = await this.db.query.users.findFirst({
      where: eq(users.phoneNumber, dto.phoneNumber),
    });
    if (!user) throw new UnauthorizedException('Invalid phone number or password.');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid phone number or password.');

    return this.buildSession(user);
  }

  private buildSession(user: typeof users.$inferSelect) {
    const token = this.jwt.sign({
      sub: user.id,
      role: user.role,
      storeName: user.storeName,
    });
    return {
      accessToken: token,
      user: {
        id: user.id,
        storeName: user.storeName,
        ownerName: user.ownerName,
        phoneNumber: user.phoneNumber,
        city: user.city,
        role: user.role,
      },
    };
  }
}
