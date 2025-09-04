"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Copy, 
  Users, 
  MessageSquare, 
  Download, 
  ExternalLink, 
  CheckCircle, 
  Clock, 
  XCircle,
  TrendingUp,
  AlertTriangle,
  Target,
  ThumbsUp,
  ThumbsDown
} from "lucide-react";

interface Validation {
  id: number;
  name: string;
  description?: string;
}

interface Evangelist {
  id: number;
  validationId: number;
  name: string;
  email?: string;
  status: string;
  shareToken: string;
  totalSessions: number;
  lastInteraction?: string;
  createdAt: string;
}

interface EvangelistReport {
  id: number;
  validationId: number;
  synthesisSummary?: string;
  christensenAnalysis?: {
    targetsLowEndMarket: boolean;
    targetsNewMarket: boolean;
    goodEnoughForNonConsumers: boolean;
    incumbentsIgnoringSpace: boolean;
    roomForUpwardDisruption: boolean;
    disruptionPotential: string;
    marketType: string;
    supportingEvidence: string[];
  };
  corePainPoints: string[];
  risksAndFlags: string[];
  opportunities: string[];
  pivotSuggestions: string[];
  recommendation: string;
  confidenceScore?: number;
  totalEvangelists: number;
  completedInteractions: number;
  averageSentiment?: number;
  generatedAt: string;
}

interface EvangelistManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  validation: Validation;
}

export default function EvangelistManagementModal({ isOpen, onClose, validation }: EvangelistManagementModalProps) {
  const [activeTab, setActiveTab] = useState("invite");
  const [evangelists, setEvangelists] = useState<Evangelist[]>([]);
  const [report, setReport] = useState<EvangelistReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [newEvangelistName, setNewEvangelistName] = useState("");
  const [newEvangelistEmail, setNewEvangelistEmail] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && validation.id) {
      loadEvangelists();
      loadReport();
    }
  }, [isOpen, validation.id]);

  const loadEvangelists = async () => {
    try {
      const response = await fetch(`/api/evangelists/validation/${validation.id}`);
      if (response.ok) {
        const data = await response.json();
        setEvangelists(data);
      }
    } catch (error) {
      console.error("Error loading evangelists:", error);
    }
  };

  const loadReport = async () => {
    try {
      const response = await fetch(`/api/evangelists/report/${validation.id}`);
      if (response.ok) {
        const data = await response.json();
        setReport(data);
      }
    } catch (error) {
      console.error("Error loading report:", error);
    }
  };

  const createEvangelist = async () => {
    if (!newEvangelistName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a name for the evangelist",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/evangelists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          validationId: validation.id,
          name: newEvangelistName.trim(),
          email: newEvangelistEmail.trim() || null
        })
      });

      if (response.ok) {
        const newEvangelist = await response.json();
        setEvangelists([...evangelists, newEvangelist]);
        setNewEvangelistName("");
        setNewEvangelistEmail("");
        
        toast({
          title: "Success",
          description: "Evangelist created successfully"
        });
      } else {
        throw new Error("Failed to create evangelist");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create evangelist",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyShareLink = (shareToken: string) => {
    const link = `${window.location.origin}/evangelist/${shareToken}`;
    navigator.clipboard.writeText(link);
    toast({
      title: "Link Copied",
      description: "Evangelist interview link copied to clipboard"
    });
  };

  const generateReport = async () => {
    setIsGeneratingReport(true);
    try {
      const response = await fetch(`/api/evangelists/report/${validation.id}/generate`, {
        method: "POST"
      });

      if (response.ok) {
        const newReport = await response.json();
        setReport(newReport);
        toast({
          title: "Success",
          description: "Evangelist report generated successfully"
        });
      } else {
        const error = await response.text();
        throw new Error(error);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate report",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const downloadReport = async () => {
    try {
      const response = await fetch(`/api/evangelists/report/${validation.id}/download`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `evangelist-report-${validation.id}-${new Date().toISOString().split('T')[0]}.docx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast({
          title: "Success",
          description: "Report downloaded successfully"
        });
      } else {
        throw new Error("Failed to download report");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download report",
        variant: "destructive"
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "In Progress":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <XCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      "Completed": "default",
      "In Progress": "secondary",
      "Not Started": "outline"
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "outline"}>
        {status}
      </Badge>
    );
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case "Go":
        return "text-green-600 bg-green-50";
      case "No-Go":
        return "text-red-600 bg-red-50";
      case "Pivot":
        return "text-yellow-600 bg-yellow-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const completedCount = evangelists.filter(e => e.status === "Completed").length;
  const inProgressCount = evangelists.filter(e => e.status === "In Progress").length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Evangelist Management
          </DialogTitle>
          <DialogDescription>
            Manage evangelists and validate your startup idea: {validation.name}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="invite">Invite Evangelists</TabsTrigger>
            <TabsTrigger value="insights">Insights & Report</TabsTrigger>
          </TabsList>

          <TabsContent value="invite" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Add New Evangelist
                </CardTitle>
                <CardDescription>
                  Create a personalized interview link for potential evangelists to provide feedback
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="evangelistName">Name *</Label>
                    <Input
                      id="evangelistName"
                      placeholder="Enter evangelist name"
                      value={newEvangelistName}
                      onChange={(e) => setNewEvangelistName(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="evangelistEmail">Email (optional)</Label>
                    <Input
                      id="evangelistEmail"
                      type="email"
                      placeholder="Enter email address"
                      value={newEvangelistEmail}
                      onChange={(e) => setNewEvangelistEmail(e.target.value)}
                    />
                  </div>
                </div>
                <Button 
                  onClick={createEvangelist} 
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? "Creating..." : "Create Evangelist Interview Link"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Current Evangelists</CardTitle>
                <CardDescription>
                  {evangelists.length} total evangelists • {completedCount} completed • {inProgressCount} in progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                {evangelists.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No evangelists created yet. Add your first evangelist above.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Sessions</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {evangelists.map((evangelist) => (
                        <TableRow key={evangelist.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {getStatusIcon(evangelist.status)}
                              <div>
                                <div>{evangelist.name}</div>
                                {evangelist.email && (
                                  <div className="text-sm text-muted-foreground">{evangelist.email}</div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(evangelist.status)}
                          </TableCell>
                          <TableCell>{evangelist.totalSessions}</TableCell>
                          <TableCell>
                            {new Date(evangelist.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyShareLink(evangelist.shareToken)}
                              >
                                <Copy className="h-4 w-4 mr-1" />
                                Copy Link
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(`/evangelist/${evangelist.shareToken}`, '_blank')}
                              >
                                <ExternalLink className="h-4 w-4 mr-1" />
                                Preview
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Validation Report</h3>
                <p className="text-sm text-muted-foreground">
                  Clayton Christensen framework analysis of evangelist feedback
                </p>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={generateReport} 
                  disabled={isGeneratingReport || completedCount === 0}
                  variant="outline"
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  {isGeneratingReport ? "Generating..." : "Generate Report"}
                </Button>
                {report && (
                  <Button onClick={downloadReport}>
                    <Download className="h-4 w-4 mr-2" />
                    Download DOCX
                  </Button>
                )}
              </div>
            </div>

            {completedCount === 0 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  No completed evangelist interactions yet. Generate reports after evangelists complete their interviews.
                </AlertDescription>
              </Alert>
            )}

            {report && (
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Executive Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Recommendation</div>
                        <Badge className={`${getRecommendationColor(report.recommendation)} font-semibold`}>
                          {report.recommendation}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Confidence Score</div>
                        <div className="flex items-center gap-2">
                          <Progress value={(report.confidenceScore || 0) * 100} className="flex-1" />
                          <span className="text-sm font-medium">
                            {Math.round((report.confidenceScore || 0) * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {report.synthesisSummary}
                    </p>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-green-700">Core Pain Points</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {report.corePainPoints.map((point, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                            <span className="text-sm">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-blue-700">Opportunities</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {report.opportunities.map((opportunity, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                            <span className="text-sm">{opportunity}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-red-700">Risks & Red Flags</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {report.risksAndFlags.map((risk, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                            <span className="text-sm">{risk}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-yellow-700">Pivot Suggestions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {report.pivotSuggestions.map((suggestion, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0" />
                            <span className="text-sm">{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                {report.christensenAnalysis && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Clayton Christensen Framework Analysis</CardTitle>
                      <CardDescription>
                        Disruptive innovation potential assessment
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Targets Low-End Market</span>
                            {report.christensenAnalysis.targetsLowEndMarket ? 
                              <ThumbsUp className="h-4 w-4 text-green-500" /> : 
                              <ThumbsDown className="h-4 w-4 text-red-500" />
                            }
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Targets New Market</span>
                            {report.christensenAnalysis.targetsNewMarket ? 
                              <ThumbsUp className="h-4 w-4 text-green-500" /> : 
                              <ThumbsDown className="h-4 w-4 text-red-500" />
                            }
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Good Enough for Non-Consumers</span>
                            {report.christensenAnalysis.goodEnoughForNonConsumers ? 
                              <ThumbsUp className="h-4 w-4 text-green-500" /> : 
                              <ThumbsDown className="h-4 w-4 text-red-500" />
                            }
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Incumbents Ignoring Space</span>
                            {report.christensenAnalysis.incumbentsIgnoringSpace ? 
                              <ThumbsUp className="h-4 w-4 text-green-500" /> : 
                              <ThumbsDown className="h-4 w-4 text-red-500" />
                            }
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Room for Upward Disruption</span>
                            {report.christensenAnalysis.roomForUpwardDisruption ? 
                              <ThumbsUp className="h-4 w-4 text-green-500" /> : 
                              <ThumbsDown className="h-4 w-4 text-red-500" />
                            }
                          </div>
                          <div className="space-y-1">
                            <span className="text-sm font-medium">Disruption Potential</span>
                            <Badge variant="outline">{report.christensenAnalysis.disruptionPotential}</Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>Report Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold">{report.totalEvangelists}</div>
                        <div className="text-sm text-muted-foreground">Total Evangelists</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{report.completedInteractions}</div>
                        <div className="text-sm text-muted-foreground">Completed</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold">
                          {report.averageSentiment ? `${Math.round(report.averageSentiment * 100)}%` : "N/A"}
                        </div>
                        <div className="text-sm text-muted-foreground">Avg Sentiment</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold">
                          {report.confidenceScore ? `${Math.round(report.confidenceScore * 100)}%` : "N/A"}
                        </div>
                        <div className="text-sm text-muted-foreground">Confidence</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}