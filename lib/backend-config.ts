/**
 * Backend configuration utility for switching between Node.js and ASP.NET Core
 */

export type BackendType = 'nodejs' | 'dotnet';

export interface BackendConfig {
  type: BackendType;
  baseUrl: string;
  name: string;
  enabled: boolean;
}

const BACKEND_CONFIGS: Record<BackendType, BackendConfig> = {
  nodejs: {
    type: 'nodejs',
    baseUrl: process.env.NEXT_PUBLIC_NODEJS_API_URL || 'http://localhost:5000/api',
    name: 'Node.js Express',
    enabled: true,
  },
  dotnet: {
    type: 'dotnet',
    baseUrl: process.env.NEXT_PUBLIC_DOTNET_API_URL || 'http://localhost:8080/api',
    name: 'ASP.NET Core',
    enabled: true,
  },
};

export class BackendManager {
  private currentBackend: BackendType;

  constructor() {
    this.currentBackend = 'dotnet'; // Force ASP.NET Core backend
  }

  private determineActiveBackend(): BackendType {
    return 'dotnet'; // Always use ASP.NET Core backend
  }

  getCurrentBackend(): BackendConfig {
    return BACKEND_CONFIGS[this.currentBackend];
  }

  switchBackend(type: BackendType): void {
    if (BACKEND_CONFIGS[type]) {
      this.currentBackend = type;
      console.log(`Switched to ${BACKEND_CONFIGS[type].name} backend`);
    }
  }

  async testBackendHealth(type?: BackendType): Promise<boolean> {
    const backend = type ? BACKEND_CONFIGS[type] : this.getCurrentBackend();
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${backend.baseUrl}/health`, {
        method: 'GET',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  }

  getAvailableBackends(): BackendConfig[] {
    return Object.values(BACKEND_CONFIGS);
  }
}

export const backendManager = new BackendManager();