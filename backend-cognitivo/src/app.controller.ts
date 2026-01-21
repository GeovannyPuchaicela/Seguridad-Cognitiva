import { Controller, Post, Body, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('api')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('login') 
  async login(@Body() body: { username: string; password: string }) {
    // Respuesta inmediata, sin esperas
    return this.appService.login(body.username, body.password);
  }

  @Post('analyze')
  async analyze(@Body() body: { username: string; action: string }) {
    // ELIMINAMOS el setTimeout. La seguridad cognitiva es en tiempo real.
    return this.appService.analyzeRisk(body.username, body.action);
  }

  @Get('logs')
  async getLogs() { return this.appService.getAllLogs(); }
}