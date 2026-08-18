import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { DeliveriesModule } from '../deliveries/deliveries.module';
import { LedgersModule } from '../ledgers/ledgers.module';

@Module({
  imports: [DeliveriesModule, LedgersModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
