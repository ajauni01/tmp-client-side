import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

interface Problem {
  id: number;
  title: string;
  description: string;
  domain: string;
  tags: string[];
  difficulty: string;
  marketSize: string;
  isAiGenerated?: boolean;
}

export function useProblemsWithQuery() {
  const queryClient = useQueryClient();
  
  // Local UI state only
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("suggested");
  
  // Server state with TanStack Query
  const { data: problems = [], isLoading } = useQuery({
    queryKey: ["/api/problems"],
    queryFn: async () => {
      const response = await fetch("/api/problems");
      if (!response.ok) throw new Error("Failed to fetch problems");
      return response.json();
    },
  });

  // Mutations
  const addProblemMutation = useMutation({
    mutationFn: async (newProblem: Omit<Problem, "id">) => {
      const response = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProblem),
      });
      if (!response.ok) throw new Error("Failed to create problem");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/problems"] });
    },
  });

  const deleteProblemMutation = useMutation({
    mutationFn: async (problemId: number) => {
      const response = await fetch(`/api/problems/${problemId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete problem");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/problems"] });
    },
  });

  // Computed values
  const getFilteredProblems = (tab: string) => {
    let filtered = [...problems];
    
    if (tab === "suggested") {
      filtered = filtered.filter(p => p.isAiGenerated);
    } else if (tab === "my-problems") {
      filtered = filtered.filter(p => !p.isAiGenerated);
    }

    if (selectedDomain !== "all") {
      filtered = filtered.filter(problem => 
        problem.domain.toLowerCase().includes(selectedDomain.toLowerCase())
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(problem =>
        problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  return {
    // Data
    problems,
    isLoading,
    
    // Local state
    selectedDomain,
    setSelectedDomain,
    searchTerm,
    setSearchTerm,
    activeTab,
    setActiveTab,
    
    // Actions
    addProblem: addProblemMutation.mutate,
    deleteProblem: deleteProblemMutation.mutate,
    
    // Computed
    getFilteredProblems,
    
    // Loading states
    isCreating: addProblemMutation.isPending,
    isDeleting: deleteProblemMutation.isPending,
  };
}