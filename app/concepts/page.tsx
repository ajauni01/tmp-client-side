"use client";

import { useState, useEffect } from "react";
import NavBar from "@/components/navbar/NavBar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Edit3, Trash2, ArrowRight, Plus, BarChart3, TrendingUp, Download } from "lucide-react";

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
  conceptId: number;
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
  const [marketAnalyses, setMarketAnalyses] = useState<Record<number, MarketAnalysis>>({});
  const [analyzingIds, setAnalyzingIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const loadConcepts = async () => {
      try {
        const response = await fetch('/api/concepts', {
          cache: 'no-cache',
          headers: {
            'Cache-Control': 'no-cache'
          }
        });
        if (response.ok) {
          const data = await response.json();
          console.log('Loaded concepts:', data);
          setConcepts(data);
        } else {
          console.error('Failed to load concepts:', response.status);
        }
      } catch (error) {
        console.error('Error loading concepts:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadConcepts();
  }, []);

  const moveToValidation = async (concept: Concept) => {
    if (movingToValidation.has(concept.id)) return;

    setMovingToValidation(prev => new Set([...prev, concept.id]));

    try {
      const response = await fetch(`/api/concepts/${concept.id}/move-to-validation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conceptId: concept.id,
          includeEvangelists: true
        })
      });

      if (response.ok) {
        const validation = await response.json();
        console.log('Concept moved to validation:', validation);
        
        // Remove concept from list
        setConcepts(prev => prev.filter(c => c.id !== concept.id));
        
        // Redirect to validation page with evangelist functionality
        window.location.href = `/validation?id=${validation.id}&directToEvangelists=true`;
      } else {
        console.error('Failed to move concept to validation:', response.status);
      }
    } catch (error) {
      console.error('Error moving concept to validation:', error);
    } finally {
      setMovingToValidation(prev => {
        const newSet = new Set(prev);
        newSet.delete(concept.id);
        return newSet;
      });
    }
  };

  const deleteConcept = async (conceptId: number) => {
    if (window.confirm('Are you sure you want to delete this concept?')) {
      try {
        const response = await fetch(`/api/concepts/${conceptId}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          setConcepts(prev => prev.filter(c => c.id !== conceptId));
        } else {
          console.error('Failed to delete concept:', response.status);
        }
      } catch (error) {
        console.error('Error deleting concept:', error);
      }
    }
  };

  const handleMarketAnalysis = async (concept: Concept) => {
    if (analyzingIds.has(concept.id)) return;

    setAnalyzingIds(prev => new Set([...prev, concept.id]));

    try {
      const response = await fetch(`/api/market-analysis/concept/${concept.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conceptName: concept.name,
          conceptDescription: concept.description,
          problemStatement: concept.problemStatement,
          domain: concept.domain,
          // Request comprehensive research
          includeRedditResearch: true,
          includeWebResearch: true,
          includeComplaintAnalysis: true,
          includeMarketFeasibility: true
        })
      });

      if (response.ok) {
        const analysisData = await response.json();
        console.log('Market analysis completed:', analysisData);
        
        const marketAnalysis: MarketAnalysis = {
          conceptId: concept.id,
          summary: analysisData.summary || '',
          technicalFeasibility: analysisData.technicalFeasibility || '',
          marketOutlook: analysisData.marketOutlook || '',
          recommendation: analysisData.recommendation || '',
          scores: analysisData.scores || {
            problemUrgency: 0,
            marketOpportunity: 0,
            technicalFeasibility: 0,
            founderFit: 0,
            overallScore: 0
          },
          keyFindings: analysisData.keyFindings || [],
          analysisDate: new Date().toISOString()
        };

        setMarketAnalyses(prev => ({
          ...prev,
          [concept.id]: marketAnalysis
        }));
      } else {
        const errorText = await response.text();
        console.error('Market analysis failed:', errorText);
        alert('Market analysis failed. Please try again.');
      }
    } catch (error) {
      console.error('Error during market analysis:', error);
      alert('Error during market analysis. Please try again.');
    } finally {
      setAnalyzingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(concept.id);
        return newSet;
      });
    }
  };

  const downloadReport = async (concept: Concept) => {
    try {
      const response = await fetch(`/api/market-analysis/concept/${concept.id}/report`, {
        method: 'GET',
        headers: {
          'Accept': 'application/octet-stream',
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `${concept.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_market_analysis_report.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        console.error('Failed to download report:', response.status);
        alert('Failed to download report. Please try again.');
      }
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Error downloading report. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <NavBar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Concept Phase</h1>
          <p className="text-purple-200 text-lg">
            Develop and refine your startup ideas before moving to validation
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Loading State */}
          {isLoading && (
            <>
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}

          {/* Empty State */}
          {!isLoading && concepts.length === 0 && (
            <Card className="col-span-full">
              <CardContent className="text-center py-12">
                <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No concepts yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start by moving problems from your problems page to begin concept development
                </p>
                <Button onClick={() => window.location.href = '/problems'}>
                  <Plus className="h-4 w-4 mr-2" />
                  Explore Problems
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Concept Cards */}
          {concepts.map((concept) => (
            <Card key={concept.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{concept.name}</CardTitle>
                    {concept.description && (
                      <CardDescription className="text-sm">
                        {concept.description.length > 100 
                          ? `${concept.description.substring(0, 100)}...` 
                          : concept.description}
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
                      onClick={() => deleteConcept(concept.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {concept.problemStatement && (
                    <div className="flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Problem</p>
                        <p className="text-sm">
                          {concept.problemStatement.length > 80 
                            ? `${concept.problemStatement.substring(0, 80)}...` 
                            : concept.problemStatement}
                        </p>
                      </div>
                    </div>
                  )}

                  {concept.domain && (
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {concept.domain}
                      </Badge>
                    </div>
                  )}

                  {/* Market Analysis Results */}
                  {marketAnalyses[concept.id] && (
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">Market Analysis Complete</span>
                      </div>
                      <div className="text-xs text-blue-700 mb-2">
                        Overall Score: {marketAnalyses[concept.id].scores.overallScore}/10
                      </div>
                      <p className="text-xs text-blue-700 line-clamp-2">
                        {marketAnalyses[concept.id].summary}
                      </p>
                      {marketAnalyses[concept.id].keyFindings.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-blue-800">Key Findings:</p>
                          <ul className="text-xs text-blue-700 list-disc list-inside">
                            {marketAnalyses[concept.id].keyFindings.slice(0, 2).map((finding, idx) => (
                              <li key={idx} className="line-clamp-1">{finding}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-3">
                        <div className="text-xs text-blue-600">
                          Analysis: {new Date(marketAnalyses[concept.id].analysisDate).toLocaleDateString()}
                        </div>
                        <button
                          onClick={() => downloadReport(concept)}
                          className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                        >
                          <Download className="h-3 w-3" />
                          Download Report
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-xs text-muted-foreground">
                      Created {new Date(concept.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleMarketAnalysis(concept)}
                        disabled={analyzingIds.has(concept.id)}
                        className="text-xs"
                      >
                        {analyzingIds.has(concept.id) ? (
                          'Analyzing...'
                        ) : (
                          <>
                            <BarChart3 className="h-3 w-3 mr-1" />
                            Market Analyze
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => moveToValidation(concept)}
                        disabled={movingToValidation.has(concept.id)}
                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-xs"
                      >
                        {movingToValidation.has(concept.id) ? (
                          'Moving...'
                        ) : (
                          <>
                            <ArrowRight className="h-3 w-3 mr-1" />
                            Move to Validation
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}