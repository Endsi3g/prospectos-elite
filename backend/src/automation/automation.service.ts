import { Injectable, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ProspectService } from '../prospect/prospect.service';
import { ImportService } from '../prospect/import.service';
import { GoogleService } from '../google/google.service';
import { AiService } from '../ai/ai.service';
import { SequenceService } from './sequence.service';
import { ActivityLogService } from '../ecosystem/ecosystem.services';
import { NotificationService } from '../notification/notification.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AutomationService implements OnModuleInit {
  private readonly watchFolder = path.join(process.cwd(), 'imports');

  constructor(
    private readonly importService: ImportService,
    private readonly prospectService: ProspectService,
    private readonly googleService: GoogleService,
    private readonly aiService: AiService,
    private readonly sequenceService: SequenceService,
    private readonly activityLog: ActivityLogService,
    private readonly notification: NotificationService,
    @InjectQueue('scraper') private readonly scraperQueue: Queue,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailySourcing() {
    console.log('AGI Autonomous: Starting daily sourcing hunt...');
    const targets = [
      'Dentistes à Montréal',
      'Plombiers à Québec',
      'Avocats à Sherbrooke',
      'Agences immobilières à Laval'
    ];
    
    const target = targets[Math.floor(Math.random() * targets.length)];
    await this.prospectService.sourceFromGoogle(target);
  }

  async onModuleInit() {
    console.log('--- PROSPECT OS AUTOMATION INITIALIZED ---');
    if (!fs.existsSync(this.watchFolder)) {
      fs.mkdirSync(this.watchFolder);
    }
    
    this.startEmailFollowUpLoop();
    this.startSequenceJob();
  }

  private startSequenceJob() {
    setInterval(async () => {
      await this.sequenceService.runSequenceStep();
    }, 60000 * 60 * 12); // Every 12 hours
  }

  private startEmailFollowUpLoop() {
    setInterval(async () => {
      this.activityLog.log('GMAIL_CHECK', 'Verification des nouveaux emails...', 'INFO');
      const unread = await this.googleService.listRecentEmails();
      
      for (const msg of unread) {
        const email = await this.googleService.getEmailContent(msg.id!);
        if (email) {
          await this.handleIncomingEmail(email);
        }
      }
    }, 60000 * 30); // Every 30 minutes
  }

  private async handleIncomingEmail(email: any) {
    const snippet = email.snippet;
    const from = email.payload.headers.find((h: any) => h.name === 'From')?.value;
    
    this.activityLog.log('EMAIL_RECEIVED', `Analyse de la réponse de ${from}`, 'INFO');
    
    const analysis = await this.aiService.classifyEmailResponse(snippet);
    if (!analysis) return;

    if (analysis.category === 'INTERESTED') {
      this.activityLog.log('LEAD_HOT', `INTÉRÊT DÉTECTÉ de ${from} !`, 'SUCCESS');
      await this.notification.sendTelegram(`🔥 *INTÉRÊT DÉTECTÉ !*\n\nDe: ${from}\nMessage: ${snippet}\n\n*Action suggérée:* ${analysis.suggestedAction}`);
    } else if (analysis.category === 'REJECTED') {
      this.activityLog.log('LEAD_REJECTED', `${from} n'est pas intéressé.`, 'WARNING');
    }
  }
}
