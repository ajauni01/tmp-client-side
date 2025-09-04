"use client";

import NavBar from "@/components/navbar/NavBar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string;
}

interface DashboardStats {
  totalProblems: number;
  aiGeneratedProblems: number;
  manualProblems: number;
  conceptsValidated: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalProblems: 0,
    aiGeneratedProblems: 0,
    manualProblems: 0,
    conceptsValidated: 0
  });

  // Fetch user's problems for stats
  const { data: problems = [] } = useQuery({
    queryKey: ["/api/problems"],
    enabled: !!user, // Only fetch when user is authenticated
    queryFn: () => fetch('/api/problems', { credentials: 'include' }).then(res => res.json())
  });

  // Calculate stats when problems data changes
  useEffect(() => {
    if (Array.isArray(problems) && problems.length > 0) {
      const aiGenerated = problems.filter((p: any) => p.is_ai_generated || p.isAiGenerated).length;
      const manual = problems.filter((p: any) => !(p.is_ai_generated || p.isAiGenerated)).length;
      
      setStats({
        totalProblems: problems.length,
        aiGeneratedProblems: aiGenerated,
        manualProblems: manual,
        conceptsValidated: 0 // Will be updated when concepts are implemented
      });
    }
  }, [problems]);

  const getDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    } else if (user?.firstName) {
      return user.firstName;
    } else if (user?.email) {
      return user.email.split('@')[0];
    }
    return "Student";
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      <NavBar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Hey {getDisplayName()}! 🚀 Ready to build something amazing?
          </h1>
          <p className="text-lg text-muted-foreground">
            Continue building your startup with AI-powered tools and insights
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Problems Found
                </CardTitle>
                <div className="h-8 w-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 text-lg">
                    💡
                  </span>
                </div>
              </div>
              <CardDescription className="text-3xl font-bold text-foreground">
                {stats.totalProblems}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {stats.aiGeneratedProblems} AI generated, {stats.manualProblems} manual
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Concepts Validated
                </CardTitle>
                <div className="h-8 w-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <span className="text-green-600 dark:text-green-400 text-lg">
                    ✅
                  </span>
                </div>
              </div>
              <CardDescription className="text-3xl font-bold text-foreground">
                2
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                67% completion rate
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Journey Maps
                </CardTitle>
                <div className="h-8 w-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 dark:text-purple-400 text-lg">
                    🗺️
                  </span>
                </div>
              </div>
              <CardDescription className="text-3xl font-bold text-foreground">
                1
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">5 steps mapped</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Achievement Level
                </CardTitle>
                <div className="h-8 w-8 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 dark:text-orange-400 text-lg">
                    🏆
                  </span>
                </div>
              </div>
              <CardDescription className="text-3xl font-bold text-foreground">
                3
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">150 total points</p>
            </CardContent>
          </Card>
        </div>

        {/* Feature Sections */}
        <div className="space-y-8">
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-foreground flex items-center gap-3">
                  <span className="h-8 w-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    💡
                  </span>
                  Problem Discovery
                </h2>
                <p className="text-muted-foreground mt-1">
                  Identify and explore business opportunities
                </p>
              </div>
            </div>
            <Card>
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-4">
                  Start discovering problems to solve...
                </p>
                <Link href="/problems">
                  <Button>Explore Problems</Button>
                </Link>
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-foreground flex items-center gap-3">
                  <span className="h-8 w-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    ✅
                  </span>
                  Concept Validation
                </h2>
                <p className="text-muted-foreground mt-1">
                  Validate your startup ideas with structured frameworks
                </p>
              </div>
            </div>
            <Card>
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-4">
                  Build and validate your concepts...
                </p>
                <Link href="/concepts">
                  <Button>Start Validation</Button>
                </Link>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
}