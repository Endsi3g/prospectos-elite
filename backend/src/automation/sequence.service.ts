import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { GoogleService } from '../google/google.service';
import { ActivityLogService } from '../ecosystem/ecosystem.services';

@Injectable()
export class SequenceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly google: GoogleService,
    private readonly activityLog: ActivityLogService,
  ) {}

  /**
   * Process all prospects currently in a sequence
   */
  async runSequenceStep() {
    this.activityLog.log('SEQUENCE_RUN', 'Verification des sequences en cours...', 'INFO');
    
    // Find prospects who haven't replied and were sent an email more than 3 days ago
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const prospectsToFollowUp = await this.prisma.prospect.findMany({
      where: {
        status: 'SENT',
        repliedAt: null,
        updatedAt: { lte: threeDaysAgo },
        sequenceStep: { lt: 3 }, // Maximum 3 steps
      }
    });

    for (const prospect of prospectsToFollowUp) {
      await this.processNextStep(prospect);
    }
  }

  private async processNextStep(prospect: any) {
    const nextStep = prospect.sequenceStep + 1;
    this.activityLog.log('SEQUENCE_NEXT', `Etape ${nextStep} pour ${prospect.companyName}`, 'INFO');

    let draft = '';
    if (nextStep === 1) {
      draft = `Bonjour ${prospect.decisionMakerName || ''}, je reviens vers vous concernant mon dernier message...`;
    } else if (nextStep === 2) {
      draft = `C'est ma dernière tentative pour vous joindre, ${prospect.decisionMakerName || ''}. Je ne voudrais pas être insistant...`;
    }

    // Update prospect
    await this.prisma.prospect.update({
      where: { id: prospect.id },
      data: { 
        sequenceStep: nextStep,
        emailDraft: draft,
        status: 'READY' // Ready to be reviewed or auto-sent
      }
    });
  }
}
