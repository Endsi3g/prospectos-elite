import { Injectable } from '@nestjs/common';
import { Telegraf } from 'telegraf';
import twilio from 'twilio';

@Injectable()
export class NotificationService {
  private telegramBot: Telegraf;
  private twilioClient: twilio.Twilio;

  constructor() {
    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    if (tgToken) {
      this.telegramBot = new Telegraf(tgToken);
    }

    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = process.env.TWILIO_AUTH_TOKEN;
    if (twilioSid && twilioToken) {
      this.twilioClient = twilio(twilioSid, twilioToken);
    }
  }

  async sendTelegram(message: string) {
    if (!this.telegramBot) return;
    try {
      const chatId = process.env.TELEGRAM_CHAT_ID;
      if (chatId) {
        await this.telegramBot.telegram.sendMessage(chatId, `🚀 *ProspectOS Elite:* \n\n${message}`, { parse_mode: 'Markdown' });
      }
    } catch (error) {
      console.error('Telegram notification error:', error.message);
    }
  }

  async sendSms(to: string, message: string) {
    if (!this.twilioClient) return;
    try {
      await this.twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to,
      });
    } catch (error) {
      console.error('Twilio SMS error:', error.message);
    }
  }

  async notifyNewEliteProspect(prospect: any, score: number) {
    const msg = `💎 *Nouveau Prospect d'Élite Détecté !*\n\n` +
                `🏢 *Entreprise:* ${prospect.companyName}\n` +
                `📈 *Score Fit:* ${score}%\n` +
                `📍 *Localisation:* ${prospect.location || 'Québec'}\n` +
                `🔗 [Ouvrir le Dashboard](http://localhost:3000)`;
    await this.sendTelegram(msg);
  }
}
