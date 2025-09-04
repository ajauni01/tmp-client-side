/**
 * Dynamic Backend Router
 * Automatically detects and routes to available backend services
 */

interface BackendConfig {
  name: string;
  baseUrl: string;
  port: number;
  healthEndpoint: string;
}

const BACKENDS: BackendConfig[] = [
  {
    name: 'ASP.NET Core',
    baseUrl: 'http://localhost:8080',
    port: 8080,
    healthEndpoint: '/api/health'
  },
  {
    name: 'Node.js Express',
    baseUrl: 'http://localhost:5000',
    port: 5000,
    healthEndpoint: '/api/health'
  }
];

class BackendRouter {
  private activeBackend: BackendConfig | null = null;
  private lastHealthCheck = 0;
  private healthCheckInterval = 30000; // 30 seconds

  async getActiveBackend(): Promise<BackendConfig> {
    const now = Date.now();
    
    // Check if we need to refresh the health status
    if (!this.activeBackend || (now - this.lastHealthCheck) > this.healthCheckInterval) {
      await this.detectActiveBackend();
      this.lastHealthCheck = now;
    }

    if (!this.activeBackend) {
      throw new Error('No backend services are available');
    }

    return this.activeBackend;
  }

  private async detectActiveBackend(): Promise<void> {
    for (const backend of BACKENDS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch(`${backend.baseUrl}${backend.healthEndpoint}`, {
          method: 'GET',
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);

        if (response.ok) {
          console.log(`✅ ${backend.name} backend is active on port ${backend.port}`);
          this.activeBackend = backend;
          return;
        }
      } catch (error) {
        console.log(`❌ ${backend.name} backend unavailable on port ${backend.port}`);
        continue;
      }
    }

    // If no backend is available, keep the last known working one
    if (!this.activeBackend) {
      console.warn('No backend services detected, using fallback');
      this.activeBackend = BACKENDS[1]; // Default to Node.js
    }
  }

  async makeRequest(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const backend = await this.getActiveBackend();
    const url = `${backend.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });

      if (!response.ok && response.status >= 500) {
        // Server error, try to switch backends
        this.activeBackend = null;
        throw new Error(`Backend server error: ${response.status}`);
      }

      return response;
    } catch (error) {
      // Connection error, invalidate current backend
      this.activeBackend = null;
      throw error;
    }
  }

  getBackendInfo(): { name: string; port: number } | null {
    return this.activeBackend ? {
      name: this.activeBackend.name,
      port: this.activeBackend.port
    } : null;
  }
}

export const backendRouter = new BackendRouter();