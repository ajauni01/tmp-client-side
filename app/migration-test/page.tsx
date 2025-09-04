"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, Clock, Zap, Server, Database, Brain } from "lucide-react";

interface BackendStatus {
  name: string;
  port: number;
  status: 'online' | 'offline' | 'testing';
  responseTime?: number;
  lastChecked?: Date;
}

interface TestResult {
  endpoint: string;
  method: string;
  status: 'success' | 'error' | 'pending';
  responseTime?: number;
  backend?: string;
  data?: any;
  error?: string;
}

export default function MigrationTestPage() {
  const [backends, setBackends] = useState<BackendStatus[]>([
    { name: 'ASP.NET Core', port: 8080, status: 'offline' },
    { name: 'Node.js Express', port: 5000, status: 'offline' }
  ]);
  
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [activeBackend, setActiveBackend] = useState<string>('Unknown');
  const [isRunningTests, setIsRunningTests] = useState(false);

  const testEndpoints = [
    { endpoint: '/api/health', method: 'GET', description: 'Health Check' },
    { endpoint: '/api/auth/user', method: 'GET', description: 'User Authentication' },
    { endpoint: '/api/problems/generate', method: 'POST', description: 'AI Problem Generation', 
      body: { hobbies: "coding", teachingTopics: "web dev", talents: "problem solving", skills: "React", challenges: "time management" }
    },
    { endpoint: '/api/validations', method: 'GET', description: 'Database Query' }
  ];

  const checkBackendHealth = async (backend: BackendStatus): Promise<BackendStatus> => {
    const startTime = Date.now();
    try {
      const response = await fetch(`http://localhost:${backend.port}/api/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      });
      
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        return {
          ...backend,
          status: 'online',
          responseTime,
          lastChecked: new Date()
        };
      }
    } catch (error) {
      // Backend is offline
    }
    
    return {
      ...backend,
      status: 'offline',
      lastChecked: new Date()
    };
  };

  const runHealthChecks = async () => {
    const updatedBackends = await Promise.all(
      backends.map(backend => checkBackendHealth({ ...backend, status: 'testing' }))
    );
    
    setBackends(updatedBackends);
    
    // Determine active backend
    const onlineBackend = updatedBackends.find(b => b.status === 'online');
    setActiveBackend(onlineBackend ? onlineBackend.name : 'None Available');
  };

  const runEndpointTest = async (test: typeof testEndpoints[0]): Promise<TestResult> => {
    const startTime = Date.now();
    
    try {
      const response = await fetch(`http://localhost:3000${test.endpoint}`, {
        method: test.method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: test.body ? JSON.stringify(test.body) : undefined,
        signal: AbortSignal.timeout(10000)
      });

      const responseTime = Date.now() - startTime;
      const data = await response.json();
      
      // Detect which backend responded
      const backendHeader = response.headers.get('x-backend-type') || 
                           (data?.backend || 'Unknown');

      if (response.ok) {
        return {
          endpoint: test.endpoint,
          method: test.method,
          status: 'success',
          responseTime,
          backend: backendHeader,
          data: Array.isArray(data) ? `Array(${data.length})` : data
        };
      } else {
        return {
          endpoint: test.endpoint,
          method: test.method,
          status: 'error',
          responseTime,
          error: `HTTP ${response.status}: ${response.statusText}`
        };
      }
    } catch (error) {
      return {
        endpoint: test.endpoint,
        method: test.method,
        status: 'error',
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  const runFullMigrationTest = async () => {
    setIsRunningTests(true);
    setTestResults([]);
    
    // First check backend health
    await runHealthChecks();
    
    // Run endpoint tests
    const results: TestResult[] = [];
    
    for (const test of testEndpoints) {
      // Add pending result
      const pendingResult: TestResult = {
        endpoint: test.endpoint,
        method: test.method,
        status: 'pending'
      };
      
      setTestResults(prev => [...prev.filter(r => r.endpoint !== test.endpoint), pendingResult]);
      
      // Run the test
      const result = await runEndpointTest(test);
      results.push(result);
      
      // Update with actual result
      setTestResults(prev => [...prev.filter(r => r.endpoint !== test.endpoint), result]);
    }
    
    setIsRunningTests(false);
  };

  useEffect(() => {
    runHealthChecks();
  }, []);

  const StatusIcon = ({ status }: { status: 'online' | 'offline' | 'testing' }) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'offline':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'testing':
        return <Clock className="h-5 w-5 text-yellow-500 animate-spin" />;
    }
  };

  const ResultIcon = ({ status }: { status: 'success' | 'error' | 'pending' }) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500 animate-spin" />;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Backend Migration Test Suite</h1>
        <p className="text-muted-foreground">
          Real-time testing of ASP.NET Core and Node.js backend connectivity
        </p>
      </div>

      {/* Backend Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {backends.map((backend) => (
          <Card key={backend.name} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Server className="h-5 w-5" />
                  <CardTitle className="text-lg">{backend.name}</CardTitle>
                </div>
                <StatusIcon status={backend.status} />
              </div>
              <CardDescription>Port {backend.port}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Status:</span>
                  <Badge variant={backend.status === 'online' ? 'default' : 'secondary'}>
                    {backend.status}
                  </Badge>
                </div>
                {backend.responseTime && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Response Time:</span>
                    <span className="text-sm font-mono">{backend.responseTime}ms</span>
                  </div>
                )}
                {backend.lastChecked && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Last Checked:</span>
                    <span className="text-sm">{backend.lastChecked.toLocaleTimeString()}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Backend Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5" />
            <span>Active Backend</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-center">
            {activeBackend}
          </div>
        </CardContent>
      </Card>

      {/* Test Controls */}
      <div className="flex justify-center space-x-4">
        <Button onClick={runHealthChecks} variant="outline">
          Refresh Status
        </Button>
        <Button 
          onClick={runFullMigrationTest} 
          disabled={isRunningTests}
          className="flex items-center space-x-2"
        >
          {isRunningTests && <Clock className="h-4 w-4 animate-spin" />}
          <span>{isRunningTests ? 'Running Tests...' : 'Run Migration Tests'}</span>
        </Button>
      </div>

      {/* Test Results */}
      {testResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Endpoint Test Results</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {testEndpoints.map((test, index) => {
                const result = testResults.find(r => r.endpoint === test.endpoint);
                return (
                  <div key={test.endpoint} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {result && <ResultIcon status={result.status} />}
                        <span className="font-medium">{test.description}</span>
                        <Badge variant="outline">{test.method}</Badge>
                      </div>
                      {result?.responseTime && (
                        <span className="text-sm text-muted-foreground">
                          {result.responseTime}ms
                        </span>
                      )}
                    </div>
                    
                    <div className="text-sm text-muted-foreground mb-2">
                      {test.endpoint}
                    </div>
                    
                    {result?.backend && (
                      <div className="flex items-center space-x-2 mb-2">
                        <Brain className="h-4 w-4" />
                        <span className="text-sm">Backend: {result.backend}</span>
                      </div>
                    )}
                    
                    {result?.error && (
                      <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                        {result.error}
                      </div>
                    )}
                    
                    {result?.data && result.status === 'success' && (
                      <div className="text-sm bg-green-50 p-2 rounded font-mono">
                        {typeof result.data === 'string' ? result.data : JSON.stringify(result.data)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}