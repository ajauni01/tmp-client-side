// Central store exports for clean imports
export { useProblemStore } from './problemStore';
export { useAuthStore } from './authStore';
export { useUIStore } from './uiStore';

// Store initialization utility
export function initializeStores() {
  // Auto-load initial data on app startup
  if (typeof window !== 'undefined') {
    // Initialize auth state
    const { setLoading } = useAuthStore.getState();
    setLoading(true);
    
    // Load problems from server
    const { setLoadingProblems } = useProblemStore.getState();
    setLoadingProblems(true);
  }
}

// Utility to reset all stores (useful for logout)
export function resetAllStores() {
  useProblemStore.setState({
    problems: [],
    selectedDomain: "all",
    searchTerm: "",
    activeTab: "suggested",
    showSurveyModal: false,
    showManualEntryModal: false,
    showEditModal: false,
    isGenerating: false,
    manualProblemData: {
      title: "",
      description: "",
      domain: "",
      tags: "",
      difficulty: "",
      marketSize: ""
    },
    editingProblem: null,
    surveyData: {
      major: "",
      interests: [],
      dislikes: "",
      enjoys: "",
      competencies: [],
      businessInterests: [],
      futureVision: "",
      visionaryLevel: "",
      causes: [],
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
    }
  });
  
  useUIStore.setState({
    mobileMenuOpen: false,
    showProfileModal: false,
    toasts: []
  });
}