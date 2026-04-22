import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ScraperService } from './scraper/scraper.service';
import { AiService } from './ai/ai.service';
import { ProspectService } from './prospect/prospect.service';
import { ProspectController } from './prospect/prospect.controller';
import { LinkController } from './tracking/link.controller';
import { ImportService } from './prospect/import.service';
import { ScraperProcessor } from './jobs/scraper.processor';
import { AiProcessor } from './jobs/ai.processor';
import { GmailService } from './email/gmail.service';
import { AutomationService } from './automation/automation.service';
import { SequenceService } from './automation/sequence.service';
import { NotificationService } from './notification/notification.service';
import { EnrichmentService, ActivityLogService } from './ecosystem/ecosystem.services';
import { PdfService } from './ecosystem/pdf.service';
import { ActivityGateway } from './notification/activity.gateway';
import { GoogleService } from './google/google.service';
import { VoiceService } from './notification/voice.service';
import { GooglePlacesService } from './google/google-places.service';
import { YelpService } from './scraper/yelp.service';
import { CompanyKnowledgeService } from './ecosystem/company-knowledge.service';
import { OmnichannelInboxService } from './ecosystem/omnichannel-inbox.service';
import { PrismaService } from './prisma/prisma.service';
import { AnalyticsService } from './ecosystem/analytics.service';
import { ChatController } from './chat/chat.controller';
import { ChatService } from './chat/chat.service';
import { AutomationController } from './automation/automation.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    BullModule.registerQueue({
      name: 'scraper',
    }, {
      name: 'ai-analysis',
    }),
    ScheduleModule.forRoot(),
  ],
  controllers: [AppController, ProspectController, LinkController, ChatController, AutomationController],
  providers: [
    AppService,
    ScraperService,
    AiService,
    ProspectService,
    ImportService,
    ScraperProcessor,
    AiProcessor,
    GmailService,
    AutomationService,
    NotificationService,
    EnrichmentService,
    ActivityLogService,
    GoogleService,
    GooglePlacesService,
    YelpService,
    CompanyKnowledgeService,
    OmnichannelInboxService,
    PrismaService,
    AnalyticsService,
    ActivityGateway,
    SequenceService,
    PdfService,
    VoiceService,
    ChatService,
  ],
})
export class AppModule {}
