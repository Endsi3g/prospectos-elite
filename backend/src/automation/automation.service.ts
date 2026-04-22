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

  private jobStatus: Record<string, boolean> = {
    'daily-sourcing': true,
    'email-followup': true,
    'sequence-job': true,
    'ai-analysis': true,
  };

  private autopilotEnabled = true;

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

  getStatus() {
    return {
      autopilot: this.autopilotEnabled,
      jobs: Object.entries(this.jobStatus).map(([id, active]) => ({ id, active })),
    };
  }

  toggleJob(jobId: string) {
    if (!(jobId in this.jobStatus)) {
      return { error: 'Unknown job' };
    }
    this.jobStatus[jobId] = !this.jobStatus[jobId];
    return { id: jobId, active: this.jobStatus[jobId] };
  }

  setAutopilot(enabled: boolean) {
    this.autopilotEnabled = enabled;
    this.activityLog.log(
      'AUTOPILOT',
      enabled ? 'Pilote automatique ACTIVÉ — mode AGI complet' : 'Pilote automatique DÉSACTIVÉ — mode manuel',
      enabled ? 'SUCCESS' : 'WARNING',
    );
    return { autopilot: this.autopilotEnabled };
  }

  async triggerNow(jobId: string) {
    switch (jobId) {
      case 'daily-sourcing':
        await this.handleDailySourcing();
        break;
      case 'sequence-job':
        await this.sequenceService.runSequenceStep();
        break;
      default:
        return { error: 'Cannot trigger job manually' };
    }
    return { triggered: jobId };
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailySourcing() {
    console.log('AGI Autonomous: Starting daily sourcing hunt...');
    const targets = [
      'Dentistes à Montréal',
      'Plombiers à Québec',
      'Avocats à Sherbrooke',
      'Agences immobilières à Laval'
    ];
    
    if (!this.jobStatus['daily-sourcing'] || !this.autopilotEnabled) return;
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
      if (!this.jobStatus['sequence-job'] || !this.autopilotEnabled) return;
      await this.sequenceService.runSequenceStep();
    }, 60000 * 60 * 12);
  }

  private startEmailFollowUpLoop() {
    setInterval(async () => {
      if (!this.jobStatus['email-followup'] || !this.autopilotEnabled) return;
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
