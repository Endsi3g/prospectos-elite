import { Injectable } from '@nestjs/common';
import { NotificationService } from '../notification/notification.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notification: NotificationService
  ) {}

  async sendDailySummary() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const prospectsToday = await this.prisma.prospect.findMany({
      where: {
        updatedAt: { gte: today }
      }
    });

    const total = prospectsToday.length;
    const read = prospectsToday.filter(p => p.emailReadAt).length;
    const replied = prospectsToday.filter(p => p.repliedAt).length;

    const readRate = total > 0 ? (read / total * 100).toFixed(1) : 0;
    const responseRate = total > 0 ? (replied / total * 100).toFixed(1) : 0;

    const summaryMessage = `📊 *PROSPECT OS - FIN DE JOURNÉE*\n\n` +
                           `✅ Prospection terminée pour aujourd'hui.\n` +
                           `🎯 Total prospects: ${total}\n` +
                           `👀 Taux de lecture: ${readRate}%\n` +
                           `💬 Taux de réponse: ${responseRate}%\n\n` +
                           `💎 Opportunités d'élite générées: ${prospectsToday.filter(p => (p.fitScore ?? 0) >= 80).length}`;

    // Send via SMS
    const myPhone = process.env.MY_PHONE_NUMBER || '+1234567890';
    await this.notification.sendSms(myPhone, summaryMessage);
    
    // Also send via Telegram
    await this.notification.sendTelegram(summaryMessage);
  }
}
