/**
 * Unified API service for seamless backend migration
 * Automatically routes requests between Node.js and ASP.NET Core backends
 */

import { backendManager, type BackendType } from './backend-config';
import { dotnetApiClient } from './api-client-dotnet';
import { MigrationStrategy } from './migration-strategy';

export interface Problem {
  id: number;
  description: string;
  domain: string;
  tags: string[];
  userId?: string;
  createdAt?: string;
}

export interface UserBackground {
  hobbies: string;
  teachingTopics: string;
  talents: string;
  skills: string;
  challenges: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

class UnifiedApiService {
  private currentBackend: BackendType;

  constructor() {
    this.currentBackend = backendManager.getCurrentBackend().type;
  }

  private async makeNodeJSRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    // Force connection to ASP.NET Core backend on port 8080
    const url = endpoint.startsWith('/api') ? `http://localhost:8080${endpoint}` : `http://localhost:8080/api${endpoint}`;
    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  private async makeDotNetRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const result = await dotnetApiClient.request(endpoint, options);
    
    if (!result.success) {
      throw new Error(result.error || 'ASP.NET Core API Error');
    }

    return result.data as T;
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    // Force all requests to use ASP.NET Core backend
    return await this.makeDotNetRequest<T>(endpoint, options);
  }

  // Authentication methods
  async getCurrentUser(): Promise<AuthUser | null> {
    try {
      return await this.makeRequest<AuthUser>('/auth/user');
    } catch {
      return null;
    }
  }

  async login(credentials: { username: string; password: string }): Promise<{ token?: string; user: AuthUser }> {
    return this.makeRequest<{ token?: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: { username: string; password: string; email?: string }): Promise<{ token?: string; user: AuthUser }> {
    return this.makeRequest<{ token?: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Problems methods
  async getProblems(): Promise<Problem[]> {
    return this.makeRequest<Problem[]>('/problems');
  }

  async createProblem(problemData: Omit<Problem, 'id'>): Promise<Problem> {
    return this.makeRequest<Problem>('/problems', {
      method: 'POST',
      body: JSON.stringify(problemData),
    });
  }

  async generateProblems(background: UserBackground): Promise<Problem[]> {
    return this.makeRequest<Problem[]>('/problems/generate', {
      method: 'POST',
      body: JSON.stringify(background),
    });
  }

  async generateSimilarProblems(problemId: number): Promise<Problem[]> {
    return this.makeRequest<Problem[]>(`/problems/${problemId}/similar`, {
      method: 'POST',
    });
  }

  // Health and status methods
  async healthCheck(): Promise<{ status: string; backend: string }> {
    const health = await this.makeRequest<{ status: string }>('/health');
    return {
      ...health,
      backend: backendManager.getCurrentBackend().name,
    };
  }

  async testBothBackends(): Promise<{ nodejs: boolean; dotnet: boolean }> {
    const [nodejsHealth, dotnetHealth] = await Promise.allSettled([
      backendManager.testBackendHealth('nodejs'),
      backendManager.testBackendHealth('dotnet'),
    ]);

    return {
      nodejs: nodejsHealth.status === 'fulfilled' ? nodejsHealth.value : false,
      dotnet: dotnetHealth.status === 'fulfilled' ? dotnetHealth.value : false,
    };
  }

  // Migration utilities
  switchBackend(type: BackendType): void {
    this.currentBackend = type;
    backendManager.switchBackend(type);
  }

  getCurrentBackendInfo() {
    return {
      current: this.currentBackend,
      config: backendManager.getCurrentBackend(),
      available: backendManager.getAvailableBackends(),
    };
  }
}

export const unifiedApi = new UnifiedApiService();
export default unifiedApi;