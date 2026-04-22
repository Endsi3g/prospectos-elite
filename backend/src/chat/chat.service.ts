import { Injectable } from '@nestjs/common';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(
    private readonly ai: AiService,
    private readonly prisma: PrismaService,
  ) {}

  async chat(message: string, prospectId?: string) {
    let contextualMessage = message;

    if (prospectId) {
      const prospect = await this.prisma.prospect.findUnique({ where: { id: prospectId } });
      if (prospect) {
        contextualMessage = `${message}\n\nCONTEXTE PROSPECT :\n${JSON.stringify({
          companyName: prospect.companyName,
          fitScore: prospect.fitScore,
          urgencyScore: prospect.urgencyScore,
          primaryAngle: prospect.primaryAngle,
          curiosityTrigger: prospect.curiosityTrigger,
          emailDraft: prospect.emailDraft,
          status: prospect.status,
        }, null, 2)}`;
      }
    }

    const response = await this.ai.chat(contextualMessage);
    return { response };
  }
}
