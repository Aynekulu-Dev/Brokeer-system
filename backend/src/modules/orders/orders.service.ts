import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';
import { DB, DbType } from '../../database/database.module';
import { orderItems, orders, products, users } from '../../database/schema';
import { CreateOrderDto, RejectOrderDto } from './dto/order.dto';
import { TelegramService } from '../telegram/telegram.service';
import { LedgersService } from '../ledgers/ledgers.service';
import { ORDER_STATUS, Role } from '../../libs/constants';

@Injectable()
export class OrdersService {
  constructor(
    @Inject(DB) private db: DbType,
    private telegram: TelegramService,
    private ledgers: LedgersService,
  ) {}

  // ---------- Customer: place order (FR-03) ----------
  async create(customerId: string, dto: CreateOrderDto) {
    return this.db.transaction(async (tx) => {
      let total = 0;
      const itemsToInsert: {
        productId: string;
        quantity: number;
        unitPrice: string;
      }[] = [];

      for (const item of dto.items) {
        const product = await tx.query.products.findFirst({
          where: eq(products.id, item.productId),
        });
        if (!product) throw new NotFoundException(`Product ${item.productId} not found.`);
        if (item.quantity > product.stockQuantity) {
          throw new BadRequestException(
            `Only ${product.stockQuantity} ${product.unit}(s) of "${product.name}" are in stock.`,
          );
        }
        total += Number(product.price) * item.quantity;
        itemsToInsert.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice: product.price,
        });
      }

      const [order] = await tx
        .insert(orders)
        .values({
          customerId,
          totalAmount: total.toFixed(2),
          status: ORDER_STATUS.PENDING,
          paymentReceiptUrl: dto.paymentReceiptUrl,
        })
        .returning();

      await tx.insert(orderItems).values(
        itemsToInsert.map((i) => ({ ...i, orderId: order.id })),
      );

      const customer = await tx.query.users.findFirst({ where: eq(users.id, customerId) });

      // FR-07: instant Telegram alert to admin
      await this.telegram.notifyNewOrder({
        orderId: order.id,
        storeName: customer?.storeName ?? 'Unknown store',
        totalAmount: order.totalAmount,
        itemCount: itemsToInsert.length,
      });

      return this.findOne(order.id, customerId, 'CUSTOMER');
    });
  }

  // ---------- Shared: list orders ----------
  async findAll(userId: string, role: Role) {
    return this.db.query.orders.findMany({
      where: role === 'ADMIN' ? undefined : eq(orders.customerId, userId),
      orderBy: desc(orders.createdAt),
      with: {
        customer: { columns: { storeName: true, ownerName: true, phoneNumber: true, city: true } },
        items: { with: { product: true } },
        delivery: true,
      },
    });
  }

  async findOne(orderId: string, userId: string, role: Role) {
    const order = await this.db.query.orders.findFirst({
      where: eq(orders.id, orderId),
      with: {
        customer: { columns: { storeName: true, ownerName: true, phoneNumber: true, city: true } },
        items: { with: { product: true } },
        delivery: true,
      },
    });
    if (!order) throw new NotFoundException('Order not found.');
    if (role === 'CUSTOMER' && order.customerId !== userId) {
      throw new ForbiddenException('You can only view your own orders.');
    }
    return order;
  }

  // ---------- Admin: approve order (FR-04, FR-06) ----------
  async approve(orderId: string) {
    return this.db.transaction(async (tx) => {
      const order = await tx.query.orders.findFirst({
        where: eq(orders.id, orderId),
        with: { items: true },
      });
      if (!order) throw new NotFoundException('Order not found.');
      if (order.status !== ORDER_STATUS.PENDING) {
        throw new BadRequestException(`Order is already ${order.status.toLowerCase()}.`);
      }

      // Re-validate & deduct stock atomically to prevent overselling
      for (const item of order.items) {
        const product = await tx.query.products.findFirst({
          where: eq(products.id, item.productId),
        });
        if (!product || product.stockQuantity < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for "${product?.name ?? item.productId}" — cannot approve.`,
          );
        }
        await tx
          .update(products)
          .set({ stockQuantity: product.stockQuantity - item.quantity, updatedAt: new Date() })
          .where(eq(products.id, item.productId));
      }

      const [updated] = await tx
        .update(orders)
        .set({ status: ORDER_STATUS.APPROVED })
        .where(eq(orders.id, orderId))
        .returning();

      // FR-06: digital ledger debit, kept inside this same transaction
      // (via LedgersService.recordDebit(tx, ...)) so approval + ledger entry
      // either both commit or both roll back together.
      await this.ledgers.recordDebit(tx as unknown as DbType, order.customerId, order.id, order.totalAmount);

      return updated;
    });
  }

  // ---------- Admin: reject order ----------
  async reject(orderId: string, dto: RejectOrderDto) {
    const order = await this.db.query.orders.findFirst({ where: eq(orders.id, orderId) });
    if (!order) throw new NotFoundException('Order not found.');
    if (order.status !== ORDER_STATUS.PENDING) {
      throw new BadRequestException(`Order is already ${order.status.toLowerCase()}.`);
    }
    const [updated] = await this.db
      .update(orders)
      .set({ status: ORDER_STATUS.REJECTED, rejectionReason: dto.reason ?? null })
      .where(eq(orders.id, orderId))
      .returning();
    return updated;
  }
}
