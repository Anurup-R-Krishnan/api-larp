import { HealthCheck, Injectable } from '@nitrostack/core';
import { ApiGuardConfig } from './config.service.js';

@Injectable()
export class SystemHealth {
  constructor(private readonly config: ApiGuardConfig) {}

  @HealthCheck('apiguard-system')
  async check() {
    return {
      status: 'up',
      message: 'APIGuard MCP server is operational.',
      details: {
        uptimeSeconds: Math.floor(process.uptime()),
        evidenceMode: this.config.useLiveGitHub ? 'live' : 'snapshot',
        classifierMode: this.config.useLlm ? this.config.llmProvider : 'deterministic-fallback',
        node: process.version
      }
    };
  }
}
