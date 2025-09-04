"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowRight, CheckCircle, TestTube, AlertCircle, RotateCcw, TrendingUp } from 'lucide-react';
import { MigrationStrategy, type EndpointConfig } from '@/lib/migration-strategy';

export function EndpointManager() {
  const [endpoints, setEndpoints] = useState<EndpointConfig[]>([]);
  const [progress, setProgress] = useState<any>({});

  useEffect(() => {
    updateData();
  }, []);

  const updateData = () => {
    setEndpoints([...MigrationStrategy.getTestingEndpoints(), ...MigrationStrategy.getMigratedEndpoints(), ...MigrationStrategy.getStableEndpoints()]);
    setProgress(MigrationStrategy.getMigrationProgress());
  };

  const promoteEndpoint = (endpoint: string) => {
    MigrationStrategy.promoteEndpoint(endpoint);
    updateData();
  };

  const rollbackEndpoint = (endpoint: string) => {
    MigrationStrategy.rollbackEndpoint(endpoint);
    updateData();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'testing':
        return <TestTube className="h-4 w-4 text-orange-500" />;
      case 'migrated':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'stable':
        return <AlertCircle className="h-4 w-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'testing':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Testing</Badge>;
      case 'migrated':
        return <Badge variant="default" className="bg-green-100 text-green-800">Migrated</Badge>;
      case 'stable':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">Stable</Badge>;
      default:
        return null;
    }
  };

  const getBackendBadge = (backend: string) => {
    return backend === 'dotnet' ? (
      <Badge className="bg-purple-100 text-purple-800">.NET Core</Badge>
    ) : (
      <Badge variant="outline" className="bg-green-100 text-green-800">Node.js</Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Migration Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Migration Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Progress</span>
              <span>{progress.percentage}%</span>
            </div>
            <Progress value={progress.percentage} className="h-2" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-3 border rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{progress.testing}</div>
              <div className="text-sm text-muted-foreground">Testing</div>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">{progress.migrated}</div>
              <div className="text-sm text-muted-foreground">Migrated</div>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{progress.stable}</div>
              <div className="text-sm text-muted-foreground">Stable</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Endpoint Management */}
      <Card>
        <CardHeader>
          <CardTitle>Endpoint Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="testing" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="testing">Testing ({progress.testing})</TabsTrigger>
              <TabsTrigger value="migrated">Migrated ({progress.migrated})</TabsTrigger>
              <TabsTrigger value="stable">Stable ({progress.stable})</TabsTrigger>
            </TabsList>

            <TabsContent value="testing" className="space-y-4">
              <div className="space-y-3">
                {endpoints.filter(e => e.status === 'testing').map((endpoint) => (
                  <div key={endpoint.endpoint} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(endpoint.status)}
                      <div>
                        <div className="font-medium">{endpoint.endpoint}</div>
                        <div className="text-sm text-muted-foreground">{endpoint.description}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getBackendBadge(endpoint.backend)}
                      {getStatusBadge(endpoint.status)}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => promoteEndpoint(endpoint.endpoint)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <ArrowRight className="h-4 w-4 mr-1" />
                          Promote
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => rollbackEndpoint(endpoint.endpoint)}
                        >
                          <RotateCcw className="h-4 w-4 mr-1" />
                          Rollback
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {endpoints.filter(e => e.status === 'testing').length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No endpoints currently in testing phase
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="migrated" className="space-y-4">
              <div className="space-y-3">
                {endpoints.filter(e => e.status === 'migrated').map((endpoint) => (
                  <div key={endpoint.endpoint} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(endpoint.status)}
                      <div>
                        <div className="font-medium">{endpoint.endpoint}</div>
                        <div className="text-sm text-muted-foreground">{endpoint.description}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getBackendBadge(endpoint.backend)}
                      {getStatusBadge(endpoint.status)}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => promoteEndpoint(endpoint.endpoint)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Stabilize
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => rollbackEndpoint(endpoint.endpoint)}
                        >
                          <RotateCcw className="h-4 w-4 mr-1" />
                          Rollback
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {endpoints.filter(e => e.status === 'migrated').length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No endpoints currently migrated
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="stable" className="space-y-4">
              <div className="space-y-3">
                {endpoints.filter(e => e.status === 'stable').map((endpoint) => (
                  <div key={endpoint.endpoint} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(endpoint.status)}
                      <div>
                        <div className="font-medium">{endpoint.endpoint}</div>
                        <div className="text-sm text-muted-foreground">{endpoint.description}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getBackendBadge(endpoint.backend)}
                      {getStatusBadge(endpoint.status)}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}