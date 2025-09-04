"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import NavBar from "@/components/navbar/NavBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Lightbulb, Search, Sparkles, Trash2, Edit3, Zap, Star, Globe, Book, Heart, Briefcase, Link } from "lucide-react";

// Import Zustand stores
import { useProblemStore } from "@/lib/stores/problemStore";
import { useUIStore } from "@/lib/stores/uiStore";

export default function ProblemsPageWithZustand() {
  const router = useRouter();
  
  // Zustand state - much cleaner than multiple useState!
  const {
    problems,
    isLoadingProblems,
    selectedDomain,
    searchTerm,
    activeTab,
    showSurveyModal,
    showManualEntryModal,
    showEditModal,
    isGenerating,
    manualProblemData,
    editingProblem,
    surveyData,
    
    // Actions
    setProblems,
    addProblem,
    updateProblem,
    deleteProblem,
    setLoadingProblems,
    setSelectedDomain,
    setSearchTerm,
    setActiveTab,
    setShowSurveyModal,
    setShowManualEntryModal,
    setShowEditModal,
    setIsGenerating,
    setManualProblemData,
    resetManualProblemData,
    setEditingProblem,
    setSurveyData,
    resetSurveyData,
    
    // Computed values
    getProblemsForTab,
    getFilteredTabCount,
    getTabTitle
  } = useProblemStore();
  
  const { addToast } = useUIStore();

  const domains = [
    { id: "all", name: "All Problems", icon: Globe, color: "bg-blue-500", count: 0 },
    { id: "technology", name: "Technology", icon: Zap, color: "bg-blue-500", count: 0 },
    { id: "education", name: "Education", icon: Book, color: "bg-green-500", count: 0 },
    { id: "health", name: "Health", icon: Heart, color: "bg-red-500", count: 0 },
    { id: "business", name: "Business Networking", icon: Briefcase, color: "bg-orange-500", count: 0 },
    { id: "finance", name: "Finance", icon: Star, color: "bg-yellow-500", count: 0 }
  ];

  // Load problems from database on component mount
  useEffect(() => {
    const loadProblems = async () => {
      try {
        const response = await fetch('/api/problems');
        if (response.ok) {
          const dbProblems = await response.json();
          const transformedProblems = dbProblems.map((p: any) => ({
            id: p.id,
            title: p.title || p.description.substring(0, 50),
            description: p.description,
            domain: p.domain,
            tags: p.tags || [],
            difficulty: p.difficulty || "Medium",
            marketSize: p.marketSize || "Medium", 
            interestLevel: p.interestLevel === 'very_interested' ? 'very-interested' : 
                          p.interestLevel === 'not_interested' ? 'not-interested' : undefined,
            isAiGenerated: p.is_ai_generated || p.isAiGenerated
          }));
          setProblems(transformedProblems);
        }
      } catch (error) {
        console.error('Error loading problems:', error);
        addToast({
          title: "Error",
          description: "Failed to load problems",
          variant: "destructive"
        });
      } finally {
        setLoadingProblems(false);
      }
    };

    loadProblems();
  }, [setProblems, setLoadingProblems, addToast]);

  // Create manual problem
  const createManualProblem = async () => {
    if (!manualProblemData.title || !manualProblemData.description || !manualProblemData.domain) {
      addToast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch('/api/problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: manualProblemData.title,
          description: manualProblemData.description,
          domain: manualProblemData.domain,
          tags: manualProblemData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          difficulty: manualProblemData.difficulty,
          marketSize: manualProblemData.marketSize,
          isAiGenerated: false
        })
      });

      if (response.ok) {
        const newProblem = await response.json();
        addProblem({
          ...newProblem,
          title: newProblem.title || newProblem.description.substring(0, 50),
        });
        
        addToast({
          title: "Success",
          description: "Problem created successfully",
          variant: "success"
        });
        
        resetManualProblemData();
        setShowManualEntryModal(false);
        setActiveTab("my-problems");
      }
    } catch (error) {
      console.error('Error creating problem:', error);
      addToast({
        title: "Error",
        description: "Failed to create problem",
        variant: "destructive"
      });
    }
  };

  // Delete problem
  const handleDeleteProblem = async (problemId: number) => {
    try {
      const response = await fetch(`/api/problems/${problemId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        deleteProblem(problemId);
        addToast({
          title: "Success",
          description: "Problem deleted successfully",
          variant: "success"
        });
      }
    } catch (error) {
      console.error('Error deleting problem:', error);
      addToast({
        title: "Error",
        description: "Failed to delete problem",
        variant: "destructive"
      });
    }
  };

  // Generate problems using AI
  const generateProblems = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/problems/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(surveyData)
      });
      
      if (response.ok) {
        const newProblems = await response.json();
        
        const savedProblems: any[] = [];
        for (const problem of newProblems) {
          try {
            const saveResponse = await fetch('/api/problems', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                title: problem.title,
                description: problem.description,
                domain: problem.domain,
                tags: problem.tags || [],
                difficulty: problem.difficulty || "Medium",
                marketSize: problem.marketSize || "Medium",
                isAiGenerated: true
              })
            });
            
            if (saveResponse.ok) {
              const savedProblem = await saveResponse.json();
              savedProblems.push({
                ...savedProblem,
                title: savedProblem.title || savedProblem.description.substring(0, 50),
              });
            }
          } catch (error) {
            console.error('Error saving individual problem:', error);
          }
        }
        
        // Add all saved problems at once
        savedProblems.forEach(problem => addProblem(problem));
        
        addToast({
          title: "Success",
          description: `Generated ${savedProblems.length} new problems`,
          variant: "success"
        });
        
        setShowSurveyModal(false);
        setActiveTab("suggested");
        resetSurveyData();
      }
    } catch (error) {
      console.error('Error generating problems:', error);
      addToast({
        title: "Error",
        description: "Failed to generate problems",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Problem Discovery
          </h1>
          <p className="text-lg text-muted-foreground">
            Identify and explore business problems to build solutions around
          </p>
        </div>

        {/* Domain Filter Buttons */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-3">
            {domains.map((domain) => {
              const IconComponent = domain.icon;
              const isSelected = selectedDomain === domain.id;
              const count = domain.id === "all" 
                ? problems.length 
                : getFilteredTabCount(activeTab === "suggested" ? "suggested" : "my-problems");

              return (
                <Button
                  key={domain.id}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  className={`flex items-center gap-2 h-10 px-4 ${
                    isSelected 
                      ? `${domain.color} text-white hover:opacity-90` 
                      : "hover:bg-muted/50"
                  }`}
                  onClick={() => setSelectedDomain(domain.id)}
                >
                  <IconComponent className="h-4 w-4" />
                  <span className="font-medium">{domain.name}</span>
                  {(isSelected || domain.id === "all") && (
                    <Badge variant="secondary" className="ml-1 bg-white/20 text-white border-0">
                      {domain.id === "all" ? problems.length : count}
                    </Badge>
                  )}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search problems..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Problems Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-6">
            <TabsTrigger value="suggested" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              {getTabTitle("suggested")}
              <Badge variant="secondary" className="ml-1">
                {getFilteredTabCount("suggested")}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="my-problems" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              {getTabTitle("my-problems")}
              <Badge variant="secondary" className="ml-1">
                {getFilteredTabCount("my-problems")}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="suggested" className="space-y-4">
            {/* AI Generated Problems Tab Content */}
            <div className="flex justify-between items-center">
              <p className="text-muted-foreground">
                AI-generated business problems based on your interests and expertise.
              </p>
              <Dialog open={showSurveyModal} onOpenChange={setShowSurveyModal}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Generate Problems
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Generate AI Problems</DialogTitle>
                    <DialogDescription>
                      Tell us about yourself to generate personalized business problems
                    </DialogDescription>
                  </DialogHeader>
                  {/* Survey form would go here */}
                  <div className="space-y-4 py-4">
                    <Button onClick={generateProblems} disabled={isGenerating} className="w-full">
                      {isGenerating ? "Generating..." : "Generate Problems"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* AI Problems Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getProblemsForTab("suggested").map((problem) => (
                <Card key={problem.id} className="h-full">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="mb-2">
                        {problem.domain}
                      </Badge>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteProblem(problem.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="text-lg leading-tight">
                      {problem.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mb-4 line-clamp-3">
                      {problem.description}
                    </CardDescription>
                    <Button className="w-full" onClick={() => router.push(`/concepts?problem=${problem.id}`)}>
                      <Link className="h-4 w-4 mr-2" />
                      Solve This
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="my-problems" className="space-y-4">
            {/* Manual Problems Tab Content */}
            <div className="flex justify-between items-center">
              <p className="text-muted-foreground">
                Problems you've manually created. These are business problems you've identified and want to explore further.
              </p>
              <Dialog open={showManualEntryModal} onOpenChange={setShowManualEntryModal}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Problem
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Your Problem</DialogTitle>
                    <DialogDescription>
                      Describe a business problem you've identified
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <Input
                      placeholder="Problem title..."
                      value={manualProblemData.title}
                      onChange={(e) => setManualProblemData({ title: e.target.value })}
                    />
                    <Textarea
                      placeholder="Describe the problem in detail..."
                      value={manualProblemData.description}
                      onChange={(e) => setManualProblemData({ description: e.target.value })}
                      rows={4}
                    />
                    <Select value={manualProblemData.domain} onValueChange={(value) => setManualProblemData({ domain: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select domain" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Technology">Technology</SelectItem>
                        <SelectItem value="Health">Health</SelectItem>
                        <SelectItem value="Education">Education</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={createManualProblem} className="w-full">
                      Create Problem
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Manual Problems Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getProblemsForTab("my-problems").map((problem) => (
                <Card key={problem.id} className="h-full">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="mb-2">
                        {problem.domain}
                      </Badge>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingProblem(problem);
                            setManualProblemData({
                              title: problem.title,
                              description: problem.description,
                              domain: problem.domain,
                              tags: problem.tags.join(', '),
                              difficulty: problem.difficulty,
                              marketSize: problem.marketSize
                            });
                            setShowEditModal(true);
                          }}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteProblem(problem.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="text-lg leading-tight">
                      {problem.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mb-4 line-clamp-3">
                      {problem.description}
                    </CardDescription>
                    <Button className="w-full" onClick={() => router.push(`/concepts?problem=${problem.id}`)}>
                      <Link className="h-4 w-4 mr-2" />
                      Solve This
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}