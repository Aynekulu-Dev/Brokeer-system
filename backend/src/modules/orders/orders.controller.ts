import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsNumberString, IsOptional, IsString } from 'class-validator';
import { JwtAuthGuard, RolesGuard } from '../../common/guards';
import { Roles, CurrentUser } from '../../common/decorators';
import { ROLES } from '../../libs/constants';
import { AuthUser } from '../../libs/types/auth.types';
import { OrdersService } from './orders.service';
import { DeliveriesService } from '../deliveries/deliveries.service';
import { LedgersService } from '../ledgers/ledgers.service';
import { CreateOrderDto, RejectOrderDto } from './dto/order.dto';
import { DispatchOrderDto } from '../deliveries/dto/delivery.dto';

class RecordPaymentDto {
  @IsNumberString() amount: string;
  @IsOptional() @IsString() note?: string;
}

// Note: dispatch (FR-05) and ledger (FR-06) routes stay nested under /orders
// to match the existing frontend contract (src/lib/api.ts). Internally they
// delegate to DeliveriesService / LedgersService — the controller is just
// the routing surface, the domain logic lives in its own module.
@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(
    private ordersService: OrdersService,
    private deliveriesService: DeliveriesService,
    private ledgersService: LedgersService,
  ) {}

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(user.userId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.ordersService.findAll(user.userId, user.role);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.ordersService.findOne(id, user.userId, user.role);
  }

  @UseGuards(RolesGuard)
  @Roles(ROLES.ADMIN)
  @Patch(':id/approve')
  approve(@Param('id') id: string) {
    return this.ordersService.approve(id);
  }

  @UseGuards(RolesGuard)
  @Roles(ROLES.ADMIN)
  @Patch(':id/reject')
  reject(@Param('id') id: string, @Body() dto: RejectOrderDto) {
    return this.ordersService.reject(id, dto);
  }

  @UseGuards(RolesGuard)
  @Roles(ROLES.ADMIN)
  @Patch(':id/dispatch')
  dispatch(@Param('id') id: string, @Body() dto: DispatchOrderDto) {
    return this.deliveriesService.dispatch(id, dto);
  }

  // ---------- Ledger ----------
  @Get('ledger/mine')
  myLedger(@CurrentUser() user: AuthUser) {
    return this.ledgersService.findByCustomer(user.userId);
  }

  @UseGuards(RolesGuard)
  @Roles(ROLES.ADMIN)
  @Get('ledger/:customerId')
  ledgerFor(@Param('customerId') customerId: string) {
    return this.ledgersService.findByCustomer(customerId);
  }

  @UseGuards(RolesGuard)
  @Roles(ROLES.ADMIN)
  @Post('ledger/:customerId/payment')
  recordPayment(@Param('customerId') customerId: string, @Body() dto: RecordPaymentDto) {
    return this.ledgersService.recordPayment(customerId, dto.amount, dto.note);
  }
}
