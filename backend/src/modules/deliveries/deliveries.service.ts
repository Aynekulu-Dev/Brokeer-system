import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DB, DbType } from '../../database/database.module';
import { deliveries, orders } from '../../database/schema';
import { ORDER_STATUS } from '../../libs/constants';
import { DispatchOrderDto } from './dto/delivery.dto';

@Injectable()
export class DeliveriesService {
  constructor(@Inject(DB) private db: DbType) {}

  // ---------- Admin: dispatch / logistics (FR-05) ----------
  async dispatch(orderId: string, dto: DispatchOrderDto) {
    return this.db.transaction(async (tx) => {
      const order = await tx.query.orders.findFirst({ where: eq(orders.id, orderId) });
      if (!order) throw new NotFoundException('Order not found.');
      if (order.status !== ORDER_STATUS.APPROVED) {
        throw new BadRequestException('Only approved orders can be dispatched.');
      }

      const [delivery] = await tx
        .insert(deliveries)
        .values({
          orderId,
          vehiclePlateNumber: dto.vehiclePlateNumber,
          driverName: dto.driverName,
          driverPhone: dto.driverPhone,
        })
        .returning();

      await tx.update(orders).set({ status: ORDER_STATUS.DISPATCHED }).where(eq(orders.id, orderId));

      return delivery;
    });
  }
}
