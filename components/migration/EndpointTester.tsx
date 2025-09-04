"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Clock, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { unifiedApi } from '@/lib/unified-api';
import { MigrationStrategy } from '@/lib/migration-strategy';

interface TestResult {
  endpoint: string;
  backend: string;
  status: 'success' | 'error';
  response: any;
  duration: number;
  timestamp: Date;
}

export function EndpointTester() {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [customEndpoint, setCustomEndpoint] = useState('/api/health');
  const [customPayload, setCustomPayload] = useState('{}');

  const addTestResult = (result: TestResult) => {
    setTestResults(prev => [result, ...prev.slice(0, 19)]); // Keep last 20 results
  };

  const testEndpoint = async (endpoint: string, method: 'GET' | 'POST' = 'GET', payload?: any) => {
    const startTime = Date.now();
    const targetBackend = MigrationStrategy.getBackendForEndpoint(endpoint);
    
    try {
      setIsLoading(true);
      let response;
      
      switch (endpoint) {
        case '/api/health':
          response = await unifiedApi.healthCheck();
          break;
        case '/api/auth/user':
          response = await unifiedApi.getCurrentUser();
          break;
        case '/api/problems':
          response = await unifiedApi.getProblems();
          break;
        case '/api/problems/generate':
          response = await unifiedApi.generateProblems(payload || {
            hobbies: 'technology, reading',
            teachingTopics: 'software development',
            talents: 'problem solving',
            skills: 'programming, analysis',
            challenges: 'time management'
          });
          break;
        default:
          throw new Error('Endpoint not supported in tester');
      }

      const duration = Date.now() - startTime;
      addTestResult({
        endpoint,
        backend: targetBackend,
        status: 'success',
        response,
        duration,
        timestamp: new Date()
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      addTestResult({
        endpoint,
        backend: targetBackend,
        status: 'error',
        response: error instanceof Error ? error.message : 'Unknown error',
        duration,
        timestamp: new Date()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testCustomEndpoint = async () => {
    try {
      const payload = customPayload ? JSON.parse(customPayload) : undefined;
      await testEndpoint(customEndpoint, 'POST', payload);
    } catch (error) {
      addTestResult({
        endpoint: customEndpoint,
        backend: 'unknown',
        status: 'error',
        response: 'Invalid JSON payload',
        duration: 0,
        timestamp: new Date()
      });
    }
  };

  const getStatusIcon = (status: 'success' | 'error') => {
    return status === 'success' ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const getBackendBadge = (backend: string) => {
    return backend === 'dotnet' ? (
      <Badge className="bg-purple-100 text-purple-800">.NET</Badge>
    ) : (
      <Badge variant="outline" className="bg-green-100 text-green-800">Node.js</Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Real-time Endpoint Testing</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="quick" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="quick">Quick Tests</TabsTrigger>
            <TabsTrigger value="results">Test Results</TabsTrigger>
          </TabsList>

          <TabsContent value="quick" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Predefined Tests */}
              <div className="space-y-3">
                <h3 className="font-medium">Predefined Tests</h3>
                
                <Button
                  onClick={() => testEndpoint('/api/health')}
                  disabled={isLoading}
                  className="w-full justify-between"
                  variant="outline"
                >
                  <span>Health Check</span>
                  <div className="flex items-center gap-2">
                    {getBackendBadge(MigrationStrategy.getBackendForEndpoint('/api/health'))}
                    <Play className="h-4 w-4" />
                  </div>
                </Button>

                <Button
                  onClick={() => testEndpoint('/api/auth/user')}
                  disabled={isLoading}
                  className="w-full justify-between"
                  variant="outline"
                >
                  <span>Current User</span>
                  <div className="flex items-center gap-2">
                    {getBackendBadge(MigrationStrategy.getBackendForEndpoint('/api/auth/user'))}
                    <Play className="h-4 w-4" />
                  </div>
                </Button>

                <Button
                  onClick={() => testEndpoint('/api/problems')}
                  disabled={isLoading}
                  className="w-full justify-between"
                  variant="outline"
                >
                  <span>Get Problems</span>
                  <div className="flex items-center gap-2">
                    {getBackendBadge(MigrationStrategy.getBackendForEndpoint('/api/problems'))}
                    <Play className="h-4 w-4" />
                  </div>
                </Button>

                <Button
                  onClick={() => testEndpoint('/api/problems/generate', 'POST')}
                  disabled={isLoading}
                  className="w-full justify-between"
                  variant="outline"
                >
                  <span>Generate Problems</span>
                  <div className="flex items-center gap-2">
                    {getBackendBadge(MigrationStrategy.getBackendForEndpoint('/api/problems/generate'))}
                    <Play className="h-4 w-4" />
                  </div>
                </Button>
              </div>

              {/* Custom Test */}
              <div className="space-y-3">
                <h3 className="font-medium">Custom Test</h3>
                
                <div>
                  <label className="text-sm font-medium">Endpoint</label>
                  <Input
                    value={customEndpoint}
                    onChange={(e) => setCustomEndpoint(e.target.value)}
                    placeholder="/api/endpoint"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Payload (JSON)</label>
                  <Textarea
                    value={customPayload}
                    onChange={(e) => setCustomPayload(e.target.value)}
                    placeholder='{"key": "value"}'
                    rows={3}
                  />
                </div>

                <Button
                  onClick={testCustomEndpoint}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Test Endpoint
                    </>
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {testResults.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No test results yet. Run some tests to see results here.
                </div>
              ) : (
                testResults.map((result, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(result.status)}
                        <span className="font-medium">{result.endpoint}</span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        {getBackendBadge(result.backend)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {result.duration}ms
                      </div>
                    </div>
                    
                    <div className="text-xs text-muted-foreground">
                      {result.timestamp.toLocaleTimeString()}
                    </div>
                    
                    {result.status === 'error' ? (
                      <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                        {result.response}
                      </div>
                    ) : (
                      <details className="text-sm">
                        <summary className="cursor-pointer text-muted-foreground">
                          View Response
                        </summary>
                        <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto">
                          {JSON.stringify(result.response, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}