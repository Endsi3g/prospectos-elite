import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { AiService } from '../ai/ai.service';
import { NotificationService } from '../notification/notification.service';
import { ActivityLogService } from '../ecosystem/ecosystem.services';

@Processor('ai-analysis')
export class AiProcessor extends WorkerHost {
  constructor(
    private readonly aiService: AiService,
    private readonly notificationService: NotificationService,
    private readonly activityLog: ActivityLogService,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { scrapedData, prospectId, companyName } = job.data;
    this.activityLog.log('AI_START', `Analyse IA Elite pour ${companyName}`, 'INFO');
    
    const analysis = await this.aiService.analyzeProspect(scrapedData);
    this.activityLog.log('AI_DRAFT', `Generation du message personnalise pour ${companyName}`, 'INFO');
    const email = await this.aiService.generateEmail(analysis, scrapedData);

    if (analysis.fitScore >= 80) {
      this.activityLog.log('AI_ELITE', `Score exceptionnel (${analysis.fitScore}%) pour ${companyName} !`, 'SUCCESS');
      await this.notificationService.notifyNewEliteProspect({ companyName, id: prospectId }, analysis.fitScore);
    }

    return { analysis, email };
  }
}
