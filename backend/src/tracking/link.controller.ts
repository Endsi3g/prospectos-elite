import { Controller, Get, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { ActivityLogService } from '../ecosystem/ecosystem.services';
import { NotificationService } from '../notification/notification.service';
import { VoiceService } from '../notification/voice.service';
import { AiService } from '../ai/ai.service';

@Controller('l')
export class LinkController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activityLog: ActivityLogService,
    private readonly notification: NotificationService,
    private readonly voiceService: VoiceService,
    private readonly ai: AiService,
  ) {}

  @Get(':id')
  async trackAndRedirect(@Param('id') id: string, @Res() res: Response) {
    try {
      const prospect = await this.prisma.prospect.findUnique({
        where: { id },
      });

      if (prospect) {
        // Log click
        await this.prisma.prospect.update({
          where: { id },
          data: {
            clickCount: { increment: 1 },
            lastClickedAt: new Date(),
            urgencyScore: { increment: 10 }, // Click increases interest
          },
        });

        this.activityLog.log('LINK_CLICKED', `🔥 ${prospect.companyName} a cliqué sur le lien !`, 'SUCCESS');
        await this.notification.sendTelegram(`🔥 *HOT SIGNAL !*\n\n*${prospect.companyName}* vient de cliquer sur son lien d'audit.\n\n*Décideur:* ${prospect.decisionMakerName || 'Inconnu'}\n*Email:* ${prospect.emails?.[0] || 'N/A'}`);
        
        // Generate AI Voice Memo for the first click if fit is high
        if (prospect.clickCount === 0 && (prospect.fitScore || 0) >= 80) {
          this.activityLog.log('VOICE_GEN', `Préparation du mémo vocal pour ${prospect.companyName}`, 'INFO');
          const voiceScript = `Bonjour ${prospect.decisionMakerName || 'cher partenaire'}, j'ai remarqué que vous venez de jeter un œil à l'audit pour ${prospect.companyName}. C'est super! Je voulais vous dire que le point sur le SEO local est vraiment ce qui pourrait changer la donne pour vous cette année. On s'appelle?`;
          await this.voiceService.generateVoiceScript(prospect, voiceScript);
        }

        // Redirect to audit page (or company website as fallback for now)
        const targetUrl = prospect.websiteUrl || 'https://google.com';
        return res.redirect(targetUrl);
      }

      return res.redirect('https://google.com');
    } catch (error) {
      console.error('Tracking redirect error:', error.message);
      return res.redirect('https://google.com');
    }
  }
}
