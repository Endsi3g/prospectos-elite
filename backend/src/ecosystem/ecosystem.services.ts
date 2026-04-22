import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { ActivityGateway } from '../notification/activity.gateway';

@Injectable()
export class EnrichmentService {
  async deepResearch(companyName: string, domain: string | null) {
    console.log(`Autonomous Research: Deep diving into ${companyName}...`);
    // This would simulate a search on LinkedIn, Yelp, or other directories
    // to find missing emails or social links.
    return {
      linkedinFound: true,
      extraEmails: ['info@' + (domain || 'company.com')],
      confidenceBoost: 20
    };
  }
}

@Injectable()
export class ActivityLogService {
  private logs: any[] = [];

  constructor(
    @Inject(forwardRef(() => ActivityGateway))
    private readonly gateway: ActivityGateway,
  ) {}

  log(action: string, details: string, type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' = 'INFO') {
    const entry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      action,
      details,
      type
    };
    this.logs.unshift(entry);
    console.log(`[AGI LOG] ${action}: ${details}`);
    
    // Broadcast to WebSocket
    if (this.gateway && this.gateway.server) {
      this.gateway.broadcastLog(entry);
    }

    if (this.logs.length > 100) this.logs.pop();
  }

  getRecentLogs() {
    return this.logs;
  }
}
