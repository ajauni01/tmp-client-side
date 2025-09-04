"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, RefreshCw, Server } from 'lucide-react';
import { unifiedApi } from '@/lib/unified-api';

export function BackendStatus() {
  const [backendHealth, setBackendHealth] = useState<{
    nodejs: boolean | null;
    dotnet: boolean | null;
  }>({
    nodejs: null,
    dotnet: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [currentBackend, setCurrentBackend] = useState(unifiedApi.getCurrentBackendInfo());

  const checkHealth = async () => {
    setIsLoading(true);
    try {
      const health = await unifiedApi.testBothBackends();
      setBackendHealth(health);
    } catch (error) {
      console.error('Health check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const switchBackend = (type: 'nodejs' | 'dotnet') => {
    unifiedApi.switchBackend(type);
    setCurrentBackend(unifiedApi.getCurrentBackendInfo());
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const getStatusIcon = (status: boolean | null) => {
    if (status === null) return <RefreshCw className="h-4 w-4 animate-spin" />;
    return status ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const getStatusText = (status: boolean | null) => {
    if (status === null) return 'Checking...';
    return status ? 'Healthy' : 'Offline';
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Server className="h-5 w-5" />
          Backend Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {/* Node.js Backend */}
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              {getStatusIcon(backendHealth.nodejs)}
              <div>
                <div className="font-medium">Node.js Express</div>
                <div className="text-sm text-muted-foreground">
                  {getStatusText(backendHealth.nodejs)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {currentBackend.current === 'nodejs' && (
                <Badge variant="default">Active</Badge>
              )}
              <Button
                size="sm"
                variant={currentBackend.current === 'nodejs' ? 'default' : 'outline'}
                onClick={() => switchBackend('nodejs')}
                disabled={backendHealth.nodejs === false}
              >
                Use
              </Button>
            </div>
          </div>

          {/* ASP.NET Core Backend */}
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              {getStatusIcon(backendHealth.dotnet)}
              <div>
                <div className="font-medium">ASP.NET Core</div>
                <div className="text-sm text-muted-foreground">
                  {getStatusText(backendHealth.dotnet)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {currentBackend.current === 'dotnet' && (
                <Badge variant="default">Active</Badge>
              )}
              <Button
                size="sm"
                variant={currentBackend.current === 'dotnet' ? 'default' : 'outline'}
                onClick={() => switchBackend('dotnet')}
                disabled={backendHealth.dotnet === false}
              >
                Use
              </Button>
            </div>
          </div>
        </div>

        <Button
          onClick={checkHealth}
          disabled={isLoading}
          className="w-full"
          variant="outline"
        >
          {isLoading ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Refresh Status
        </Button>

        <div className="text-xs text-muted-foreground text-center">
          Current: {currentBackend.config.name}
        </div>
      </CardContent>
    </Card>
  );
}