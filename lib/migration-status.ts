/**
 * Real-time Migration Status and Progress Tracking
 */

export interface MigrationPhase {
  phase: number;
  name: string;
  endpoints: string[];
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  completedAt?: Date;
}

export class MigrationStatusManager {
  private phases: MigrationPhase[] = [
    {
      phase: 1,
      name: 'Infrastructure & Health Monitoring',
      endpoints: ['/api/health'],
      status: 'completed',
      completedAt: new Date()
    },
    {
      phase: 2,
      name: 'AI Problem Generation',
      endpoints: ['/api/problems/generate'],
      status: 'completed',
      completedAt: new Date()
    },
    {
      phase: 3,
      name: 'Problem Analysis & Management',
      endpoints: ['/api/problems/analyze', '/api/problems'],
      status: 'in-progress'
    },
    {
      phase: 4,
      name: 'Validation & Journey Mapping',
      endpoints: ['/api/validations', '/api/journeys'],
      status: 'pending'
    },
    {
      phase: 5,
      name: 'Authentication & User Management',
      endpoints: ['/api/auth/user', '/api/users'],
      status: 'pending'
    }
  ];

  getCurrentPhase(): MigrationPhase {
    return this.phases.find(p => p.status === 'in-progress') || this.phases[0];
  }

  getProgress(): { completed: number; total: number; percentage: number } {
    const completed = this.phases.filter(p => p.status === 'completed').length;
    const total = this.phases.length;
    return {
      completed,
      total,
      percentage: Math.round((completed / total) * 100)
    };
  }

  completePhase(phaseNumber: number): void {
    const phase = this.phases.find(p => p.phase === phaseNumber);
    if (phase) {
      phase.status = 'completed';
      phase.completedAt = new Date();
    }
  }

  startPhase(phaseNumber: number): void {
    const phase = this.phases.find(p => p.phase === phaseNumber);
    if (phase) {
      phase.status = 'in-progress';
    }
  }

  getAllPhases(): MigrationPhase[] {
    return [...this.phases];
  }

  getMigratedEndpoints(): string[] {
    return this.phases
      .filter(p => p.status === 'completed')
      .flatMap(p => p.endpoints);
  }
}

export const migrationStatus = new MigrationStatusManager();