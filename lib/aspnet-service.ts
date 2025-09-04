/**
 * ASP.NET Core Service Manager
 * Handles live backend connections and service health monitoring
 */

export class AspNetService {
  private baseUrl = 'http://localhost:8080';
  private isHealthy = false;
  private lastHealthCheck = 0;
  private readonly healthCheckInterval = 30000; // 30 seconds

  async checkHealth(): Promise<boolean> {
    const now = Date.now();
    if (now - this.lastHealthCheck < this.healthCheckInterval && this.isHealthy) {
      return this.isHealthy;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${this.baseUrl}/api/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      this.isHealthy = response.ok;
      this.lastHealthCheck = now;
      
      return this.isHealthy;
    } catch (error) {
      this.isHealthy = false;
      this.lastHealthCheck = now;
      return false;
    }
  }

  async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
    const isAvailable = await this.checkHealth();
    if (!isAvailable) {
      return null;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`ASP.NET Core request failed for ${endpoint}:`, error);
      return null;
    }
  }

  getStatus() {
    return {
      isHealthy: this.isHealthy,
      lastCheck: this.lastHealthCheck,
      baseUrl: this.baseUrl,
    };
  }
}

export const aspnetService = new AspNetService();