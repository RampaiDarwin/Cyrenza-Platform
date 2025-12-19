import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { cyrenzaApi } from '@/services/cyrenzaApi';

interface TestResult {
  test: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  duration?: number;
}

export const APIGatewayTest: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);

  const runAPITests = async () => {
    setIsRunning(true);
    const testResults: TestResult[] = [];

    // Test 1: System Health Check
    try {
      const start = Date.now();
      await cyrenzaApi.getSystemHealth();
      testResults.push({
        test: 'System Health Check',
        status: 'success',
        message: 'API Gateway is healthy and responding',
        duration: Date.now() - start
      });
    } catch (error) {
      testResults.push({
        test: 'System Health Check',
        status: 'error',
        message: error instanceof Error ? error.message : 'Health check failed'
      });
    }

    // Test 2: API Status Check
    try {
      const start = Date.now();
      await cyrenzaApi.getApiStatus();
      testResults.push({
        test: 'API Status Check',
        status: 'success',
        message: 'API endpoints are accessible',
        duration: Date.now() - start
      });
    } catch (error) {
      testResults.push({
        test: 'API Status Check',
        status: 'error',
        message: error instanceof Error ? error.message : 'API status check failed'
      });
    }

    // Test 3: AI Employees Endpoint
    try {
      const start = Date.now();
      await cyrenzaApi.getAIEmployees();
      testResults.push({
        test: 'AI Employees Endpoint',
        status: 'success',
        message: 'Successfully connected to AI Employees service',
        duration: Date.now() - start
      });
    } catch (error) {
      testResults.push({
        test: 'AI Employees Endpoint',
        status: 'error',
        message: error instanceof Error ? error.message : 'AI Employees endpoint failed'
      });
    }

    // Test 4: Legacy API Service
    try {
      const start = Date.now();
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.cyrenza.com/api/v1'}/auth/me`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok || response.status === 401) {
        // 401 is expected without auth token, but shows endpoint is working
        testResults.push({
          test: 'Legacy API Service',
          status: 'success',
          message: 'Legacy API endpoints accessible through gateway',
          duration: Date.now() - start
        });
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      testResults.push({
        test: 'Legacy API Service',
        status: 'error',
        message: error instanceof Error ? error.message : 'Legacy API service failed'
      });
    }

    setResults(testResults);
    setIsRunning(false);
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: TestResult['status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'success':
        return <Badge variant="default" className="bg-green-500">Success</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Cyrenza API Gateway Connection Test
        </CardTitle>
        <CardDescription>
          Test connectivity to the Cyrenza Backend at:{' '}
          <code className="text-sm bg-gray-100 px-1 rounded">
            https://api.cyrenza.com
          </code>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={runAPITests} 
          disabled={isRunning}
          className="w-full"
        >
          {isRunning ? 'Running Tests...' : 'Test API Gateway Connection'}
        </Button>

        {results.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">Test Results:</h3>
            {results.map((result, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(result.status)}
                  <div>
                    <div className="font-medium text-sm">{result.test}</div>
                    <div className="text-xs text-gray-600">{result.message}</div>
                    {result.duration && (
                      <div className="text-xs text-gray-500">{result.duration}ms</div>
                    )}
                  </div>
                </div>
                {getStatusBadge(result.status)}
              </div>
            ))}
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>Configuration Details:</strong></p>
          <p>• API Base URL: {import.meta.env.VITE_API_URL || 'https://api.cyrenza.com/api/v1'}</p>
          <p>• WebSocket URL: {import.meta.env.VITE_WS_URL || 'wss://api.cyrenza.com/ws'}</p>
          <p>• Demo Mode: {import.meta.env.VITE_NODE_ENV === 'development' ? 'Disabled' : 'Production'}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default APIGatewayTest;
