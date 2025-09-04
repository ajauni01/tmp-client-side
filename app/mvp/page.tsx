"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Copy, MessageCircle, Star, Target, CheckCircle, BarChart3, Users, Calendar, Trophy, Lightbulb, Code, FileText, Zap } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import NavBar from "@/components/navbar/NavBar";

// Types
interface MVP {
  id: number;
  userId: number;
  name: string;
  description: string;
  problemStatement: string;
  valueProposition?: string;
  targetCustomer?: string;
  competitiveAdvantage?: string;
  businessModel?: string;
  marketAnalysis?: string;
  overallValidationScore?: number;
  evangelistsInterviewed?: number;
  validationStatus?: string;
  overallRecommendation?: string;
  createdAt: string;
  updatedAt: string;
}

interface EvangelistFeedback {
  id: number;
  evangelistName: string;
  createdAt: string;
  validationScore?: number;
  autoTag?: string;
  gptRecommendation?: string;
  validationStrength?: string;
  problemSeverityScore?: number;
  disruptionType?: string;
  gptInsightSummary?: string;
  chatTranscript?: string;
}

export default function MVPPage() {
  const [mvps, setMvps] = useState<MVP[]>([]);
  const [evangelistFeedbacks, setEvangelistFeedbacks] = useState<Record<number, EvangelistFeedback[]>>({});
  const [selectedInsights, setSelectedInsights] = useState<EvangelistFeedback[]>([]);
  const [showInsightsDialog, setShowInsightsDialog] = useState(false);
  const [selectedMvp, setSelectedMvp] = useState<MVP | null>(null);
  const [showConversationModal, setShowConversationModal] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<EvangelistFeedback | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadMvps();
  }, []);

  const loadMvps = async () => {
    try {
      const response = await fetch('/api/mvp', {
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        setMvps(data);
        loadAllEvangelistFeedbacks(data);
      } else {
        console.error('Failed to fetch MVPs:', response.status);
      }
    } catch (error) {
      console.error('Error fetching MVPs:', error);
    }
  };

  const loadAllEvangelistFeedbacks = async (mvpList: MVP[]) => {
    try {
      const feedbackPromises = mvpList.map(async (mvp) => {
        const response = await fetch(`/api/EvangelistChat/validation/${mvp.id}/feedback`, {
          credentials: 'include',
        });
        
        if (response.ok) {
          const feedbacks = await response.json();
          return { mvpId: mvp.id, feedbacks };
        }
        return { mvpId: mvp.id, feedbacks: [] };
      });

      const results = await Promise.all(feedbackPromises);
      const feedbackMap: Record<number, EvangelistFeedback[]> = {};
      
      results.forEach(({ mvpId, feedbacks }) => {
        feedbackMap[mvpId] = feedbacks;
      });
      
      setEvangelistFeedbacks(feedbackMap);
    } catch (error) {
      console.error('Error loading evangelist feedbacks:', error);
    }
  };

  const viewInsights = (mvp: MVP) => {
    const insights = evangelistFeedbacks[mvp.id] || [];
    setSelectedInsights(insights);
    setSelectedMvp(mvp);
    setShowInsightsDialog(true);
  };

  const refreshInsights = async (mvp: MVP) => {
    setIsRefreshing(true);
    try {
      const response = await fetch(`/api/EvangelistChat/validation/${mvp.id}/feedback`, {
        credentials: 'include',
      });
      
      if (response.ok) {
        const feedbacks = await response.json();
        setEvangelistFeedbacks(prev => ({
          ...prev,
          [mvp.id]: feedbacks
        }));
        
        if (showInsightsDialog && selectedMvp?.id === mvp.id) {
          setSelectedInsights(feedbacks);
        }
        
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

  const viewConversation = (feedback: EvangelistFeedback) => {
    setSelectedConversation(feedback);
    setShowConversationModal(true);
  };

  const getMvpProgress = (mvp: MVP) => {
    const fields = [
      mvp.problemStatement,
      mvp.targetCustomer,
      mvp.valueProposition,
      mvp.competitiveAdvantage,
      mvp.businessModel,
      mvp.marketAnalysis
    ];
    const filledFields = fields.filter(field => field && field.trim().length > 0).length;
    return Math.round((filledFields / fields.length) * 100);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'Validated': return 'bg-green-100 text-green-800 border-green-200';
      case 'Needs Work': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Not Recommended': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const generateMVPDevelopmentPrompt = (mvp: MVP) => {
    const feedbacks = evangelistFeedbacks[mvp.id] || [];
    
    const prompt = `# Comprehensive MVP Development Project Brief

## Project Overview
**Startup Concept**: ${mvp.name}

**Description**: ${mvp.description || 'No description provided'}

## Problem & Solution Analysis

### Core Problem Statement
${mvp.problemStatement || 'Not defined'}

### Value Proposition
${mvp.valueProposition || 'Not defined'}

### Target Customer
${mvp.targetCustomer || 'Not defined'}

### Competitive Advantage
${mvp.competitiveAdvantage || 'Not defined'}

## Business Model
${mvp.businessModel || 'Not defined'}

## Market Analysis
${mvp.marketAnalysis || 'Not defined'}

## Validation Insights

### Overall Validation Score: ${mvp.overallValidationScore || 'Not scored'}/10

### Evangelist Interviews: ${mvp.evangelistsInterviewed || 0} completed

### Validation Status: ${mvp.validationStatus || 'Unknown'}

### Expert Recommendation:
${mvp.overallRecommendation || 'No recommendation available'}

${feedbacks.length > 0 ? `
## Evangelist Feedback Analysis

${feedbacks.map((feedback, index) => `
### Interview ${index + 1}: ${feedback.evangelistName}
- **Validation Score**: ${feedback.validationScore || 'N/A'}/10
- **Validation Strength**: ${feedback.validationStrength || 'Not assessed'}
- **Problem Severity Score**: ${feedback.problemSeverityScore || 'N/A'}/10
- **Disruption Type**: ${feedback.disruptionType || 'Not classified'}
- **Key Insights**: ${feedback.gptInsightSummary || 'No insights available'}
- **Recommendation**: ${feedback.gptRecommendation || 'No recommendation'}
- **Interview Date**: ${new Date(feedback.createdAt).toLocaleDateString()}
`).join('\n')}
` : ''}

## MVP Development Requirements

### Phase 1: MVP Definition & Feature Specification
1. **Core Features**: Define the minimum set of features that deliver the core value proposition
2. **User Stories**: Create detailed user stories for each core feature
3. **Technical Requirements**: Specify technology stack, architecture, and technical constraints
4. **Success Metrics**: Define KPIs and success criteria for the MVP

### Phase 2: Design & Prototyping
1. **User Experience Design**: Create wireframes and user flow diagrams
2. **Technical Architecture**: Design system architecture and data models
3. **Prototype Development**: Build a clickable prototype or mockup
4. **Validation Testing**: Test prototype with target users

### Phase 3: Development & Implementation
1. **Development Sprint Planning**: Break down development into manageable sprints
2. **Core Feature Development**: Build the essential features identified in Phase 1
3. **Quality Assurance**: Implement testing and quality control processes
4. **Performance Optimization**: Ensure the MVP performs well under expected load

### Phase 4: Launch & Validation
1. **Soft Launch**: Release to a limited audience for initial feedback
2. **Performance Monitoring**: Track usage metrics and user feedback
3. **Iteration Planning**: Plan improvements based on real user data
4. **Scale Planning**: Prepare for scaling based on validation results

## Recommended Technology Stack Considerations

### Frontend Options:
- **Web Application**: React, Vue.js, or Angular for responsive web interfaces
- **Mobile Application**: React Native, Flutter, or native iOS/Android development
- **Progressive Web App**: For cross-platform mobile-web experience

### Backend Options:
- **API Framework**: Node.js (Express/NestJS), Python (Django/FastAPI), or .NET Core
- **Database**: PostgreSQL, MongoDB, or Firebase based on data structure needs
- **Cloud Infrastructure**: AWS, Google Cloud, or Azure for scalable deployment

### Key Integrations:
- **Authentication**: Auth0, Firebase Auth, or custom JWT implementation
- **Payment Processing**: Stripe, PayPal, or Square for monetization
- **Analytics**: Google Analytics, Mixpanel, or custom analytics
- **Communication**: Email (SendGrid), SMS (Twilio), push notifications

## Budget & Timeline Estimates

### Development Timeline: 8-16 weeks
- **Phase 1 (Planning)**: 2-3 weeks
- **Phase 2 (Design)**: 2-3 weeks
- **Phase 3 (Development)**: 4-8 weeks
- **Phase 4 (Launch)**: 1-2 weeks

### Estimated Budget Range: $15,000 - $75,000
- **Design & UX**: $3,000 - $12,000
- **Development**: $8,000 - $45,000
- **Infrastructure & Tools**: $1,000 - $5,000
- **Marketing & Launch**: $2,000 - $8,000
- **Contingency**: $1,000 - $5,000

## Team Requirements
- **Product Manager**: 1 person (can be founder)
- **UI/UX Designer**: 1 person (part-time or contract)
- **Frontend Developer**: 1-2 people
- **Backend Developer**: 1-2 people
- **QA Tester**: 1 person (part-time or contract)

## Risk Assessment & Mitigation

### Technical Risks:
- **Complexity Creep**: Stick to MVP scope, resist feature additions
- **Integration Challenges**: Plan for third-party service integration early
- **Scalability Issues**: Design with growth in mind from the start

### Market Risks:
- **Competition**: Monitor competitive landscape and differentiate clearly
- **User Adoption**: Plan comprehensive user acquisition strategy
- **Pricing Strategy**: Test different pricing models with early users

### Execution Risks:
- **Timeline Delays**: Build buffer time into development schedule
- **Budget Overruns**: Track expenses closely and have contingency plans
- **Team Coordination**: Establish clear communication and project management processes

## Next Steps & Action Items

1. **Immediate Actions** (Week 1):
   - Finalize MVP feature set based on validation insights
   - Assemble development team
   - Create detailed project timeline and budget

2. **Short-term Goals** (Weeks 2-4):
   - Complete technical architecture design
   - Finalize UI/UX designs and prototypes
   - Set up development environment and project management tools

3. **Medium-term Objectives** (Weeks 5-12):
   - Execute core feature development
   - Conduct regular testing and iteration cycles
   - Prepare for beta launch with early adopters

4. **Long-term Vision** (Weeks 13-16):
   - Launch MVP to target market
   - Gather user feedback and usage data
   - Plan next iteration based on real user insights

---

**Created**: ${new Date().toLocaleDateString()}
**Project Status**: Ready for Development
**Validation Score**: ${mvp.overallValidationScore || 'Pending'}/10
**Recommended Priority**: ${mvp.validationStatus === 'Validated' ? 'HIGH' : mvp.validationStatus === 'Needs Work' ? 'MEDIUM' : 'LOW'}

This comprehensive development brief provides a complete roadmap for transforming your validated concept into a successful MVP. Each phase includes specific deliverables, timelines, and success criteria to ensure systematic progress toward launch.`;

    return prompt;
  };

  const downloadMVPPrompt = (mvp: MVP) => {
    const prompt = generateMVPDevelopmentPrompt(mvp);
    const blob = new Blob([prompt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MVP-Development-Brief-${mvp.name.substring(0, 50).replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <NavBar />
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-900 to-purple-900 bg-clip-text text-transparent mb-2">
            MVP Development
          </h1>
          <p className="text-gray-600">
            Build and develop your validated concepts into Minimum Viable Products
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-purple-200 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Trophy className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Total MVPs</p>
                  <p className="text-2xl font-bold text-purple-900">{mvps.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-green-200 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Validated</p>
                  <p className="text-2xl font-bold text-green-900">
                    {mvps.filter(m => m.validationStatus === 'Validated').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-blue-200 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Evangelists</p>
                  <p className="text-2xl font-bold text-blue-900">
                    {mvps.reduce((sum, m) => sum + (m.evangelistsInterviewed || 0), 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-orange-200 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Score</p>
                  <p className="text-2xl font-bold text-orange-900">
                    {mvps.length > 0 
                      ? (mvps.reduce((sum, m) => sum + (m.overallValidationScore || 0), 0) / mvps.length).toFixed(1)
                      : '0.0'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* MVP Cards */}
        {mvps.length === 0 ? (
          <Card className="text-center py-12 border-2 border-dashed border-gray-300 bg-white/60 backdrop-blur-sm">
            <CardContent>
              <Lightbulb className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No MVPs Yet</h3>
              <p className="text-gray-600 mb-4">
                Your validated concepts will appear here when you proceed from the Validation phase.
              </p>
              <Button 
                onClick={() => window.location.href = '/validation'}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
              >
                Go to Validation
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {mvps.map((mvp) => (
              <Card key={mvp.id} className="border border-purple-200 bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                        {mvp.name}
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-600 line-clamp-2">
                        {mvp.description}
                      </CardDescription>
                    </div>
                    {mvp.validationStatus && (
                      <Badge className={`ml-2 text-xs ${getStatusColor(mvp.validationStatus)}`}>
                        {mvp.validationStatus}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium text-gray-600">Development Progress</span>
                      <span className="text-xs font-medium text-gray-900">{getMvpProgress(mvp)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${getMvpProgress(mvp)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Validation Metrics */}
                  {mvp.overallValidationScore && (
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
                      <div className="flex items-center space-x-2">
                        <Star className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-800">
                          Score: {mvp.overallValidationScore.toFixed(1)}/10
                        </span>
                      </div>
                      {mvp.evangelistsInterviewed && (
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4 text-purple-600" />
                          <span className="text-sm text-purple-700">
                            {mvp.evangelistsInterviewed} interviews
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Evangelist Interview Results */}
                  {evangelistFeedbacks[mvp.id]?.length > 0 && (
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <MessageCircle className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-800">Interview Results</span>
                        </div>
                        <span className="text-xs text-blue-600">
                          {evangelistFeedbacks[mvp.id].length} completed interviews
                        </span>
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
                        onClick={() => viewInsights(mvp)}
                        disabled={!evangelistFeedbacks[mvp.id]?.length}
                      >
                        <BarChart3 className="w-4 h-4 mr-1" />
                        Insights
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => refreshInsights(mvp)}
                        disabled={isRefreshing}
                        className="px-2"
                      >
                        <div className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}>
                          🔄
                        </div>
                      </Button>
                    </div>
                    
                    <Button 
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                      size="sm"
                      onClick={() => downloadMVPPrompt(mvp)}
                    >
                      <Code className="w-4 h-4 mr-1" />
                      Develop MVP
                    </Button>
                  </div>
                </CardContent>

                <CardFooter className="pt-2 pb-4">
                  <div className="w-full flex items-center justify-between text-xs text-gray-500">
                    <span>Created {formatDate(mvp.createdAt)}</span>
                    <span>Updated {formatDate(mvp.updatedAt)}</span>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Insights Dialog */}
      <Dialog open={showInsightsDialog} onOpenChange={setShowInsightsDialog}>
        <DialogContent className="sm:max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>MVP Validation Insights</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (selectedMvp) {
                    refreshInsights(selectedMvp);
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
              View detailed insights from completed evangelist interviews for this MVP.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 max-h-[60vh] overflow-y-auto">
            {selectedInsights.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Insights Available</h3>
                <p className="text-gray-600">
                  Complete evangelist interviews to see validation insights here.
                </p>
              </div>
            ) : (
              <>
                {/* Summary Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-900">{selectedInsights.length}</p>
                    <p className="text-sm text-gray-600">Total Interviews</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-900">
                      {selectedInsights.filter(f => f.validationStrength === 'Strong').length}
                    </p>
                    <p className="text-sm text-gray-600">Strong Validations</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-900">
                      {(selectedInsights.reduce((sum, f) => sum + (f.validationScore || 0), 0) / selectedInsights.length).toFixed(1)}
                    </p>
                    <p className="text-sm text-gray-600">Average Score</p>
                  </div>
                </div>

                {/* Participant Table */}
                <div>
                  <h4 className="text-lg font-semibold mb-4">Interview Participants</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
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
                              Strength
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {selectedInsights.map((feedback) => (
                            <tr key={feedback.id} className="hover:bg-gray-50">
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {feedback.evangelistName || 'Anonymous'}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {feedback.autoTag}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatDate(feedback.createdAt)}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                <span className="text-sm font-medium text-gray-900">
                                  {feedback.validationScore ? `${feedback.validationScore}/10` : 'N/A'}
                                </span>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                <Badge className={`text-xs ${
                                  feedback.validationStrength === 'Strong' 
                                    ? 'bg-green-100 text-green-800' 
                                    : feedback.validationStrength === 'Moderate'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {feedback.validationStrength || 'Unknown'}
                                </Badge>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => viewConversation(feedback)}
                                >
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
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Conversation Modal */}
      <Dialog open={showConversationModal} onOpenChange={setShowConversationModal}>
        <DialogContent className="sm:max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>
              Interview Conversation with {selectedConversation?.evangelistName || 'Anonymous'}
            </DialogTitle>
            <DialogDescription>
              Full chat transcript from the evangelist interview session.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            {selectedConversation?.chatTranscript ? (
              <div className="space-y-3">
                {(() => {
                  try {
                    const messages = JSON.parse(selectedConversation.chatTranscript);
                    return messages.map((message: any, index: number) => {
                      // Handle both C# style (Role, Content, Timestamp) and JS style (role, content, timestamp)
                      const role = message.Role || message.role;
                      const content = message.Content || message.content;
                      const timestamp = message.Timestamp || message.timestamp;
                      
                      return (
                        <div
                          key={index}
                          className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] p-3 rounded-lg ${
                              role === 'user'
                                ? 'bg-purple-100 text-purple-900'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <div className="text-xs opacity-60 mb-1">
                              {role === 'user' ? 'Evangelist' : 'FoundrLab AI'}
                            </div>
                            <div className="text-sm">{content}</div>
                            {timestamp && (
                              <div className="text-xs opacity-50 mt-1">
                                {new Date(timestamp).toLocaleTimeString()}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    });
                  } catch (e) {
                    console.error('Error parsing chat transcript:', e);
                    // Fallback to plain text display
                    return selectedConversation.chatTranscript.split('\n\n').map((message, index) => {
                      const isAI = message.includes('AI:') || message.includes('Assistant:');
                      const isUser = message.includes('User:') || message.includes('Evangelist:');
                      
                      return (
                        <div
                          key={index}
                          className={`p-3 rounded-lg ${
                            isAI 
                              ? 'bg-blue-50 border-l-4 border-blue-400' 
                              : isUser
                              ? 'bg-green-50 border-l-4 border-green-400'
                              : 'bg-gray-50 border-l-4 border-gray-400'
                          }`}
                        >
                          <p className="text-sm text-gray-800 whitespace-pre-wrap">
                            {message.trim()}
                          </p>
                        </div>
                      );
                    });
                  }
                })()}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600">No conversation transcript available.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}