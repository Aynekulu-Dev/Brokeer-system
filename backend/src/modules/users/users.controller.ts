import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, RolesGuard } from '../../common/guards';
import { Roles, CurrentUser } from '../../common/decorators';
import { ROLES } from '../../libs/constants';
import { AuthUser } from '../../libs/types/auth.types';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.usersService.me(user.userId);
  }

  @UseGuards(RolesGuard)
  @Roles(ROLES.ADMIN)
  @Get('customers')
  findAllCustomers() {
    return this.usersService.findAllCustomers();
  }
}
