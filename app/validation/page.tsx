"use client";

import { useState, useEffect } from "react";
import NavBar from "@/components/navbar/NavBar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, CheckCircle, Clock, AlertCircle, Target, TrendingUp, Users, Trash2, MessageCircle, ExternalLink, BarChart3, Copy, User, Calendar, Star } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import EvangelistManagementModal from "@/components/evangelist/EvangelistManagementModal";
import DisruptionFrameworkPanel from "@/components/disruption/DisruptionFrameworkPanel";

interface Validation {
  id: number;
  userId: string;
  name: string;
  description?: string;
  targetMarket?: string;
  painPoints?: string;
  valueProp?: string;
  uniqueness?: string;
  solution?: string;
  businessModel?: string;
  targetCustomer?: string;
  problemStatement?: string;
  valueProposition?: string;
  competitiveAdvantage?: string;
  overallValidationScore?: number;
  evangelistsInterviewed?: number;
  percentReportingProblem?: number;
  percentInterestedSolution?: number;
  disruptionTypeAssessment?: string;
  overallRecommendation?: string;
  validationStatus?: string;
  createdAt: string;
  updatedAt: string;
}

interface EvangelistFeedback {
  id: number;
  evangelistName: string;
  evangelistEmail?: string;
  createdAt: string;
  validationScore?: number;
  autoTag?: string;
  gptRecommendation?: string;
  validationStrength?: string;
  problemSeverityScore?: number;
  disruptionType?: string;
  gptInsightSummary?: string;
  chatTranscript?: string;
  sessionStatus: string;
  sessionToken: string;
}

interface ValidationScore {
  overallValidationScore: number;
  evangelistsInterviewed: number;
  percentReportingProblem: number;
  percentInterestedSolution: number;
  disruptionType: string;
  overallRecommendation: string;
  validationStatus: string;
}

export default function ValidationPage() {
  const [validations, setValidations] = useState<Validation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedValidation, setSelectedValidation] = useState<Validation | null>(null);
  const [isEvangelistModalOpen, setIsEvangelistModalOpen] = useState(false);
  const [showDisruptionPanel, setShowDisruptionPanel] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [validationToDelete, setValidationToDelete] = useState<Validation | null>(null);
  
  // Evangelist interview states
  const [showCreateInterviewDialog, setShowCreateInterviewDialog] = useState(false);
  const [evangelistName, setEvangelistName] = useState("");
  const [evangelistEmail, setEvangelistEmail] = useState("");
  const [isCreatingInterview, setIsCreatingInterview] = useState(false);
  const [evangelistFeedbacks, setEvangelistFeedbacks] = useState<Record<number, EvangelistFeedback[]>>({});
  const [validationScores, setValidationScores] = useState<Record<number, ValidationScore>>({});
  const [showInsightsDialog, setShowInsightsDialog] = useState(false);
  const [selectedInsights, setSelectedInsights] = useState<EvangelistFeedback[]>([]);
  const [showValidationScore, setShowValidationScore] = useState(false);
  const [showInterviewLinkDialog, setShowInterviewLinkDialog] = useState(false);
  const [createdInterviewLink, setCreatedInterviewLink] = useState("");
  const [interviewLinks, setInterviewLinks] = useState<Record<number, string>>({});
  const [showConversationModal, setShowConversationModal] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<EvangelistFeedback | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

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
          
          // Filter out validations that have been moved to MVP
          const activeValidations = [];
          for (const validation of data) {
            try {
              const mvpCheckResponse = await fetch(`/api/mvp/check/${validation.id}`, {
                credentials: 'include'
              });
              if (mvpCheckResponse.ok) {
                const mvpExists = await mvpCheckResponse.json();
                if (!mvpExists) {
                  activeValidations.push(validation);
                }
              } else {
                // If we can't check MVP status, include the validation
                activeValidations.push(validation);
              }
            } catch (error) {
              // If there's an error checking MVP status, include the validation
              activeValidations.push(validation);
            }
          }
          
          setValidations(activeValidations);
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

  // Load evangelist feedbacks for all validations
  useEffect(() => {
    if (validations.length > 0) {
      loadAllEvangelistFeedbacks();
    }
  }, [validations]);

  const loadAllEvangelistFeedbacks = async () => {
    try {
      const feedbackPromises = validations.map(async (validation) => {
        const response = await fetch(`/api/EvangelistChat/validation/${validation.id}/feedback`, {
          credentials: 'include'
        });
        if (response.ok) {
          const feedbacks = await response.json();
          return { validationId: validation.id, feedbacks };
        }
        return { validationId: validation.id, feedbacks: [] };
      });

      const results = await Promise.all(feedbackPromises);
      const feedbackMap: Record<number, EvangelistFeedback[]> = {};
      results.forEach(result => {
        feedbackMap[result.validationId] = result.feedbacks;
      });
      setEvangelistFeedbacks(feedbackMap);
    } catch (error) {
      console.error("Error loading evangelist feedbacks:", error);
    }
  };

  const createInterviewLink = async (validation: Validation) => {
    setIsCreatingInterview(true);
    try {
      const response = await fetch(`/api/EvangelistChat/validation/${validation.id}/create-interview-link`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify({
          evangelistName: evangelistName.trim() || undefined,
          evangelistEmail: evangelistEmail.trim() || undefined,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        
        // Copy link to clipboard
        await navigator.clipboard.writeText(result.interviewLink);
        
        // Reset form
        setEvangelistName("");
        setEvangelistEmail("");
        setShowCreateInterviewDialog(false);
        setSelectedValidation(null);
        
        // Store the created link for the validation
        setInterviewLinks(prev => ({
          ...prev,
          [validation.id]: result.interviewLink
        }));
        setCreatedInterviewLink(result.interviewLink);
        setShowInterviewLinkDialog(true);
        
        alert(`Interview link created and copied to clipboard!\n\nLink: ${result.interviewLink}`);
        
        // Refresh evangelist feedbacks
        loadAllEvangelistFeedbacks();
      } else {
        console.error("Failed to create interview link:", response.status);
        alert("Failed to create interview link. Please try again.");
      }
    } catch (error) {
      console.error("Error creating interview link:", error);
      alert("Error creating interview link. Please try again.");
    } finally {
      setIsCreatingInterview(false);
    }
  };

  const generateValidationScore = async (validation: Validation) => {
    try {
      const response = await fetch(`/api/EvangelistChat/validation/${validation.id}/generate-score`, {
        method: "POST",
        credentials: 'include',
      });

      if (response.ok) {
        const score = await response.json();
        setValidationScores(prev => ({
          ...prev,
          [validation.id]: score
        }));
        
        // Update the validation in the list
        setValidations(prev => prev.map(v => 
          v.id === validation.id 
            ? { 
                ...v, 
                overallValidationScore: score.overallValidationScore,
                evangelistsInterviewed: score.evangelistsInterviewed,
                overallRecommendation: score.overallRecommendation,
                validationStatus: score.validationStatus
              }
            : v
        ));
      } else {
        console.error("Failed to generate validation score:", response.status);
        alert("Failed to generate validation score. Please try again.");
      }
    } catch (error) {
      console.error("Error generating validation score:", error);
      alert("Error generating validation score. Please try again.");
    }
  };

  const viewInsights = (validation: Validation) => {
    const insights = evangelistFeedbacks[validation.id] || [];
    setSelectedInsights(insights);
    setShowInsightsDialog(true);
  };

  const refreshInsights = async (validation: Validation) => {
    setIsRefreshing(true);
    try {
      // Reload evangelist feedbacks for this specific validation
      const response = await fetch(`/api/EvangelistChat/validation/${validation.id}/feedback`, {
        credentials: 'include',
      });
      
      if (response.ok) {
        const feedbacks = await response.json();
        setEvangelistFeedbacks(prev => ({
          ...prev,
          [validation.id]: feedbacks
        }));
        
        // If insights dialog is open, update it
        if (showInsightsDialog) {
          setSelectedInsights(feedbacks);
        }
        
        // Also regenerate validation scores if feedbacks were updated
        await generateValidationScore(validation);
        
        alert("Insights refreshed successfully!");
      } else {
        console.error("Failed to refresh insights:", response.status);
        alert("Failed to refresh insights. Please try again.");
      }
    } catch (error) {
      console.error("Error refreshing insights:", error);
      alert("Error refreshing insights. Please try again.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const proceedToMvp = async (validation: Validation) => {
    try {
      const response = await fetch(`/api/mvp/from-validation/${validation.id}`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        const mvp = await response.json();
        alert(`Successfully moved "${validation.name}" to MVP development!\n\nYou can now access it in the MVP section.`);
        
        // Remove this validation from the list since it's been moved to MVP
        setValidations(prev => prev.filter(v => v.id !== validation.id));
        
        // Navigate to MVP page
        window.location.href = '/mvp';
      } else {
        console.error('Failed to create MVP:', response.status);
        alert('Failed to move to MVP development. Please try again.');
      }
    } catch (error) {
      console.error('Error creating MVP:', error);
      alert('Error creating MVP. Please try again.');
    }
  };

  const refineProblem = (validation: Validation) => {
    // Navigate to concepts page to edit the problem
    window.location.href = '/concepts';
  };

  const discardProblem = async (validation: Validation) => {
    const confirmed = confirm(`Are you sure you want to discard this validation?\n\n"${validation.name}"\n\nThis action cannot be undone.`);
    
    if (confirmed) {
      try {
        const response = await fetch(`/api/validations/${validation.id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setValidations(prev => prev.filter(v => v.id !== validation.id));
          alert("Problem discarded successfully.");
        } else {
          console.error('Failed to discard problem:', response.status);
          alert('Failed to discard problem. Please try again.');
        }
      } catch (error) {
        console.error('Error discarding problem:', error);
        alert('Error discarding problem. Please try again.');
      }
    }
  };

  const copyInterviewLink = (validation: Validation) => {
    // Check if we already have an interview link for this validation
    if (interviewLinks[validation.id]) {
      // Copy existing link to clipboard
      navigator.clipboard.writeText(interviewLinks[validation.id]);
      alert("Interview link copied to clipboard!");
      return;
    }
    
    // If no link exists, show dialog to create one
    setSelectedValidation(validation);
    setShowCreateInterviewDialog(true);
  };

  const getValidationProgress = (validation: Validation) => {
    const fields = [
      validation.problemStatement,
      validation.targetCustomer,
      validation.valueProposition,
      validation.solution,
      validation.businessModel,
      validation.competitiveAdvantage
    ];
    const filledFields = fields.filter(field => field && field.trim() !== '').length;
    return Math.round((filledFields / fields.length) * 100);
  };

  const getValidationStatus = (progress: number) => {
    if (progress >= 80) return { status: 'complete', icon: CheckCircle, color: 'text-green-500' };
    if (progress >= 50) return { status: 'in-progress', icon: Clock, color: 'text-yellow-500' };
    return { status: 'needs-work', icon: AlertCircle, color: 'text-red-500' };
  };

  const handleDeleteValidation = async (validationId: number) => {
    try {
      const response = await fetch(`/api/validations/${validationId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove the validation from the local state
        setValidations(prev => prev.filter(v => v.id !== validationId));
        setDeleteConfirmOpen(false);
        setValidationToDelete(null);
      } else {
        console.error('Failed to delete validation:', response.status);
        alert('Failed to delete validation. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting validation:', error);
      alert('Error deleting validation. Please try again.');
    }
  };

  const confirmDelete = (validation: Validation) => {
    setValidationToDelete(validation);
    setDeleteConfirmOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">


          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="h-4 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded w-5/6"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : validations.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Target className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-semibold mb-2">No Validations Yet</h2>
                <p className="text-muted-foreground mb-6">
                  Start validating your concepts by moving them from the Concept Phase to begin structured validation.
                </p>
                <Button onClick={() => window.location.href = '/concepts'}>
                  <Plus className="w-4 h-4 mr-2" />
                  Go to Concepts
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {validations.map((validation) => {
                const progress = getValidationProgress(validation);
                const { status, icon: StatusIcon, color } = getValidationStatus(progress);

                return (
                  <Card key={validation.id} className="hover:shadow-lg transition-shadow duration-200">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2 line-clamp-2">
                            {validation.name}
                          </CardTitle>
                          <CardDescription className="line-clamp-2">
                            {validation.description || "No description provided"}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`w-5 h-5 ${color}`} />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              confirmDelete(validation);
                            }}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Progress Bar */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Completion</span>
                            <span className="font-medium">{progress}%</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>

                        {/* Key Information */}
                        <div className="space-y-2">
                          {validation.problemStatement && (
                            <div className="text-sm">
                              <span className="font-medium text-muted-foreground">Problem: </span>
                              <span className="line-clamp-2">{validation.problemStatement}</span>
                            </div>
                          )}
                          {validation.targetCustomer && (
                            <div className="text-sm">
                              <span className="font-medium text-muted-foreground">Target: </span>
                              <span className="line-clamp-1">{validation.targetCustomer}</span>
                            </div>
                          )}
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center justify-between">
                          <Badge variant={status === 'complete' ? 'default' : status === 'in-progress' ? 'secondary' : 'destructive'}>
                            {status === 'complete' ? 'Ready for Testing' : status === 'in-progress' ? 'In Progress' : 'Needs Work'}
                          </Badge>
                        </div>
                        
                        {/* Validation Score Summary */}
                        {validation.overallValidationScore && (
                          <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Validation Score</span>
                              <Badge variant="default" className="bg-purple-600">
                                {validation.overallValidationScore?.toFixed(1)}/10
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {validation.evangelistsInterviewed} interviews • {validation.overallRecommendation}
                            </div>
                          </div>
                        )}

                        {/* Evangelist Interviews Count */}
                        {evangelistFeedbacks[validation.id]?.length > 0 && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MessageCircle className="w-4 h-4" />
                            <span>{evangelistFeedbacks[validation.id].length} completed interviews</span>
                          </div>
                        )}

                        {/* Persistent Interview Link Display */}
                        {interviewLinks[validation.id] && (
                          <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                            <Label className="text-xs font-medium text-purple-800 mb-2 block">
                              Interview Link (Share with Evangelists)
                            </Label>
                            <div className="flex items-center space-x-2">
                              <Input
                                value={interviewLinks[validation.id]}
                                readOnly
                                className="flex-1 text-xs bg-white border-purple-300"
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  navigator.clipboard.writeText(interviewLinks[validation.id]);
                                  alert("Interview link copied to clipboard!");
                                }}
                                className="border-purple-300 text-purple-600 hover:bg-purple-50"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1"
                              onClick={() => copyInterviewLink(validation)}
                            >
                              <MessageCircle className="w-4 h-4 mr-1" />
                              {interviewLinks[validation.id] ? "Copy Link" : "Create Interview"}
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1"
                              onClick={() => viewInsights(validation)}
                              disabled={!evangelistFeedbacks[validation.id]?.length}
                            >
                              <BarChart3 className="w-4 h-4 mr-1" />
                              Insights
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => refreshInsights(validation)}
                              disabled={isRefreshing}
                              className="px-2"
                            >
                              <div className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}>
                                🔄
                              </div>
                            </Button>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1"
                              onClick={() => generateValidationScore(validation)}
                              disabled={!evangelistFeedbacks[validation.id]?.length}
                            >
                              <Star className="w-4 h-4 mr-1" />
                              Score
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1"
                              onClick={() => {
                                setSelectedValidation(validation);
                                setShowDisruptionPanel(true);
                              }}
                            >
                              <Target className="w-4 h-4 mr-1" />
                              Disruption
                            </Button>
                          </div>

                          {/* Validation Action Buttons */}
                          {evangelistFeedbacks[validation.id]?.length > 0 && (
                            <div className="space-y-2 pt-2 border-t">
                              <div className="text-xs font-medium text-gray-600 mb-2">Next Steps:</div>
                              <div className="grid grid-cols-1 gap-2">
                                <Button 
                                  size="sm" 
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                  onClick={() => proceedToMvp(validation)}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Proceed to MVP
                                </Button>
                                <div className="grid grid-cols-2 gap-2">
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => refineProblem(validation)}
                                  >
                                    ✏️ Refine Problem
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    className="text-red-600 border-red-300 hover:bg-red-50"
                                    onClick={() => discardProblem(validation)}
                                  >
                                    🗑️ Discard
                                  </Button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Timestamp */}
                        <div className="text-xs text-muted-foreground pt-2 border-t">
                          Updated {new Date(validation.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
      
      {selectedValidation && (
        <EvangelistManagementModal
          isOpen={isEvangelistModalOpen}
          onClose={() => {
            setIsEvangelistModalOpen(false);
            setSelectedValidation(null);
          }}
          validation={selectedValidation}
        />
      )}

      {/* Disruption Framework Panel */}
      {showDisruptionPanel && selectedValidation && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background border rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Disruption Framework Analysis</h2>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setShowDisruptionPanel(false);
                    setSelectedValidation(null);
                  }}
                >
                  ✕
                </Button>
              </div>
              <DisruptionFrameworkPanel
                validationId={selectedValidation.id}
                problemStatement={selectedValidation.description || selectedValidation.name}
                onAnalysisComplete={(analysis) => {
                  console.log('Disruption analysis completed:', analysis);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Create Interview Link Dialog */}
      <Dialog open={showCreateInterviewDialog} onOpenChange={setShowCreateInterviewDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Evangelist Interview Link</DialogTitle>
            <DialogDescription>
              Generate a unique link for an evangelist to participate in a validation interview for this startup problem.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="evangelistName">Evangelist Name (Optional)</Label>
              <Input
                id="evangelistName"
                value={evangelistName}
                onChange={(e) => setEvangelistName(e.target.value)}
                placeholder="Enter evangelist name"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="evangelistEmail">Email (Optional)</Label>
              <Input
                id="evangelistEmail"
                type="email"
                value={evangelistEmail}
                onChange={(e) => setEvangelistEmail(e.target.value)}
                placeholder="Enter evangelist email"
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateInterviewDialog(false);
                setEvangelistName("");
                setEvangelistEmail("");
                setSelectedValidation(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => selectedValidation && createInterviewLink(selectedValidation)}
              disabled={isCreatingInterview}
            >
              {isCreatingInterview ? "Creating..." : "Create Link"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Insights Dialog */}
      <Dialog open={showInsightsDialog} onOpenChange={setShowInsightsDialog}>
        <DialogContent className="sm:max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Evangelist Interview Insights</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (selectedValidation) {
                    refreshInsights(selectedValidation);
                  }
                }}
                disabled={isRefreshing}
                className="ml-4"
              >
                <div className={`w-4 h-4 mr-1 ${isRefreshing ? 'animate-spin' : ''}`}>
                  🔄
                </div>
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
            </DialogTitle>
            <DialogDescription>
              View detailed insights from completed evangelist interviews for this validation.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-4">
              {selectedInsights.length === 0 ? (
                <div className="text-center py-8">
                  <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No completed interviews yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Interview Summary Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="p-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{selectedInsights.length}</div>
                        <div className="text-xs text-muted-foreground">Total Interviews</div>
                      </div>
                    </Card>
                    <Card className="p-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {selectedInsights.filter(i => i.validationScore && i.validationScore > 7).length}
                        </div>
                        <div className="text-xs text-muted-foreground">High Scores (7+)</div>
                      </div>
                    </Card>
                    <Card className="p-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {(selectedInsights.reduce((sum, i) => sum + (i.validationScore || 0), 0) / selectedInsights.length).toFixed(1)}
                        </div>
                        <div className="text-xs text-muted-foreground">Avg Score</div>
                      </div>
                    </Card>
                    <Card className="p-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">
                          {selectedInsights.filter(i => i.gptRecommendation === "Proceed to MVP").length}
                        </div>
                        <div className="text-xs text-muted-foreground">MVP Ready</div>
                      </div>
                    </Card>
                  </div>

                  {/* Interview Participants Table */}
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-3 border-b">
                      <h3 className="text-lg font-semibold">Interview Participants</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Participant
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Score
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Recommendation
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Conversation
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {selectedInsights.map((insight) => (
                            <tr key={insight.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <div className="flex items-center">
                                  <User className="w-4 h-4 text-gray-400 mr-2" />
                                  <div>
                                    <div className="text-sm font-medium text-gray-900">
                                      {insight.evangelistName || "Anonymous"}
                                    </div>
                                    {insight.evangelistEmail && (
                                      <div className="text-xs text-gray-500">{insight.evangelistEmail}</div>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="text-sm text-gray-900">
                                  {new Date(insight.createdAt).toLocaleDateString()}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {new Date(insight.createdAt).toLocaleTimeString()}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                {insight.validationScore ? (
                                  <div className="flex items-center">
                                    <Star className="w-4 h-4 text-yellow-400 mr-1" />
                                    <span className="text-sm font-medium">
                                      {insight.validationScore}/10
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-xs text-gray-400">No score</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {insight.gptRecommendation && (
                                  <Badge variant={
                                    insight.gptRecommendation === "Proceed to MVP" ? "default" :
                                    insight.gptRecommendation === "Refine Problem" ? "secondary" : "destructive"
                                  }>
                                    {insight.gptRecommendation}
                                  </Badge>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedConversation(insight);
                                    setShowConversationModal(true);
                                  }}
                                  className="text-xs"
                                >
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  View Chat
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Conversation Modal */}
      <Dialog open={showConversationModal} onOpenChange={setShowConversationModal}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Evangelist Conversation</DialogTitle>
            <DialogDescription>
              Full conversation transcript with {selectedConversation?.evangelistName || "Anonymous"}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            {selectedConversation?.chatTranscript ? (
              <div className="space-y-3 p-4">
                {(() => {
                  try {
                    console.log('Parsing chat transcript:', selectedConversation.chatTranscript);
                    const messages = JSON.parse(selectedConversation.chatTranscript);
                    console.log('Parsed messages:', messages);
                    
                    if (!Array.isArray(messages)) {
                      throw new Error('Chat transcript is not an array');
                    }
                    
                    return messages.map((message: any, index: number) => {
                      // Handle both C# style (Role, Content, Timestamp) and JS style (role, content, timestamp)
                      const role = message.Role || message.role;
                      const content = message.Content || message.content;
                      const timestamp = message.Timestamp || message.timestamp;
                      
                      if (!role || !content) {
                        console.warn('Missing role or content in message:', message);
                        return null;
                      }
                      
                      return (
                        <div
                          key={index}
                          className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'} mb-3`}
                        >
                          <div
                            className={`max-w-[80%] p-3 rounded-lg shadow-sm ${
                              role === 'user'
                                ? 'bg-purple-100 text-purple-900 border border-purple-200'
                                : 'bg-gray-100 text-gray-900 border border-gray-200'
                            }`}
                          >
                            <div className="text-xs opacity-60 mb-1 font-medium">
                              {role === 'user' ? 'Evangelist' : 'FoundrLab AI'}
                            </div>
                            <div className="text-sm leading-relaxed">{content}</div>
                            {timestamp && (
                              <div className="text-xs opacity-50 mt-2">
                                {new Date(timestamp).toLocaleTimeString()}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }).filter(Boolean);
                  } catch (e) {
                    console.error('Error parsing chat transcript:', e);
                    console.error('Raw transcript:', selectedConversation.chatTranscript);
                    return (
                      <div className="text-center py-8 text-gray-500">
                        <p>Unable to parse conversation transcript</p>
                        <p className="text-xs mt-2">Raw data: {selectedConversation.chatTranscript?.substring(0, 100)}...</p>
                        <p className="text-xs mt-1">Check console for details</p>
                      </div>
                    );
                  }
                })()}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MessageCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p>No conversation data available</p>
                <p className="text-xs mt-2">The evangelist may not have completed the interview yet.</p>
              </div>
            )}
          </ScrollArea>
          <DialogFooter>
            <Button onClick={() => setShowConversationModal(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      {deleteConfirmOpen && validationToDelete && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background border rounded-lg shadow-lg max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Delete Validation</h3>
                <p className="text-sm text-muted-foreground">This action cannot be undone</p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-2">
                Are you sure you want to delete this validation?
              </p>
              <p className="text-sm font-medium bg-muted p-3 rounded border">
                "{validationToDelete.name}"
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setValidationToDelete(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeleteValidation(validationToDelete.id)}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Interview Link Display Dialog */}
      <Dialog open={showInterviewLinkDialog} onOpenChange={setShowInterviewLinkDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-purple-600">Interview Link Created</DialogTitle>
            <DialogDescription>
              Share this link with your evangelist to start the validation interview
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <Label className="text-sm font-medium text-purple-800 mb-2 block">
                Interview Link
              </Label>
              <div className="flex items-center space-x-2">
                <Input
                  value={createdInterviewLink}
                  readOnly
                  className="flex-1 text-sm bg-white border-purple-300"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(createdInterviewLink);
                    alert("Link copied to clipboard!");
                  }}
                  className="border-purple-300 text-purple-600 hover:bg-purple-50"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              <p className="mb-2">
                <strong>What happens next:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Share this link with your evangelist via email or messaging</li>
                <li>The evangelist will answer 7 questions about your startup problem</li>
                <li>GPT will analyze their responses using Clayton Christensen's Disruption Framework</li>
                <li>You'll receive detailed insights and validation scores</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={() => setShowInterviewLinkDialog(false)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              Got it!
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}