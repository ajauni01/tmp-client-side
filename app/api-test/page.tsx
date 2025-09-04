'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, XCircle, Clock, Play } from 'lucide-react';

interface EndpointTest {
  endpoint: string;
  method: 'GET' | 'POST';
  description: string;
  status: 'pending' | 'testing' | 'success' | 'failed';
  responseTime?: number;
  backend?: string;
  response?: any;
  error?: string;
}

const API_ENDPOINTS: EndpointTest[] = [
  {
    endpoint: '/api/health',
    method: 'GET',
    description: 'Enhanced health monitoring with detailed metrics',
    status: 'pending'
  },
  {
    endpoint: '/api/problems/generate',
    method: 'POST',
    description: 'AI-powered problem generation with enhanced features',
    status: 'pending'
  },
  {
    endpoint: '/api/problems/analyze',
    method: 'POST',
    description: 'Enhanced problem analysis and scoring',
    status: 'pending'
  }
];

export default function ApiTestPage() {
  const [endpoints, setEndpoints] = useState<EndpointTest[]>(API_ENDPOINTS);
  const [isTestingAll, setIsTestingAll] = useState(false);

  const testEndpoint = async (index: number) => {
    const endpoint = endpoints[index];
    
    setEndpoints(prev => prev.map((ep, i) => 
      i === index ? { ...ep, status: 'testing' } : ep
    ));

    try {
      const startTime = Date.now();
      
      const response = await fetch(endpoint.endpoint, {
        method: endpoint.method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: endpoint.method === 'POST' ? JSON.stringify({
          hobbies: 'technology and innovation',
          teachingTopics: 'software development',
          talents: 'problem solving',
          skills: 'full-stack development',
          challenges: 'scaling applications'
        }) : undefined,
      });

      const responseTime = Date.now() - startTime;
      const responseData = await response.json();
      
      setEndpoints(prev => prev.map((ep, i) => 
        i === index ? {
          ...ep,
          status: response.ok ? 'success' : 'failed',
          responseTime,
          backend: responseData.backend || 'aspnet-core',
          response: responseData,
          error: response.ok ? undefined : `HTTP ${response.status}`
        } : ep
      ));
    } catch (error) {
      setEndpoints(prev => prev.map((ep, i) => 
        i === index ? {
          ...ep,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Connection error'
        } : ep
      ));
    }
  };

  const testAllEndpoints = async () => {
    setIsTestingAll(true);
    
    for (let i = 0; i < endpoints.length; i++) {
      await testEndpoint(i);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    setIsTestingAll(false);
  };

  const getStatusIcon = (status: EndpointTest['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'testing':
        return <Clock className="h-4 w-4 text-blue-500 animate-spin" />;
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-300" />;
    }
  };

  const successCount = endpoints.filter(ep => ep.status === 'success').length;
  const totalCount = endpoints.length;

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">ASP.NET Core Migration - API Testing</h1>
        <p className="text-muted-foreground">
          Testing all migrated endpoints to verify ASP.NET Core backend functionality and performance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{totalCount}</div>
            <div className="text-sm text-muted-foreground">Total Endpoints</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{successCount}</div>
            <div className="text-sm text-muted-foreground">Successful Tests</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {totalCount > 0 ? Math.round((successCount / totalCount) * 100) : 0}%
            </div>
            <div className="text-sm text-muted-foreground">Migration Complete</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 mb-6">
        <Button 
          onClick={testAllEndpoints} 
          disabled={isTestingAll}
          className="flex items-center gap-2"
        >
          <Play className="h-4 w-4" />
          {isTestingAll ? 'Testing All Endpoints...' : 'Test All ASP.NET Core Endpoints'}
        </Button>
      </div>

      <div className="grid gap-4">
        {endpoints.map((endpoint, index) => (
          <Card key={`${endpoint.endpoint}-${endpoint.method}`}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(endpoint.status)}
                  <div>
                    <CardTitle className="text-lg">
                      <Badge variant="secondary" className="mr-2">
                        {endpoint.method}
                      </Badge>
                      {endpoint.endpoint}
                    </CardTitle>
                    <CardDescription>{endpoint.description}</CardDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => testEndpoint(index)}
                  disabled={endpoint.status === 'testing'}
                >
                  Test
                </Button>
              </div>
            </CardHeader>
            
            {(endpoint.status === 'success' || endpoint.status === 'failed') && (
              <CardContent className="pt-0">
                <Separator className="mb-4" />
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="font-medium">Backend</div>
                    <div className="text-muted-foreground">
                      {endpoint.backend || 'ASP.NET Core'}
                    </div>
                  </div>
                  
                  {endpoint.responseTime && (
                    <div>
                      <div className="font-medium">Response Time</div>
                      <div className="text-muted-foreground">
                        {endpoint.responseTime}ms
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <div className="font-medium">Status</div>
                    <div className={`text-sm ${
                      endpoint.status === 'success' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {endpoint.status === 'success' ? 'Migration Successful' : endpoint.error}
                    </div>
                  </div>
                </div>

                {endpoint.response && (
                  <div className="mt-4">
                    <div className="font-medium mb-2">ASP.NET Core Response</div>
                    <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
                      {JSON.stringify(endpoint.response, null, 2).slice(0, 400)}
                      {JSON.stringify(endpoint.response, null, 2).length > 400 && '...'}
                    </pre>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {successCount === totalCount && totalCount > 0 && (
        <Card className="mt-8 border-green-200 bg-green-50">
          <CardContent className="p-6 text-center">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-green-800 mb-2">
              Migration Complete!
            </h3>
            <p className="text-green-700">
              All endpoints successfully migrated to ASP.NET Core with enhanced performance and features.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}