import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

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

interface ProblemState {
  // Core state
  problems: Problem[];
  isLoadingProblems: boolean;
  selectedDomain: string;
  searchTerm: string;
  activeTab: string;
  
  // Modal states
  showSurveyModal: boolean;
  showManualEntryModal: boolean;
  showEditModal: boolean;
  isGenerating: boolean;
  
  // Form data
  manualProblemData: {
    title: string;
    description: string;
    domain: string;
    tags: string;
    difficulty: string;
    marketSize: string;
  };
  
  editingProblem: Problem | null;
  
  // Survey data
  surveyData: {
    major: string;
    interests: string[];
    dislikes: string;
    enjoys: string;
    competencies: string[];
    businessInterests: string[];
    futureVision: string;
    visionaryLevel: string;
    causes: string[];
    problemSolving: string;
    timeCommitment: string;
    riskTolerance: string;
    teamPreference: string;
    businessModel: string;
    techComfort: string;
    marketFocus: string;
    impactLevel: string;
    resourceAccess: string;
    learningStyle: string;
    motivationSource: string;
  };
  
  // Actions
  setProblems: (problems: Problem[]) => void;
  addProblem: (problem: Problem) => void;
  updateProblem: (id: number, updates: Partial<Problem>) => void;
  deleteProblem: (id: number) => void;
  setLoadingProblems: (loading: boolean) => void;
  
  // Filters and search
  setSelectedDomain: (domain: string) => void;
  setSearchTerm: (term: string) => void;
  setActiveTab: (tab: string) => void;
  
  // Modals
  setShowSurveyModal: (show: boolean) => void;
  setShowManualEntryModal: (show: boolean) => void;
  setShowEditModal: (show: boolean) => void;
  setIsGenerating: (generating: boolean) => void;
  
  // Form data
  setManualProblemData: (data: Partial<ProblemState['manualProblemData']>) => void;
  resetManualProblemData: () => void;
  setEditingProblem: (problem: Problem | null) => void;
  
  // Survey data
  setSurveyData: (data: Partial<ProblemState['surveyData']>) => void;
  resetSurveyData: () => void;
  
  // Computed values
  getProblemsForTab: (tab: string) => Problem[];
  getFilteredTabCount: (tab: string) => number;
  getTabTitle: (tab: string) => string;
  isContentDomainMatch: (problem: Problem, targetDomain: string) => boolean;
}

const initialManualProblemData = {
  title: "",
  description: "",
  domain: "",
  tags: "",
  difficulty: "",
  marketSize: ""
};

const initialSurveyData = {
  major: "",
  interests: [] as string[],
  dislikes: "",
  enjoys: "",
  competencies: [] as string[],
  businessInterests: [] as string[],
  futureVision: "",
  visionaryLevel: "",
  causes: [] as string[],
  problemSolving: "",
  timeCommitment: "",
  riskTolerance: "",
  teamPreference: "",
  businessModel: "",
  techComfort: "",
  marketFocus: "",
  impactLevel: "",
  resourceAccess: "",
  learningStyle: "",
  motivationSource: "",
};

const domains = [
  { id: "technology", name: "Technology" },
  { id: "education", name: "Education" },
  { id: "health", name: "Health" },
  { id: "business", name: "Business Networking" },
  { id: "finance", name: "Finance" }
];

export const useProblemStore = create<ProblemState>()(
  devtools(
    (set, get) => ({
      // Initial state
      problems: [],
      isLoadingProblems: true,
      selectedDomain: "all",
      searchTerm: "",
      activeTab: "suggested",
      
      showSurveyModal: false,
      showManualEntryModal: false,
      showEditModal: false,
      isGenerating: false,
      
      manualProblemData: initialManualProblemData,
      editingProblem: null,
      surveyData: initialSurveyData,
      
      // Actions
      setProblems: (problems) => set({ problems }),
      
      addProblem: (problem) => set((state) => ({
        problems: [...state.problems, problem]
      })),
      
      updateProblem: (id, updates) => set((state) => ({
        problems: state.problems.map(p => p.id === id ? { ...p, ...updates } : p)
      })),
      
      deleteProblem: (id) => set((state) => ({
        problems: state.problems.filter(p => p.id !== id)
      })),
      
      setLoadingProblems: (loading) => set({ isLoadingProblems: loading }),
      
      // Filters and search
      setSelectedDomain: (domain) => set({ selectedDomain: domain }),
      setSearchTerm: (term) => set({ searchTerm: term }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      
      // Modals
      setShowSurveyModal: (show) => set({ showSurveyModal: show }),
      setShowManualEntryModal: (show) => set({ showManualEntryModal: show }),
      setShowEditModal: (show) => set({ showEditModal: show }),
      setIsGenerating: (generating) => set({ isGenerating: generating }),
      
      // Form data
      setManualProblemData: (data) => set((state) => ({
        manualProblemData: { ...state.manualProblemData, ...data }
      })),
      
      resetManualProblemData: () => set({ manualProblemData: initialManualProblemData }),
      
      setEditingProblem: (problem) => set({ editingProblem: problem }),
      
      // Survey data
      setSurveyData: (data) => set((state) => ({
        surveyData: { ...state.surveyData, ...data }
      })),
      
      resetSurveyData: () => set({ surveyData: initialSurveyData }),
      
      // Enhanced domain matching function
      isContentDomainMatch: (problem: Problem, targetDomain: string) => {
        if (targetDomain === "all") return true;
        
        // Check stored domain first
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
          
          // Enhanced domain mapping
          const domainMappings: { [key: string]: string[] } = {
            "technology": ["tech", "software", "digital", "mobile", "app", "platform", "internet", "web", "ai", "machine learning", "automation", "programming"],
            "health": ["healthcare", "medical", "wellness", "mental health", "fitness", "therapy", "hospital", "clinic", "medicine"],
            "education": ["learning", "school", "university", "academic", "training", "course", "student", "teacher", "educational"],
            "business": ["business networking", "networking", "corporate", "enterprise", "startup", "entrepreneurship", "commerce", "management"],
            "finance": ["financial", "money", "banking", "investment", "payment", "economic", "fintech", "financial technology"],
            "entertainment": ["media", "gaming", "music", "film", "content", "creative", "art", "design", "streaming"]
          };
          
          for (const [mappedDomain, keywords] of Object.entries(domainMappings)) {
            if (mappedDomain === target) {
              return keywords.some(keyword => problem.includes(keyword));
            }
          }
          
          for (const [mappedDomain, keywords] of Object.entries(domainMappings)) {
            if (keywords.includes(target)) {
              return problem.includes(mappedDomain) || keywords.some(keyword => problem.includes(keyword));
            }
          }
          
          return false;
        };
        
        if (isDomainMatch(problem.domain, targetDomain)) {
          return true;
        }
        
        // Check title and description content
        const content = `${problem.title} ${problem.description}`.toLowerCase();
        const target = targetDomain.toLowerCase();
        
        const domainKeywords: { [key: string]: string[] } = {
          "health": ["mental health", "healthcare", "medical", "wellness", "fitness", "therapy", "hospital", "clinic", "medicine", "health"],
          "technology": ["tech", "software", "digital", "mobile", "app", "platform", "internet", "web", "ai", "programming", "automation"],
          "education": ["education", "learning", "school", "university", "student", "teacher", "academic", "training", "course"],
          "business": ["business", "networking", "corporate", "enterprise", "startup", "entrepreneurship", "commerce", "management"],
          "finance": ["finance", "financial", "money", "banking", "investment", "payment", "economic", "fintech"]
        };
        
        const keywords = domainKeywords[target] || [];
        return keywords.some(keyword => content.includes(keyword));
      },
      
      // Computed values
      getProblemsForTab: (tab) => {
        const state = get();
        let filtered = [...state.problems];
        
        // Filter by tab type
        if (tab === "suggested") {
          filtered = filtered.filter(p => p.isAiGenerated);
        } else if (tab === "my-problems") {
          filtered = filtered.filter(p => !p.isAiGenerated);
        }
        
        // Filter by domain
        if (state.selectedDomain !== "all") {
          filtered = filtered.filter(problem => 
            state.isContentDomainMatch(problem, state.selectedDomain)
          );
        }
        
        // Filter by search term
        if (state.searchTerm) {
          filtered = filtered.filter(problem =>
            problem.title.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
            problem.description.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
            problem.domain.toLowerCase().includes(state.searchTerm.toLowerCase())
          );
        }
        
        return filtered;
      },
      
      getFilteredTabCount: (tab) => {
        const state = get();
        return state.getProblemsForTab(tab).length;
      },
      
      getTabTitle: (tab) => {
        const state = get();
        if (tab === "suggested") {
          if (state.selectedDomain !== "all") {
            const domainObj = domains.find(d => d.id === state.selectedDomain);
            return domainObj ? domainObj.name : state.selectedDomain.charAt(0).toUpperCase() + state.selectedDomain.slice(1).replace(/-/g, ' ');
          }
          return "AI Generated Problems";
        } else if (tab === "my-problems") {
          return "My Problems";
        }
        return "Problems";
      }
    }),
    {
      name: 'problem-store',
    }
  )
);