"use client";

import { useState, useEffect } from "react";
import NavBar from "@/components/navbar/NavBar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Target, Users, DollarSign, Edit3, Trash2, TrendingUp, Download, BarChart3, CheckCircle, AlertTriangle, Clock, Plus } from "lucide-react";

interface Concept {
  id: number;
  userId: number;
  name: string;
  description?: string;
  domain?: string;
  problemStatement?: string;
  problemId?: number;
  createdAt: string;
  updatedAt: string;
}

interface MarketAnalysisScores {
  problemUrgency: number;
  marketOpportunity: number;
  technicalFeasibility: number;
  founderFit: number;
  overallScore: number;
}

interface MarketAnalysis {
  validationId: number;
  summary: string;
  technicalFeasibility: string;
  marketOutlook: string;
  recommendation: string;
  scores: MarketAnalysisScores;
  keyFindings: string[];
  analysisDate: string;
}

export default function ConceptsPage() {
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [movingToValidation, setMovingToValidation] = useState<Set<number>>(new Set());

  useEffect(() => {
    const loadValidations = async () => {
      try {
        const response = await fetch('/api/validations', {
          cache: 'no-cache',
          headers: {
            'Cache-Control': 'no-cache'
          }
        });
        if (response.ok) {
          const data = await response.json();
          console.log('Loaded validations:', data);
          setValidations(data);

          // Load existing market analyses from the backend data
          const existingAnalyses: Record<number, MarketAnalysis> = {};
          data.forEach((validation: any) => {
            console.log('Checking validation for market analysis:', validation.id, validation.marketAnalysis);
            if (validation.marketAnalysis) {
              try {
                const parsedAnalysis = JSON.parse(validation.marketAnalysis);
                existingAnalyses[validation.id] = {
                  validationId: validation.id,
                  summary: parsedAnalysis.summary || '',
                  technicalFeasibility: parsedAnalysis.technicalFeasibility || '',
                  marketOutlook: parsedAnalysis.marketOutlook || '',
                  recommendation: parsedAnalysis.recommendation || '',
                  scores: parsedAnalysis.scores || {
                    problemUrgency: 0,
                    marketOpportunity: 0,
                    technicalFeasibility: 0,
                    founderFit: 0,
                    overallScore: 0
                  },
                  keyFindings: parsedAnalysis.keyFindings || [],
                  analysisDate: validation.updatedAt
                };
              } catch (error) {
                console.error('Error parsing market analysis for validation', validation.id, error);
              }
            }
          });
          
          setMarketAnalyses(existingAnalyses);
          console.log('Loaded existing market analyses:', existingAnalyses);
        } else {
          console.error('Failed to load validations:', response.status);
        }
      } catch (error) {
        console.error('Error loading validations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadValidations();
  }, []);

  const handleMarketAnalysis = async (validation: Validation) => {
    if (analyzingIds.has(validation.id)) return;

    setAnalyzingIds(prev => new Set([...prev, validation.id]));

    try {
      const response = await fetch(`/api/market-analysis/${validation.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          problemDescription: validation.problemStatement || validation.description || validation.name,
          domain: validation.targetMarket || 'Technology'
        })
      });

      if (response.ok) {
        const analysis = await response.json();
        setMarketAnalyses(prev => ({
          ...prev,
          [validation.id]: analysis
        }));
      } else {
        console.error('Failed to analyze market:', response.status);
        // Check if the analysis was actually completed despite the error
        // by reloading the validations to get the updated market analysis
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    } catch (error) {
      console.error('Error analyzing market:', error);
    } finally {
      setAnalyzingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(validation.id);
        return newSet;
      });
    }
  };

  const handleDownloadReport = async (validationId: number) => {
    try {
      const response = await fetch(`/api/market-analysis/${validationId}/report`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `market-analysis-${validationId}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    if (score >= 4) return 'text-orange-600';
    return 'text-red-600';
  };

  const getRecommendationLabel = (score: number) => {
    if (score >= 8) return 'Worth Pursuing';
    if (score >= 6) return 'Promising';
    if (score >= 4) return 'Risky';
    return 'Not Worth';
  };

  // Reload validations when the page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        const loadValidations = async () => {
          try {
            const response = await fetch('/api/validations', {
              cache: 'no-cache',
              headers: {
                'Cache-Control': 'no-cache'
              }
            });
            if (response.ok) {
              const data = await response.json();
              setValidations(data);
            }
          } catch (error) {
            console.error('Error reloading validations:', error);
          }
        };
        loadValidations();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const deleteValidation = async (id: number) => {
    try {
      const response = await fetch(`/api/validation/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setValidations(prev => prev.filter(v => v.id !== id));
      }
    } catch (error) {
      console.error('Error deleting validation:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      <NavBar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Concept Validation
          </h1>
          <p className="text-lg text-muted-foreground">
            Validate your startup ideas with structured frameworks
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Loading State */}
          {isLoading && (
            <Card>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Validation Concepts */}
          {validations.map((validation) => (
            <Card key={validation.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{validation.name}</CardTitle>
                    {validation.description && (
                      <CardDescription className="text-sm">
                        {validation.description.length > 100 
                          ? `${validation.description.substring(0, 100)}...` 
                          : validation.description}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="ghost" size="sm">
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => deleteValidation(validation.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {validation.problemStatement && (
                    <div className="flex items-start gap-2">
                      <Target className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">Problem</p>
                        <p className="text-xs text-muted-foreground">
                          {validation.problemStatement.length > 80 
                            ? `${validation.problemStatement.substring(0, 80)}...` 
                            : validation.problemStatement}
                        </p>
                      </div>
                    </div>
                  )}

                  {validation.targetMarket && (
                    <div className="flex items-start gap-2">
                      <Users className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">Target Market</p>
                        <p className="text-xs text-muted-foreground">
                          {validation.targetMarket.length > 80 
                            ? `${validation.targetMarket.substring(0, 80)}...` 
                            : validation.targetMarket}
                        </p>
                      </div>
                    </div>
                  )}

                  {(validation.valueProp || validation.valueProposition) && (
                    <div className="flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-yellow-500 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">Value Prop</p>
                        <p className="text-xs text-muted-foreground">
                          {(validation.valueProp || validation.valueProposition || "").length > 80 
                            ? `${(validation.valueProp || validation.valueProposition || "").substring(0, 80)}...` 
                            : (validation.valueProp || validation.valueProposition)}
                        </p>
                      </div>
                    </div>
                  )}

                  {validation.businessModel && (
                    <div className="flex items-start gap-2">
                      <DollarSign className="h-4 w-4 text-purple-500 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">Business Model</p>
                        <p className="text-xs text-muted-foreground">
                          {validation.businessModel.length > 80 
                            ? `${validation.businessModel.substring(0, 80)}...` 
                            : validation.businessModel}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Market Analysis Section */}
                  <div className="pt-3 border-t space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium">Market Analysis</h4>
                      <Button
                        size="sm"
                        variant={marketAnalyses[validation.id] ? "outline" : "default"}
                        onClick={() => handleMarketAnalysis(validation)}
                        disabled={analyzingIds.has(validation.id)}
                        className="text-xs h-7"
                      >
                        {analyzingIds.has(validation.id) ? (
                          <>
                            <Clock className="h-3 w-3 mr-1 animate-spin" />
                            Analyzing...
                          </>
                        ) : marketAnalyses[validation.id] ? (
                          <>
                            <BarChart3 className="h-3 w-3 mr-1" />
                            Re-analyze
                          </>
                        ) : (
                          <>
                            <TrendingUp className="h-3 w-3 mr-1" />
                            Analyze Market
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Market Analysis Results */}
                    {marketAnalyses[validation.id] && (
                      <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
                        {/* Overall Score */}
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Recommendation:</span>
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={marketAnalyses[validation.id].scores.overallScore >= 6 ? "default" : "destructive"}
                              className="text-xs"
                            >
                              {getRecommendationLabel(marketAnalyses[validation.id].scores.overallScore)}
                            </Badge>
                            <span className={`text-sm font-bold ${getScoreColor(marketAnalyses[validation.id].scores.overallScore)}`}>
                              {marketAnalyses[validation.id].scores.overallScore.toFixed(1)}/10
                            </span>
                          </div>
                        </div>

                        {/* Key Scores */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex justify-between">
                            <span>Problem Urgency:</span>
                            <span className="font-medium">{marketAnalyses[validation.id].scores.problemUrgency}/10</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Market Opportunity:</span>
                            <span className="font-medium">{marketAnalyses[validation.id].scores.marketOpportunity}/10</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Tech Feasibility:</span>
                            <span className="font-medium">{marketAnalyses[validation.id].scores.technicalFeasibility}/10</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Founder Fit:</span>
                            <span className="font-medium">{marketAnalyses[validation.id].scores.founderFit}/10</span>
                          </div>
                        </div>

                        {/* Summary */}
                        <div className="space-y-1">
                          <p className="text-xs font-medium">Summary:</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {marketAnalyses[validation.id].summary.length > 120 
                              ? `${marketAnalyses[validation.id].summary.substring(0, 120)}...` 
                              : marketAnalyses[validation.id].summary}
                          </p>
                        </div>

                        {/* Key Findings */}
                        {marketAnalyses[validation.id].keyFindings.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium">Key Findings:</p>
                            <ul className="text-xs text-muted-foreground space-y-1">
                              {marketAnalyses[validation.id].keyFindings.slice(0, 2).map((finding, index) => (
                                <li key={index} className="flex items-start gap-1">
                                  <span className="text-primary mt-0.5">•</span>
                                  <span>{finding}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Download Report Button */}
                        <div className="pt-2 border-t border-muted/50">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadReport(validation.id)}
                            className="w-full h-7 text-xs"
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Download Report
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="pt-2">
                      <Badge variant="secondary" className="text-xs">
                        Created {new Date(validation.createdAt).toLocaleDateString()}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Empty State */}
          {!isLoading && validations.length === 0 && (
            <Card className="col-span-full">
              <CardContent className="text-center py-12">
                <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No concepts yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start by moving problems from your problems page to begin validation
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Concept
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}