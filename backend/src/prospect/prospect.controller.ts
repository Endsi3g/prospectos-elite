import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { ProspectService } from './prospect.service';

@Controller('prospects')
export class ProspectController {
  constructor(private readonly prospectService: ProspectService) {}

  @Get()
  async findAll() {
    return this.prospectService.findAll();
  }

  @Post('source')
  async source(@Body('query') query: string) {
    return this.prospectService.sourceFromGoogle(query);
  }

  @Post(':id/process')
  async process(@Param('id') id: string) {
    return this.prospectService.processProspect(id);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.prospectService.deleteProspect(id);
  }

  @Post(':id/send-email')
  async sendEmail(@Param('id') id: string) {
    return this.prospectService.sendEmail(id);
  }
}
