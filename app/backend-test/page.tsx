"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, ArrowRight, Server, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TestResult {
  endpoint: string;
  status: 'pending' | 'success' | 'error';
  response?: any;
  error?: string;
  responseTime?: number;
}

export default function BackendTestPage() {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'unknown' | 'online' | 'offline'>('unknown');
  const { toast } = useToast();

  const endpoints = [
    { path: '/api/health', method: 'GET', name: 'Health Check' },
    { path: '/api/auth/user', method: 'GET', name: 'Auth User' },
    { path: '/api/problems/generate', method: 'POST', name: 'Generate Problems', body: {
      hobbies: "reading, hiking",
      teachingTopics: "web development",
      talents: "problem solving",
      skills: "JavaScript, React",
      challenges: "time management"
    }},
    { path: '/api/problems/similar', method: 'POST', name: 'Similar Problems', body: {
      description: "Time management for remote workers",
      domain: "productivity"
    }},
    { path: '/api/validations', method: 'GET', name: 'Get Validations' }
  ];

  const testDirectConnection = async (endpoint: { path: string; method: string; name: string; body?: any }): Promise<TestResult> => {
    const startTime = Date.now();
    
    try {
      const options: RequestInit = {
        method: endpoint.method,
        headers: {
          'Content-Type': 'application/json',
          'X-Migration-Test': 'direct-aspnet'
        },
      };

      if (endpoint.body) {
        options.body = JSON.stringify(endpoint.body);
      }

      // Test through migration system with ASP.NET preference
      const response = await fetch(endpoint.path, options);
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        const data = await response.json();
        const backend = response.headers.get('X-Backend-Source') || 'unknown';
        return {
          endpoint: `${endpoint.name} (${backend})`,
          status: 'success',
          response: data,
          responseTime
        };
      } else {
        const errorText = await response.text();
        return {
          endpoint: endpoint.name,
          status: 'error',
          error: `${response.status}: ${errorText}`,
          responseTime
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        endpoint: endpoint.name,
        status: 'error',
        error: error instanceof Error ? error.message : 'Connection failed',
        responseTime
      };
    }
  };

  const testNodeBackend = async (endpoint: { path: string; method: string; name: string; body?: any }): Promise<TestResult> => {
    const startTime = Date.now();
    
    try {
      const options: RequestInit = {
        method: endpoint.method,
        headers: {
          'Content-Type': 'application/json',
          'X-Migration-Test': 'force-node'
        },
      };

      if (endpoint.body) {
        options.body = JSON.stringify(endpoint.body);
      }

      // Test Node.js backend specifically
      const response = await fetch(endpoint.path, options);
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        const data = await response.json();
        const backend = response.headers.get('X-Backend-Source') || 'node';
        return {
          endpoint: `${endpoint.name} (${backend})`,
          status: 'success',
          response: data,
          responseTime
        };
      } else {
        const errorText = await response.text();
        return {
          endpoint: `${endpoint.name} (Node)`,
          status: 'error',
          error: `${response.status}: ${errorText}`,
          responseTime
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        endpoint: `${endpoint.name} (Node)`,
        status: 'error',
        error: error instanceof Error ? error.message : 'Node backend failed',
        responseTime
      };
    }
  };

  const checkBackendStatus = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/health', { 
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        setBackendStatus('online');
        return true;
      } else {
        setBackendStatus('offline');
        return false;
      }
    } catch (error) {
      setBackendStatus('offline');
      return false;
    }
  };

  const runConnectionTests = async () => {
    setIsRunning(true);
    setTestResults([]);

    // Check backend status first
    const isOnline = await checkBackendStatus();
    
    if (!isOnline) {
      toast({
        title: "Backend Offline",
        description: "ASP.NET Core backend is not responding on port 8080",
        variant: "destructive"
      });
      setIsRunning(false);
      return;
    }

    // Initialize with pending status
    const testEndpoints = endpoints.slice(0, 3); // Test first 3 endpoints
    const initialResults: TestResult[] = [];
    
    // Add both migration and node tests
    testEndpoints.forEach(ep => {
      initialResults.push({
        endpoint: `${ep.name} (Migration)`,
        status: 'pending' as const
      });
      initialResults.push({
        endpoint: `${ep.name} (Node)`,
        status: 'pending' as const
      });
    });
    
    setTestResults(initialResults);

    const results: TestResult[] = [];
    
    // Test each endpoint through migration system and Node backend
    for (const endpoint of testEndpoints) {
      // Test migration system (ASP.NET preferred)
      const migrationResult = await testDirectConnection(endpoint);
      results.push(migrationResult);
      
      setTestResults(prev => 
        prev.map(r => r.endpoint === `${endpoint.name} (Migration)` ? migrationResult : r)
      );

      // Test Node.js backend specifically
      const nodeResult = await testNodeBackend(endpoint);
      results.push(nodeResult);
      
      setTestResults(prev => 
        prev.map(r => r.endpoint === `${endpoint.name} (Node)` ? nodeResult : r)
      );
    }

    setIsRunning(false);

    const successCount = results.filter(r => r.status === 'success').length;
    const totalCount = results.length;

    toast({
      title: "Connection Testing Complete",
      description: `${successCount}/${totalCount} connections working correctly`,
      variant: successCount > 0 ? "default" : "destructive"
    });
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500 animate-spin" />;
    }
  };

  const getStatusBadge = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-green-100 text-green-800">Connected</Badge>;
      case 'error':
        return <Badge variant="destructive">Failed</Badge>;
      case 'pending':
        return <Badge variant="secondary">Testing...</Badge>;
    }
  };

  const getBackendStatusBadge = () => {
    switch (backendStatus) {
      case 'online':
        return <Badge variant="default" className="bg-green-100 text-green-800">Online</Badge>;
      case 'offline':
        return <Badge variant="destructive">Offline</Badge>;
      case 'unknown':
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Backend Connection Testing</h1>
          <p className="text-muted-foreground mt-2">
            Test connections between Next.js frontend and ASP.NET Core backend
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                ASP.NET Core Backend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-sm">Port 8080</span>
                {getBackendStatusBadge()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Database
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-sm">PostgreSQL</span>
                <Badge variant="default" className="bg-blue-100 text-blue-800">Shared</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Connection Tests</CardTitle>
            <CardDescription>
              Testing migration system routing and Node.js backend connections
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button 
                onClick={runConnectionTests} 
                disabled={isRunning}
                className="w-full"
              >
                {isRunning ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Testing Connections...
                  </>
                ) : (
                  <>
                    <ArrowRight className="mr-2 h-4 w-4" />
                    Test Frontend ↔ Backend Connection
                  </>
                )}
              </Button>

              {testResults.length > 0 && (
                <div className="space-y-3">
                  {testResults.map((result, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(result.status)}
                        <div>
                          <div className="font-medium">{result.endpoint}</div>
                          {result.responseTime && (
                            <div className="text-sm text-muted-foreground">
                              Response: {result.responseTime}ms
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(result.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {testResults.some(r => r.error) && (
                <Card className="border-red-200">
                  <CardHeader>
                    <CardTitle className="text-red-600">Connection Issues</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {testResults
                        .filter(r => r.error)
                        .map((result, index) => (
                          <div key={index} className="p-2 bg-red-50 rounded text-sm">
                            <strong>{result.endpoint}:</strong> {result.error}
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {testResults.some(r => r.response && r.status === 'success') && (
                <Card className="border-green-200">
                  <CardHeader>
                    <CardTitle className="text-green-600">Successful Connections</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {testResults
                        .filter(r => r.response && r.status === 'success')
                        .slice(0, 2)
                        .map((result, index) => (
                          <div key={index}>
                            <h4 className="font-medium mb-2">{result.endpoint}</h4>
                            <pre className="bg-green-50 p-3 rounded text-xs overflow-auto max-h-32">
                              {JSON.stringify(result.response, null, 2)}
                            </pre>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Configuration Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <strong>Direct Connection:</strong>
                <div className="text-muted-foreground">http://localhost:8080/api/*</div>
              </div>
              <div>
                <strong>Proxy Connection:</strong>
                <div className="text-muted-foreground">/api/* → localhost:8080</div>
              </div>
              <div>
                <strong>Next.js Config:</strong>
                <div className="text-muted-foreground">Rewrites configured</div>
              </div>
              <div>
                <strong>CORS:</strong>
                <div className="text-muted-foreground">Enabled for frontend</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}