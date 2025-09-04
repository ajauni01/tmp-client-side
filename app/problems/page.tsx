"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import NavBar from "@/components/navbar/NavBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Plus, Lightbulb, Search, Filter, Sparkles, Trash2, Edit3, Zap, Star, Globe, Book, Heart, Briefcase, TreePine, Palette, Gamepad2, Utensils, Link } from "lucide-react";

interface Problem {
  id: number;
  title: string;
  description: string;
  domain: string;
  tags: string[];
  difficulty: string;
  marketSize: string;
  isAiGenerated?: boolean;
  similarProblems?: Problem[];
  isGeneratingSimilar?: boolean;
}

export default function ProblemsPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeTab, setActiveTab] = useState("suggested");
  const [showSurveyModal, setShowSurveyModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [surveyData, setSurveyData] = useState({
    major: "",
    interests: [] as string[],
    dislikes: "",
    enjoys: "",
    competencies: [] as string[],
    businessInterests: [] as string[],
    futureVision: "",
    visionaryLevel: "",
    causes: [] as string[],
    other: ""
  });

  // Domain categories with icons and colors - covers all database domains
  const domains = [
    { id: "all", name: "All Problems", icon: Globe, color: "bg-blue-500", count: 0 },
    { id: "technology", name: "Technology", icon: Zap, color: "bg-purple-500", count: 0 },
    { id: "education", name: "Education", icon: Book, color: "bg-green-500", count: 0 },
    { id: "health", name: "Health", icon: Heart, color: "bg-red-500", count: 0 },
    { id: "business", name: "Business", icon: Briefcase, color: "bg-orange-500", count: 0 },
    { id: "finance", name: "Finance", icon: Star, color: "bg-yellow-500", count: 0 },
    { id: "e-commerce", name: "E-commerce", icon: Globe, color: "bg-purple-500", count: 0 },
    { id: "entertainment", name: "Entertainment", icon: Gamepad2, color: "bg-pink-500", count: 0 },
    { id: "fintech", name: "FinTech", icon: Zap, color: "bg-emerald-500", count: 0 },
    { id: "healthtech", name: "HealthTech", icon: Heart, color: "bg-cyan-500", count: 0 }
  ];

  // Survey options for better UX
  const surveyOptions = {
    interests: [
      "Technology & Innovation", "Healthcare & Medicine", "Education & Learning", 
      "Environmental Sustainability", "Finance & Economics", "Arts & Creativity",
      "Sports & Fitness", "Social Impact", "Business & Entrepreneurship", "Science & Research"
    ],
    competencies: [
      "Programming", "Design", "Marketing", "Sales", "Leadership", "Research",
      "Data Analysis", "Communication", "Project Management", "Problem Solving"
    ],
    businessInterests: [
      "B2B Solutions", "Consumer Products", "SaaS Platforms", "Mobile Apps",
      "E-commerce", "Consulting", "Non-profit", "Hardware", "Content Creation", "Services"
    ],
    causes: [
      "Climate Change", "Education Access", "Healthcare Equity", "Digital Divide",
      "Mental Health", "Food Security", "Economic Inequality", "Clean Energy", 
      "Social Justice", "Animal Welfare"
    ]
  };

  const [problems, setProblems] = useState<Problem[]>([]);
  const [isLoadingProblems, setIsLoadingProblems] = useState(true);

  // Load problems from database on component mount
  useEffect(() => {
    const loadProblems = async () => {
      try {
        const response = await fetch('/api/problems');
        if (response.ok) {
          const dbProblems = await response.json();
          // Transform database problems to match frontend interface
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
      } finally {
        setIsLoadingProblems(false);
      }
    };

    loadProblems();
  }, []);
  const [showManualEntryModal, setShowManualEntryModal] = useState(false);
  const [editingProblem, setEditingProblem] = useState<Problem | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [problemToDelete, setProblemToDelete] = useState<number | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [isMovingToConcepts, setIsMovingToConcepts] = useState(false);
  const [manualProblemData, setManualProblemData] = useState({
    title: "",
    description: "",
    domain: "",
    tags: "",
    difficulty: "",
    marketSize: ""
  });

  // Helper functions for managing problems
  
  // Get tab counts without domain filtering
  const getTabCount = (tab: string) => {
    if (tab === "suggested") {
      return problems.filter(p => p.isAiGenerated).length;
    } else if (tab === "my-problems") {
      return problems.filter(p => !p.isAiGenerated).length;
    }
    return problems.length;
  };

  const confirmDeleteProblem = (problemId: number) => {
    setProblemToDelete(problemId);
    setShowDeleteModal(true);
  };

  const deleteProblem = async () => {
    if (problemToDelete) {
      try {
        // Delete from database
        const response = await fetch(`/api/problems/${problemToDelete}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          // Update local state
          setProblems(prev => prev.map(problem => {
            // Remove similar problem from parent
            if (problem.similarProblems) {
              const updatedSimilarProblems = problem.similarProblems.filter(sp => sp.id !== problemToDelete);
              return { ...problem, similarProblems: updatedSimilarProblems };
            }
            return problem;
          }).filter(p => p.id !== problemToDelete)); // Remove main problem
        }
      } catch (error) {
        console.error('Error deleting problem:', error);
      } finally {
        setShowDeleteModal(false);
        setProblemToDelete(null);
      }
    }
  };

  const editProblem = (problem: Problem) => {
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
  };

  const updateProblem = async () => {
    console.log('updateProblem called', { editingProblem, manualProblemData });
    
    if (!editingProblem || !manualProblemData.title || !manualProblemData.description || !manualProblemData.domain) {
      console.log('Validation failed', { 
        hasEditingProblem: !!editingProblem,
        hasTitle: !!manualProblemData.title,
        hasDescription: !!manualProblemData.description,
        hasDomain: !!manualProblemData.domain
      });
      return;
    }

    try {
      console.log('Sending update request to:', `/api/problems/${editingProblem.id}`);
      
      // Update in database
      const response = await fetch(`/api/problems/${editingProblem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: manualProblemData.title,
          description: manualProblemData.description,
          domain: manualProblemData.domain,
          tags: manualProblemData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          difficulty: manualProblemData.difficulty,
          marketSize: manualProblemData.marketSize,
        })
      });

      console.log('Update response:', response.status, response.statusText);

      if (response.ok) {
        const updatedProblem = await response.json();
        console.log('Problem updated successfully:', updatedProblem);
        
        // Update local state
        setProblems(prev => prev.map(problem => 
          problem.id === editingProblem.id ? {
            ...updatedProblem,
            title: updatedProblem.title || updatedProblem.description.substring(0, 50),
            interestLevel: updatedProblem.interestLevel === 'very_interested' ? 'very-interested' : 
                          updatedProblem.interestLevel === 'not_interested' ? 'not-interested' : undefined,
          } : problem
        ));
      } else {
        const errorText = await response.text();
        console.error('Failed to update problem:', response.status, errorText);
        alert('Failed to update problem: ' + errorText);
      }
    } catch (error) {
      console.error('Error updating problem:', error);
      alert('Error updating problem: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setManualProblemData({
        title: "",
        description: "",
        domain: "",
        tags: "",
        difficulty: "",
        marketSize: ""
      });
      setShowEditModal(false);
      setEditingProblem(null);
    }
  };

  const moveToConcepts = async (problemId: number) => {
    const problem = problems.find(p => p.id === problemId);
    if (problem) {
      try {
        // Create concept from problem via API
        const response = await fetch(`/api/concepts/from-problem/${problemId}`, {
          method: 'POST'
        });

        if (response.ok) {
          const concept = await response.json();
          console.log('Problem moved to concepts:', concept);
          
          // Only remove from local state if the API call was successful
          setProblems(prev => prev.filter(p => p.id !== problemId));
          
          // Navigate to concepts page
          window.location.href = '/concepts';
        } else {
          const errorText = await response.text();
          console.error('Failed to move problem to concepts:', errorText);
          alert('Failed to move problem to concepts. Please try again.');
        }
      } catch (error) {
        console.error('Error moving problem to concepts:', error);
        alert('Error moving problem to concepts. Please try again.');
      }
    }
  };
// Function to manually add problem to generate startup ideas
  const addManualProblem = async () => {
    if (!manualProblemData.title || !manualProblemData.description || !manualProblemData.domain) {
      return;
    }

    try {
      // Save to database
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
        
        // Add to local state
        setProblems(prev => [...prev, {
          ...newProblem,
          title: newProblem.title || newProblem.description.substring(0, 50),
        }]);
      }
    } catch (error) {
      console.error('Error creating problem:', error);
    } finally {
      setManualProblemData({
        title: "",
        description: "",
        domain: "",
        tags: "",
        difficulty: "",
        marketSize: ""
      });
      setShowManualEntryModal(false);
      setActiveTab("my-problems");
    }
  };

  // Centralized domain matching function with enhanced mapping
  const isDomainMatch = (problemDomain: string, targetDomain: string) => {
    if (targetDomain === "all") return true;
    
    const problem = problemDomain.toLowerCase();
    const target = targetDomain.toLowerCase();
    
    // Direct matches
    if (problem === target ||
        problem.replace(/\s+/g, '-') === target ||
        problem.replace(/\s+/g, '') === target) {
      return true;
    }
    
    // Enhanced domain mapping for better categorization - covers all database domains
    const domainMappings: { [key: string]: string[] } = {
      "technology": ["tech", "software", "digital", "mobile", "app", "platform", "internet", "web", "ai", "machine learning", "automation", "programming", "language barriers", "connectivity"],
      "health": ["healthcare", "medical", "wellness", "mental health", "mental", "health", "fitness", "therapy", "hospital", "clinic", "medicine", "psychological", "psychiatry", "counseling", "wellbeing", "depression", "anxiety", "stress"],
      "education": ["learning", "school", "university", "academic", "training", "course", "student", "teacher", "educational", "business management education"],
      "business": ["business", "networking", "corporate", "enterprise", "startup", "entrepreneurship", "commerce", "management", "leadership", "teams"],
      "finance": ["financial", "money", "banking", "investment", "payment", "economic"],
      "e-commerce": ["e-commerce", "ecommerce", "online shopping", "retail", "marketplace", "consumer products", "products", "scientific research"],
      "entertainment": ["media", "gaming", "music", "film", "content", "creative", "art", "design", "streaming"],
      "fintech": ["fintech", "financial technology", "digital payment", "digital financial", "financial services", "payment technology"],
      "healthtech": ["healthtech", "healthcare technology", "telemedicine", "digital health", "medical technology", "health services", "healthcare facilities"]
    };
    
    // Check if problem domain contains keywords that map to target domain
    for (const [mappedDomain, keywords] of Object.entries(domainMappings)) {
      if (mappedDomain === target) {
        return keywords.some(keyword => problem.includes(keyword));
      }
    }
    
    // Reverse mapping - check if target domain keywords are in problem domain
    for (const [mappedDomain, keywords] of Object.entries(domainMappings)) {
      if (keywords.includes(target)) {
        return problem.includes(mappedDomain) || keywords.some(keyword => problem.includes(keyword));
      }
    }
    
    return false;
  };

  // Enhanced domain matching that checks title, description, and domain
  const isContentDomainMatch = (problem: Problem, targetDomain: string) => {
    if (targetDomain === "all") return true;
    
    // Check stored domain first
    if (isDomainMatch(problem.domain, targetDomain)) {
      return true;
    }
    
    // Check title and description content for domain keywords
    const content = `${problem.title} ${problem.description}`.toLowerCase();
    const target = targetDomain.toLowerCase();
    
    // Priority keywords that should match first (more specific terms)
    const priorityKeywords: { [key: string]: string[] } = {
      "health": ["mental health", "healthcare", "medical", "wellness", "psychological", "psychiatry"],
      "fintech": ["fintech", "financial technology", "digital payment"],
      "healthtech": ["healthtech", "healthcare technology", "telemedicine"],
      "e-commerce": ["e-commerce", "ecommerce", "online shopping"]
    };
    
    // Check priority keywords first
    if (priorityKeywords[target]) {
      const hasMatch = priorityKeywords[target].some(keyword => content.includes(keyword));
      if (hasMatch) return true;
    }
    
    const domainKeywords: { [key: string]: string[] } = {
      "health": ["health", "fitness", "therapy", "hospital", "clinic", "medicine", "counseling", "wellbeing", "depression", "anxiety", "stress"],
      "technology": ["tech", "software", "digital", "mobile", "app", "platform", "internet", "web", "ai", "programming", "automation", "language barriers", "connectivity"],
      "education": ["education", "learning", "school", "university", "student", "teacher", "academic", "training", "course", "business management education"],
      "business": ["business", "networking", "corporate", "enterprise", "startup", "entrepreneurship", "commerce", "management", "leadership", "teams"],
      "finance": ["finance", "financial", "money", "banking", "investment", "payment", "economic"],
      "e-commerce": ["retail", "marketplace", "consumer products", "products", "scientific research"],
      "entertainment": ["entertainment", "media", "gaming", "music", "film", "content", "creative", "art", "design", "streaming"],
      "fintech": ["digital financial", "financial services", "payment technology"],
      "healthtech": ["digital health", "medical technology", "health services", "healthcare facilities"]
    };
    
    const keywords = domainKeywords[target] || [];
    return keywords.some(keyword => content.includes(keyword));
  };

  // Filter problems by category, domain, and search
  const getProblemsForTab = (tab: string) => {
    // First filter by tab type
    let filtered = [...problems]; // Create a copy to avoid mutation
    
    if (tab === "suggested") {
      filtered = filtered.filter(p => p.isAiGenerated);
    } else if (tab === "my-problems") {
      filtered = filtered.filter(p => !p.isAiGenerated);
    }

    // Then filter by domain using enhanced content matching
    if (selectedDomain !== "all") {
      filtered = filtered.filter(problem => 
        isContentDomainMatch(problem, selectedDomain)
      );
    }

    // Finally filter by search term
    if (searchTerm) {
      filtered = filtered.filter(problem =>
        problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.domain.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  // Helper functions for survey data
  const toggleArrayItem = (array: string[], item: string) => {
    return array.includes(item) 
      ? array.filter(i => i !== item)
      : [...array, item];
  };

  // Get dynamic tab title based on selected domain
  const getTabTitle = (tab: string) => {
    if (tab === "suggested") {
      if (selectedDomain !== "all") {
        // Find the actual domain object for proper display name
        const domainObj = domains.find(d => d.id === selectedDomain);
        return domainObj ? domainObj.name : selectedDomain.charAt(0).toUpperCase() + selectedDomain.slice(1).replace(/-/g, ' ');
      }
      return "AI Generated Problems";
    } else if (tab === "my-problems") {
      return "My Problems";
    }
    return "Problems";
  };

  // Get count for the filtered tab - uses exact same filtering logic as getProblemsForTab
  const getFilteredTabCount = (tab: string) => {
    let filtered = [...problems];
    
    // Filter by tab type first
    if (tab === "suggested") {
      filtered = filtered.filter(p => p.isAiGenerated);
    } else if (tab === "my-problems") {
      filtered = filtered.filter(p => !p.isAiGenerated);
    }

    // Then apply domain filter using same logic
    if (selectedDomain !== "all") {
      filtered = filtered.filter(problem => 
        isContentDomainMatch(problem, selectedDomain)
      );
    }

    // Finally apply search filter
    if (searchTerm) {
      filtered = filtered.filter(problem =>
        problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.domain.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered.length;
  };

  // Generate problems using OpenAI based on comprehensive survey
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
        
        // Save each problem to database
        const savedProblems: Problem[] = [];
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
        
        // Add saved problems to local state
        setProblems(prev => [...prev, ...savedProblems]);
        setShowSurveyModal(false);
        setActiveTab("suggested");
        setSurveyData({
          major: "",
          interests: [],
          dislikes: "",
          enjoys: "",
          competencies: [],
          businessInterests: [],
          futureVision: "",
          visionaryLevel: "",
          causes: [],
          other: ""
        });
      }
    } catch (error) {
      console.error('Error generating problems:', error);
    }
    setIsGenerating(false);
  };

  // Generate similar problems for a specific problem
  const generateSimilarProblems = async (baseProblem: Problem) => {
    // Set loading state for this specific problem
    setProblems(prev => prev.map(p => 
      p.id === baseProblem.id 
        ? { ...p, isGeneratingSimilar: true }
        : p
    ));

    try {
      const response = await fetch('/api/problems/generate-similar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: baseProblem.description,
          domain: baseProblem.domain
        })
      });
      
      if (response.ok) {
        const similarProblems = await response.json();
        const formattedSimilarProblems = similarProblems.map((p: any) => ({
          ...p,
          id: p.id, // Use the ID from the backend
          isAiGenerated: true,
          tags: p.tags || []
        }));
        
        // Add similar problems as a nested array within the original problem
        setProblems(prev => prev.map(p => 
          p.id === baseProblem.id 
            ? { 
                ...p, 
                similarProblems: formattedSimilarProblems,
                isGeneratingSimilar: false 
              }
            : p
        ));
      }
    } catch (error) {
      console.error('Error generating similar problems:', error);
      // Remove loading state on error
      setProblems(prev => prev.map(p => 
        p.id === baseProblem.id 
          ? { ...p, isGeneratingSimilar: false }
          : p
      ));
    }
  };

  // Move problem to concepts (solve this functionality)
  const solveProblem = async (problem: Problem) => {
    try {
      setSelectedProblem(problem);
      setShowSuccessModal(true);
      console.log('Problem moved to concepts:', problem);
    } catch (error) {
      console.error('Error moving problem to concepts:', error);
    }
  };

  const proceedToConcepts = async () => {
    if (selectedProblem && !isMovingToConcepts) {
      setIsMovingToConcepts(true);
      try {
        // Create concept from problem via API
        const response = await fetch(`/api/concepts/from-problem/${selectedProblem.id}`, {
          method: 'POST'
        });

        if (response.ok) {
          const concept = await response.json();
          console.log('Problem moved to concepts:', concept);
          
          // Remove from local state
          setProblems(prev => prev.filter(p => p.id !== selectedProblem.id));
          setShowSuccessModal(false);
          setSelectedProblem(null);
          
          // Navigate to concepts page
          router.push('/concepts');
        } else {
          const errorText = await response.text();
          console.error('Failed to move problem to concepts:', errorText);
          alert('Failed to move problem to concepts. Please try again.');
        }
      } catch (error) {
        console.error('Error moving problem to concepts:', error);
        alert('Error moving problem to concepts. Please try again.');
      } finally {
        setIsMovingToConcepts(false);
      }
    }
  };

  // Generate new problems without replacing existing ones
  const handleGenerateClick = () => {
    setShowSurveyModal(true);
  };

  const ProblemCard = ({ problem }: { problem: Problem }) => {
    return (
      <Card className="hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {problem.isAiGenerated && (
                <Badge variant="secondary" className="mb-2 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700">
                  ✨ AI Generated
                </Badge>
              )}
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900 dark:text-blue-300 dark:border-blue-600">
                  {problem.domain}
                </Badge>
              </div>
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-white mb-2 leading-snug">
                {problem.title}
              </CardTitle>
            </div>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-blue-50 dark:hover:bg-gray-700" onClick={() => editProblem(problem)}>
                <Edit3 className="h-4 w-4 text-gray-400 hover:text-blue-500 dark:text-gray-500" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-red-50 dark:hover:bg-gray-700" onClick={() => confirmDeleteProblem(problem.id)}>
                <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500 dark:text-gray-500" />
              </Button>
            </div>
          </div>
          <CardDescription className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {problem.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2 mb-4">
            {problem.tags.map((tag: string) => (
              <Badge key={tag} variant="outline" className="text-xs px-2 py-1 bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 transition-colors dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
                {tag}
              </Badge>
            ))}
          </div>
          
          {/* Action Section */}
          <div className="space-y-3 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <div className="flex gap-2">
              {problem.isAiGenerated && !problem.similarProblems && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600"
                  onClick={() => generateSimilarProblems(problem)}
                  disabled={problem.isGeneratingSimilar}
                >
                  <Lightbulb className="h-4 w-4 mr-2" />
                  {problem.isGeneratingSimilar ? "Generating..." : "Generate Similar"}
                </Button>
              )}
              <Button 
                variant="default" 
                size="sm" 
                className={`${problem.isAiGenerated && !problem.similarProblems ? 'flex-1' : 'w-full'} bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md`}
                onClick={() => solveProblem(problem)}
              >
                <Link className="h-4 w-4 mr-2" />
                Solve This
              </Button>
            </div>
          </div>

          {/* Similar Problems Accordion */}
          {problem.similarProblems && problem.similarProblems.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="similar-problems" className="border-none">
                  <AccordionTrigger className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 py-2">
                    Similar Problems ({problem.similarProblems.length})
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pt-2">
                    {problem.similarProblems.map((similarProblem, index) => (
                      <div key={`similar-${problem.id}-${index}`} className="bg-white dark:bg-gray-600 p-3 rounded-lg border border-gray-200 dark:border-gray-500">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900 dark:text-blue-300 dark:border-blue-600">
                                {similarProblem.domain}
                              </Badge>
                            </div>
                            <h4 className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-1">
                              {similarProblem.title}
                            </h4>
                            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                              {similarProblem.description}
                            </p>
                          </div>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-red-50 dark:hover:bg-gray-700 ml-2" onClick={() => confirmDeleteProblem(similarProblem.id)}>
                            <Trash2 className="h-3 w-3 text-gray-400 hover:text-red-500 dark:text-gray-500" />
                          </Button>
                        </div>
                        
                        {/* Tags for similar problem */}
                        {similarProblem.tags && similarProblem.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {similarProblem.tags.map((tag: string) => (
                              <Badge key={tag} variant="outline" className="text-xs px-1.5 py-0.5 bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {/* Action button for similar problems */}
                        <div className="bg-gray-50 dark:bg-gray-700 p-2 rounded-md">
                          <Button 
                            variant="default" 
                            size="sm" 
                            className="w-full text-xs bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-sm"
                            onClick={() => solveProblem(similarProblem)}
                          >
                            <Link className="h-3 w-3 mr-2" />
                            Solve This
                          </Button>
                        </div>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <NavBar />
      <main className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Problem Ideation
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Discover and refine business problems worth solving
              </p>
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button 
                variant="outline"
                size="lg"
                onClick={() => setShowManualEntryModal(true)}
                className="border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add Problem
              </Button>
              
              <Button 
                onClick={handleGenerateClick}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                style={{
                  animation: "pulse 3s ease-in-out infinite"
                }}
                size="lg"
              >
                <Sparkles className="h-5 w-5 mr-2" />
                Generate Problems
                <Zap className="h-4 w-4 ml-2" />
              </Button>
            </div>



            {/* Survey Modal */}
            <Dialog open={showSurveyModal} onOpenChange={setShowSurveyModal}>
              <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    Tell Us About You
                  </DialogTitle>
                  <DialogDescription>
                    Help our AI generate personalized problem suggestions based on your interests, background, and aspirations.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  {/* Major */}
                  <div>
                    <Label htmlFor="major" className="text-sm font-medium">What is your major/field of study?</Label>
                    <Input
                      id="major"
                      placeholder="e.g., Computer Science, Business, Engineering..."
                      value={surveyData.major}
                      onChange={(e) => setSurveyData({...surveyData, major: e.target.value})}
                      className="mt-2"
                    />
                  </div>

                  {/* Interests */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">What are your interests? (Select all that apply)</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {surveyOptions.interests.map((interest) => (
                        <div key={interest} className="flex items-center space-x-2">
                          <Checkbox
                            id={`interest-${interest}`}
                            checked={surveyData.interests.includes(interest)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSurveyData({...surveyData, interests: [...surveyData.interests, interest]});
                              } else {
                                setSurveyData({...surveyData, interests: surveyData.interests.filter(i => i !== interest)});
                              }
                            }}
                          />
                          <Label htmlFor={`interest-${interest}`} className="text-sm">{interest}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Core Competencies */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">What are your core competencies? (Select all that apply)</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {surveyOptions.competencies.map((competency) => (
                        <div key={competency} className="flex items-center space-x-2">
                          <Checkbox
                            id={`competency-${competency}`}
                            checked={surveyData.competencies.includes(competency)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSurveyData({...surveyData, competencies: [...surveyData.competencies, competency]});
                              } else {
                                setSurveyData({...surveyData, competencies: surveyData.competencies.filter(c => c !== competency)});
                              }
                            }}
                          />
                          <Label htmlFor={`competency-${competency}`} className="text-sm">{competency}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Business Interests */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">What are your business interests? (Select all that apply)</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {surveyOptions.businessInterests.map((business) => (
                        <div key={business} className="flex items-center space-x-2">
                          <Checkbox
                            id={`business-${business}`}
                            checked={surveyData.businessInterests.includes(business)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSurveyData({...surveyData, businessInterests: [...surveyData.businessInterests, business]});
                              } else {
                                setSurveyData({...surveyData, businessInterests: surveyData.businessInterests.filter(b => b !== business)});
                              }
                            }}
                          />
                          <Label htmlFor={`business-${business}`} className="text-sm">{business}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* What do you dislike */}
                  <div>
                    <Label htmlFor="dislikes" className="text-sm font-medium">What do you dislike?</Label>
                    <Textarea
                      id="dislikes"
                      placeholder="e.g., repetitive tasks, poor user interfaces, inefficient processes..."
                      value={surveyData.dislikes}
                      onChange={(e) => setSurveyData({...surveyData, dislikes: e.target.value})}
                      className="mt-2"
                      rows={3}
                    />
                  </div>

                  {/* What do you enjoy */}
                  <div>
                    <Label htmlFor="enjoys" className="text-sm font-medium">What do you enjoy?</Label>
                    <Textarea
                      id="enjoys"
                      placeholder="e.g., solving complex problems, helping others, building innovative solutions..."
                      value={surveyData.enjoys}
                      onChange={(e) => setSurveyData({...surveyData, enjoys: e.target.value})}
                      className="mt-2"
                      rows={3}
                    />
                  </div>

                  {/* Future Vision */}
                  <div>
                    <Label htmlFor="futureVision" className="text-sm font-medium">Where do you see yourself in the next 10 years?</Label>
                    <Textarea
                      id="futureVision"
                      placeholder="e.g., leading a tech company, working in healthcare innovation, making an impact in education..."
                      value={surveyData.futureVision}
                      onChange={(e) => setSurveyData({...surveyData, futureVision: e.target.value})}
                      className="mt-2"
                      rows={3}
                    />
                  </div>

                  {/* Visionary Level */}
                  <div>
                    <Label htmlFor="visionaryLevel" className="text-sm font-medium">How visionary do you consider yourself?</Label>
                    <Select value={surveyData.visionaryLevel} onValueChange={(value) => setSurveyData({...surveyData, visionaryLevel: value})}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select your visionary level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="highly-visionary">Highly Visionary - I see opportunities others miss</SelectItem>
                        <SelectItem value="somewhat-visionary">Somewhat Visionary - I have good ideas occasionally</SelectItem>
                        <SelectItem value="practical">Practical - I focus on realistic solutions</SelectItem>
                        <SelectItem value="conservative">Conservative - I prefer proven approaches</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Causes */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">What causes or issues do you care about? (Select all that apply)</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {surveyOptions.causes.map((cause) => (
                        <div key={cause} className="flex items-center space-x-2">
                          <Checkbox
                            id={`cause-${cause}`}
                            checked={surveyData.causes.includes(cause)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSurveyData({...surveyData, causes: [...surveyData.causes, cause]});
                              } else {
                                setSurveyData({...surveyData, causes: surveyData.causes.filter(c => c !== cause)});
                              }
                            }}
                          />
                          <Label htmlFor={`cause-${cause}`} className="text-sm">{cause}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Other */}
                  <div>
                    <Label htmlFor="other" className="text-sm font-medium">Other (Please specify any additional thoughts or ideas)</Label>
                    <Textarea
                      id="other"
                      placeholder="Any other interests, goals, or ideas you'd like to share..."
                      value={surveyData.other}
                      onChange={(e) => setSurveyData({...surveyData, other: e.target.value})}
                      className="mt-2"
                      rows={3}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button 
                    onClick={generateProblems}
                    disabled={isGenerating}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    {isGenerating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Problems
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={() => setShowSurveyModal(false)}>
                    Cancel
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Manual Problem Entry Dialog */}
            <Dialog open={showManualEntryModal} onOpenChange={setShowManualEntryModal}>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5 text-blue-500" />
                    Add New Problem
                  </DialogTitle>
                  <DialogDescription>
                    Describe a business problem you've identified that you'd like to explore and validate.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="manual-title" className="text-sm font-medium">Problem Title</Label>
                    <Input
                      id="manual-title"
                      placeholder="e.g., Students lack access to quality computer science education"
                      value={manualProblemData.title}
                      onChange={(e) => setManualProblemData({...manualProblemData, title: e.target.value})}
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="manual-description" className="text-sm font-medium">Problem Description</Label>
                    <Textarea
                      id="manual-description"
                      placeholder="Provide a detailed description of the problem, who it affects, and why it matters..."
                      value={manualProblemData.description}
                      onChange={(e) => setManualProblemData({...manualProblemData, description: e.target.value})}
                      className="mt-2"
                      rows={4}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="manual-domain" className="text-sm font-medium">Domain</Label>
                    <Select value={manualProblemData.domain} onValueChange={(value) => setManualProblemData({...manualProblemData, domain: value})}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select problem domain" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Technology">Technology</SelectItem>
                        <SelectItem value="Education">Education</SelectItem>
                        <SelectItem value="Health">Health</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                        <SelectItem value="Environment">Environment</SelectItem>
                        <SelectItem value="Social">Social</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="Entertainment">Entertainment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="manual-tags" className="text-sm font-medium">Tags (comma-separated)</Label>
                    <Input
                      id="manual-tags"
                      placeholder="e.g., education, accessibility, technology"
                      value={manualProblemData.tags}
                      onChange={(e) => setManualProblemData({...manualProblemData, tags: e.target.value})}
                      className="mt-2"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="manual-difficulty" className="text-sm font-medium">Difficulty Level</Label>
                      <Select value={manualProblemData.difficulty} onValueChange={(value) => setManualProblemData({...manualProblemData, difficulty: value})}>
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Low">Low - Simple solution</SelectItem>
                          <SelectItem value="Medium">Medium - Moderate complexity</SelectItem>
                          <SelectItem value="High">High - Complex challenge</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="manual-market" className="text-sm font-medium">Market Size</Label>
                      <Select value={manualProblemData.marketSize} onValueChange={(value) => setManualProblemData({...manualProblemData, marketSize: value})}>
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder="Select market size" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Small">Small - Niche market</SelectItem>
                          <SelectItem value="Medium">Medium - Regional market</SelectItem>
                          <SelectItem value="Large">Large - Global market</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <Button variant="outline" onClick={() => setShowManualEntryModal(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={addManualProblem}
                    disabled={!manualProblemData.title || !manualProblemData.description || !manualProblemData.domain}
                  >
                    Add Problem
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
            <Input
              placeholder="Search problems..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>

          {/* Domain Categories - Only show if problems exist */}
          {problems.length > 0 && (
            <div className="mb-6">
              <div className="flex flex-wrap gap-3">
                {domains.map((domain) => {
                  const IconComponent = domain.icon;
                  const isSelected = selectedDomain === domain.id;
                  // Filter by current active tab first, then by domain for consistency
                  let tabFilteredProblems = problems;
                  if (activeTab === "suggested") {
                    tabFilteredProblems = problems.filter(p => p.isAiGenerated);
                  } else if (activeTab === "my-problems") {
                    tabFilteredProblems = problems.filter(p => !p.isAiGenerated);
                  }
                  
                  const domainProblems = domain.id === "all" 
                    ? tabFilteredProblems 
                    : tabFilteredProblems.filter(p => isContentDomainMatch(p, domain.id));
                  
                  // Only show domains that have problems
                  if (domainProblems.length === 0 && domain.id !== "all") return null;
                  
                  return (
                    <button
                      key={domain.id}
                      onClick={() => setSelectedDomain(domain.id)}
                      className={`flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium transition-all duration-200 transform hover:scale-105 ${
                        isSelected 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg' 
                          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-2 border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-gray-700 hover:border-blue-300 dark:hover:border-blue-500'
                      }`}
                    >
                      <IconComponent className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-blue-500'}`} />
                      {domain.name}
                      <Badge 
                        variant={isSelected ? "secondary" : "outline"} 
                        className={`ml-1 ${
                          isSelected 
                            ? 'bg-blue-400 text-white border-blue-300' 
                            : 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900 dark:text-blue-300 dark:border-blue-600'
                        }`}
                      >
                        {domainProblems.length}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="suggested" className="flex items-center gap-2">
              {getTabTitle("suggested")}
              <Badge variant="secondary" className="ml-1">
                {getFilteredTabCount("suggested")}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="my-problems" className="flex items-center gap-2">
              My Problems
              <Badge variant="secondary" className="ml-1">
                {getFilteredTabCount("my-problems")}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="suggested" className="space-y-6">
            {isLoadingProblems ? (
              <div className="text-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-300">Loading problems...</p>
              </div>
            ) : getProblemsForTab("suggested").length > 0 ? (
              <>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Problems generated by AI based on your survey responses. Use "Generate Similar" to explore variations or "Solve This" to proceed with development.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {getProblemsForTab("suggested").map((problem: Problem) => (
                    <ProblemCard key={problem.id} problem={problem} />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700 rounded-lg border-2 border-dashed border-blue-300 dark:border-gray-600">
                <Sparkles className="w-16 h-16 text-blue-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Ready to Discover Problems?
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md mx-auto">
                  Complete our comprehensive survey to generate personalized business problems tailored to your interests, skills, and aspirations.
                </p>
                <Button 
                  onClick={() => setShowSurveyModal(true)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
                  size="lg"
                >
                  <Star className="w-5 h-5 mr-2" />
                  Start Survey
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="my-problems" className="space-y-6">
            {isLoadingProblems ? (
              <div className="text-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-green-500 border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-300">Loading problems...</p>
              </div>
            ) : getProblemsForTab("my-problems").length > 0 ? (
              <>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Problems you've manually created. These are business problems you've identified and want to explore further.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {getProblemsForTab("my-problems").map((problem: Problem) => (
                    <ProblemCard key={problem.id} problem={problem} />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12 bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700 rounded-lg border-2 border-dashed border-green-300 dark:border-gray-600">
                <Plus className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No Manual Problems Yet
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md mx-auto">
                  Start by adding your own business problems that you've identified from your experience or research.
                </p>
                <Button 
                  onClick={() => setShowManualEntryModal(true)}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg"
                  size="lg"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Your First Problem
                </Button>
              </div>
            )}
          </TabsContent>


        </Tabs>
      </main>

      {/* Edit Problem Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Problem</DialogTitle>
            <DialogDescription>
              Update the details of your manually added problem.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div>
              <Label htmlFor="edit-title" className="text-sm font-medium">Problem Title</Label>
              <Input
                id="edit-title"
                placeholder="What's the main problem you want to solve?"
                value={manualProblemData.title}
                onChange={(e) => setManualProblemData({...manualProblemData, title: e.target.value})}
                className="mt-2"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-description" className="text-sm font-medium">Problem Description</Label>
              <Textarea
                id="edit-description"
                placeholder="Describe the problem in detail..."
                value={manualProblemData.description}
                onChange={(e) => setManualProblemData({...manualProblemData, description: e.target.value})}
                rows={4}
                className="mt-2"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-domain" className="text-sm font-medium">Domain</Label>
              <Select value={manualProblemData.domain} onValueChange={(value) => setManualProblemData({...manualProblemData, domain: value})}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select a domain" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Health">Health & Wellness</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Environment">Environment</SelectItem>
                  <SelectItem value="Social">Social Impact</SelectItem>
                  <SelectItem value="Entertainment">Entertainment</SelectItem>
                  <SelectItem value="Productivity">Productivity</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="edit-tags" className="text-sm font-medium">Tags (comma-separated)</Label>
              <Input
                id="edit-tags"
                placeholder="e.g., education, accessibility, technology"
                value={manualProblemData.tags}
                onChange={(e) => setManualProblemData({...manualProblemData, tags: e.target.value})}
                className="mt-2"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-difficulty" className="text-sm font-medium">Difficulty Level</Label>
                <Select value={manualProblemData.difficulty} onValueChange={(value) => setManualProblemData({...manualProblemData, difficulty: value})}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low - Simple solution</SelectItem>
                    <SelectItem value="Medium">Medium - Moderate complexity</SelectItem>
                    <SelectItem value="High">High - Complex challenge</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="edit-market" className="text-sm font-medium">Market Size</Label>
                <Select value={manualProblemData.marketSize} onValueChange={(value) => setManualProblemData({...manualProblemData, marketSize: value})}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select market size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Small">Small - Niche market</SelectItem>
                    <SelectItem value="Medium">Medium - Regional market</SelectItem>
                    <SelectItem value="Large">Large - Global market</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => {
              setShowEditModal(false);
              setEditingProblem(null);
              setManualProblemData({
                title: "",
                description: "",
                domain: "",
                tags: "",
                difficulty: "",
                marketSize: ""
              });
            }}>
              Cancel
            </Button>
            <Button 
              onClick={updateProblem}
              disabled={!manualProblemData.title || !manualProblemData.description || !manualProblemData.domain}
            >
              Update Problem
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Problem</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this problem? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end pt-4">
            <Button 
              variant="outline" 
              onClick={() => {
                setShowDeleteModal(false);
                setProblemToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={deleteProblem}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-green-600 text-xl font-bold">🎉 Great Choice!</DialogTitle>
            <DialogDescription className="text-gray-600 mt-4 leading-relaxed">
              Excellent! Your problem "{selectedProblem?.title}" is now being moved to the concept phase for further validation and development.
            </DialogDescription>
          </DialogHeader>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
            <p className="text-green-800 text-sm font-medium">
              Next Steps:
            </p>
            <ul className="text-green-700 text-sm mt-2 space-y-1">
              <li>• Define your target market</li>
              <li>• Validate the problem with potential customers</li>
              <li>• Develop your solution concept</li>
            </ul>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <Button 
              variant="outline" 
              onClick={() => {
                setShowSuccessModal(false);
                setSelectedProblem(null);
              }}
            >
              Stay Here
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700 text-white shadow-lg" 
              onClick={proceedToConcepts}
              disabled={isMovingToConcepts}
            >
              {isMovingToConcepts ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Moving...
                </>
              ) : (
                "Go to Concepts"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
