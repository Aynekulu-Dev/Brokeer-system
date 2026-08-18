import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import TelegramBot from 'node-telegram-bot-api';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private bot: TelegramBot | null = null;
  private adminChatId: string | undefined;

  constructor(private config: ConfigService) {
    const token = this.config.get<string>('telegram.botToken');
    this.adminChatId = this.config.get<string>('telegram.adminChatId');
    if (token) {
      // polling: false because this instance only needs to send outbound alerts
      this.bot = new TelegramBot(token, { polling: false });
    } else {
      this.logger.warn('TELEGRAM_BOT_TOKEN not set — Telegram alerts are disabled.');
    }
  }

  private async send(message: string) {
    if (!this.bot || !this.adminChatId) return;
    try {
      await this.bot.sendMessage(this.adminChatId, message, { parse_mode: 'Markdown' });
    } catch (err) {
      this.logger.error('Failed to send Telegram alert', err as Error);
    }
  }

  notifyNewOrder(params: {
    orderId: string;
    storeName: string;
    totalAmount: string;
    itemCount: number;
  }) {
    return this.send(
      `🆕 *New Order Received*\n` +
        `Store: ${params.storeName}\n` +
        `Order: \`${params.orderId}\`\n` +
        `Items: ${params.itemCount}\n` +
        `Total: ETB ${params.totalAmount}\n` +
        `Payment receipt uploaded — review it in the admin dashboard.`,
    );
  }

  notifyPaymentReceiptOnly(params: { orderId: string; storeName: string }) {
    return this.send(
      `📎 *Payment Receipt Uploaded*\n` +
        `Store: ${params.storeName}\n` +
        `Order: \`${params.orderId}\``,
    );
  }
}
