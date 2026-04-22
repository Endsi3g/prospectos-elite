import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { AutomationService } from './automation.service';

@Controller('automation')
export class AutomationController {
  constructor(private readonly automationService: AutomationService) {}

  @Get('status')
  getStatus() {
    return this.automationService.getStatus();
  }

  @Post('toggle/:jobId')
  toggle(@Param('jobId') jobId: string) {
    return this.automationService.toggleJob(jobId);
  }

  @Post('autopilot')
  setAutopilot(@Body('enabled') enabled: boolean) {
    return this.automationService.setAutopilot(enabled);
  }

  @Post('trigger/:jobId')
  triggerNow(@Param('jobId') jobId: string) {
    return this.automationService.triggerNow(jobId);
  }
}
