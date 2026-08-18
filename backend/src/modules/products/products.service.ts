import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DB, DbType } from '../../database/database.module';
import { products } from '../../database/schema';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(@Inject(DB) private db: DbType) {}

  findAll() {
    // Live dynamic pricing + stock — used by both customer catalog and admin table
    return this.db.query.products.findMany({ orderBy: (p, { asc }) => asc(p.category) });
  }

  async findOne(id: string) {
    const product = await this.db.query.products.findFirst({ where: eq(products.id, id) });
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  async create(dto: CreateProductDto) {
    const [product] = await this.db.insert(products).values(dto).returning();
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findOne(id);
    const [product] = await this.db
      .update(products)
      .set({ ...dto, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.db.delete(products).where(eq(products.id, id));
    return { success: true };
  }
}
