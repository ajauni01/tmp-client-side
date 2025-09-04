'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  Users, 
  Zap, 
  Target, 
  CheckCircle, 
  AlertCircle, 
  BarChart3,
  Lightbulb,
  Clock
} from 'lucide-react';

interface DisruptionQuestion {
  id: number;
  category: string;
  question: string;
  purpose: string;
  analysisType: string;
}

interface DisruptionAnalysis {
  disruptionType: string;
  disruptionScore: number;
  nonConsumptionEvidence: string[];
  overservedCustomerIndicators: string[];
  simplicityPreferences: {
    willingToTradeFeatures: boolean;
    preferredSimplifications: string[];
    costVsComplexityTolerance: string;
  };
  accessibilityBarriers: string[];
  mvpFeasibilityAssessment: {
    minimumViableFeatures: string[];
    marketReadiness: string;
    resourceRequirements: string;
    timeToMarket: string;
  };
  keyInsights: string[];
  recommendations: string[];
}

interface DisruptionFrameworkPanelProps {
  validationId: number;
  problemStatement: string;
  onAnalysisComplete?: (analysis: DisruptionAnalysis) => void;
}

export default function DisruptionFrameworkPanel({ 
  validationId, 
  problemStatement, 
  onAnalysisComplete 
}: DisruptionFrameworkPanelProps) {
  const [questions, setQuestions] = useState<DisruptionQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<DisruptionAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState('questions');

  useEffect(() => {
    fetchDisruptionQuestions();
  }, []);

  const fetchDisruptionQuestions = async () => {
    try {
      const response = await fetch('/api/disruption-framework/questions');
      if (response.ok) {
        const data = await response.json();
        setQuestions(data);
      }
    } catch (error) {
      console.error('Error fetching disruption questions:', error);
    }
  };

  const getDisruptionTypeColor = (type: string) => {
    switch (type) {
      case 'New-market':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'Low-end':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Sustaining':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getReadinessColor = (readiness: string) => {
    switch (readiness) {
      case 'high':
        return 'text-green-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const categorizedQuestions = questions.reduce((acc, question) => {
    if (!acc[question.category]) {
      acc[question.category] = [];
    }
    acc[question.category].push(question);
    return acc;
  }, {} as Record<string, DisruptionQuestion[]>);

  const categoryIcons = {
    'Non-consumption Analysis': <Users className="w-5 h-5" />,
    'Overserved Customer Analysis': <Target className="w-5 h-5" />,
    'Solution Simplicity': <Zap className="w-5 h-5" />,
    'Market Timing': <Clock className="w-5 h-5" />,
    'Competitive Analysis': <BarChart3 className="w-5 h-5" />,
    'MVP Validation': <CheckCircle className="w-5 h-5" />
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Clayton Christensen Disruption Framework
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Lightbulb className="w-4 h-4" />
            <AlertDescription>
              These questions help validate your problem through the lens of disruption theory, 
              identifying potential for new-market or low-end disruption and MVP feasibility.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="questions">Framework Questions</TabsTrigger>
          <TabsTrigger value="analysis">Analysis Results</TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="space-y-4">
          <div className="grid gap-4">
            {Object.entries(categorizedQuestions).map(([category, categoryQuestions]) => (
              <Card key={category}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {categoryIcons[category] || <AlertCircle className="w-5 h-5" />}
                    {category}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {categoryQuestions.map((question) => (
                    <div key={question.id} className="border-l-4 border-blue-200 pl-4">
                      <p className="font-medium text-gray-900 mb-1">
                        {question.question}
                      </p>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Purpose:</strong> {question.purpose}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {question.analysisType}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          {analysis ? (
            <div className="space-y-4">
              {/* Disruption Type & Score */}
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Disruption Type</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Badge className={`${getDisruptionTypeColor(analysis.disruptionType)} text-lg py-2 px-4`}>
                      {analysis.disruptionType}
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Disruption Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <span className={`text-2xl font-bold ${getScoreColor(analysis.disruptionScore)}`}>
                        {analysis.disruptionScore.toFixed(1)}/10
                      </span>
                      <Progress value={analysis.disruptionScore * 10} className="flex-1" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* MVP Feasibility */}
              <Card>
                <CardHeader>
                  <CardTitle>MVP Feasibility Assessment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-semibold mb-2">Market Readiness</h4>
                      <Badge className={`${getReadinessColor(analysis.mvpFeasibilityAssessment.marketReadiness)} capitalize`}>
                        {analysis.mvpFeasibilityAssessment.marketReadiness}
                      </Badge>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Resource Requirements</h4>
                      <span className="text-sm text-gray-600 capitalize">
                        {analysis.mvpFeasibilityAssessment.resourceRequirements}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Time to Market</h4>
                      <span className="text-sm text-gray-600 capitalize">
                        {analysis.mvpFeasibilityAssessment.timeToMarket}
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Minimum Viable Features</h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.mvpFeasibilityAssessment.minimumViableFeatures.map((feature, index) => (
                        <Badge key={index} variant="secondary">{feature}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Key Insights */}
              <Card>
                <CardHeader>
                  <CardTitle>Key Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {analysis.keyInsights.map((insight, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{insight}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {analysis.recommendations.map((recommendation, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{recommendation}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Detailed Analysis */}
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Non-consumption Evidence</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1">
                      {analysis.nonConsumptionEvidence.map((evidence, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></span>
                          {evidence}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Accessibility Barriers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1">
                      {analysis.accessibilityBarriers.map((barrier, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full mt-1.5 flex-shrink-0"></span>
                          {barrier}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Analysis Available</h3>
                <p className="text-gray-600 mb-4">
                  Complete evangelist interviews to generate disruption framework analysis
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}