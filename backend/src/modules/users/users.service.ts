import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DB, DbType } from '../../database/database.module';
import { users } from '../../database/schema';
import { ROLES } from '../../libs/constants';

@Injectable()
export class UsersService {
  constructor(@Inject(DB) private db: DbType) {}

  findAllCustomers() {
    return this.db.query.users.findMany({
      where: eq(users.role, ROLES.CUSTOMER),
      columns: {
        id: true,
        storeName: true,
        ownerName: true,
        phoneNumber: true,
        city: true,
        createdAt: true,
      },
      orderBy: (u, { asc }) => asc(u.storeName),
    });
  }

  me(userId: string) {
    return this.db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: {
        id: true,
        storeName: true,
        ownerName: true,
        phoneNumber: true,
        city: true,
        role: true,
        createdAt: true,
      },
    });
  }
}
