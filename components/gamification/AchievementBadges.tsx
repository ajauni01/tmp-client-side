'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Trophy, 
  Star, 
  Zap, 
  Target, 
  Brain, 
  Rocket, 
  Crown, 
  Medal,
  Award,
  Sparkles,
  CheckCircle,
  Lock
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Achievement {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  category: 'exploration' | 'validation' | 'completion' | 'mastery' | 'special'
  tier: 'bronze' | 'silver' | 'gold' | 'platinum'
  points: number
  unlocked: boolean
  completed: boolean
  progress: number
  maxProgress: number
  unlockedAt?: Date
}

interface AchievementBadgesProps {
  problemsCount: number
  validationsCount: number
  journeysCount: number
  userLevel: number
  totalPoints: number
}

export default function AchievementBadges({
  problemsCount = 0,
  validationsCount = 0,
  journeysCount = 0,
  userLevel = 1,
  totalPoints = 0
}: AchievementBadgesProps) {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  // Define all achievements
  const allAchievements: Achievement[] = [
    // Exploration Category
    {
      id: 'first-steps',
      title: 'First Steps',
      description: 'Created your first problem - every journey begins with a single step!',
      icon: <Target className="h-6 w-6" />,
      category: 'exploration',
      tier: 'bronze',
      points: 50,
      unlocked: problemsCount >= 1,
      completed: problemsCount >= 1,
      progress: Math.min(problemsCount, 1),
      maxProgress: 1
    },
    {
      id: 'problem-hunter',
      title: 'Problem Hunter',
      description: 'Discovered 5 business problems - you have a keen eye for opportunities!',
      icon: <Zap className="h-6 w-6" />,
      category: 'exploration',
      tier: 'silver',
      points: 100,
      unlocked: problemsCount >= 5,
      completed: problemsCount >= 5,
      progress: Math.min(problemsCount, 5),
      maxProgress: 5
    },
    {
      id: 'opportunity-master',
      title: 'Opportunity Master',
      description: 'Found 10 problems - you see opportunities everywhere!',
      icon: <Brain className="h-6 w-6" />,
      category: 'exploration',
      tier: 'gold',
      points: 200,
      unlocked: problemsCount >= 10,
      completed: problemsCount >= 10,
      progress: Math.min(problemsCount, 10),
      maxProgress: 10
    },

    // Validation Category
    {
      id: 'concept-creator',
      title: 'Concept Creator',
      description: 'Built your first startup concept - from idea to reality!',
      icon: <CheckCircle className="h-6 w-6" />,
      category: 'validation',
      tier: 'bronze',
      points: 75,
      unlocked: validationsCount >= 1,
      completed: validationsCount >= 1,
      progress: Math.min(validationsCount, 1),
      maxProgress: 1
    },
    {
      id: 'validation-expert',
      title: 'Validation Expert',
      description: 'Validated 3 concepts - you know how to test your ideas!',
      icon: <Medal className="h-6 w-6" />,
      category: 'validation',
      tier: 'silver',
      points: 150,
      unlocked: validationsCount >= 3,
      completed: validationsCount >= 3,
      progress: Math.min(validationsCount, 3),
      maxProgress: 3
    },
    {
      id: 'concept-architect',
      title: 'Concept Architect',
      description: 'Created 5 validated concepts - you\'re building an empire!',
      icon: <Crown className="h-6 w-6" />,
      category: 'validation',
      tier: 'gold',
      points: 250,
      unlocked: validationsCount >= 5,
      completed: validationsCount >= 5,
      progress: Math.min(validationsCount, 5),
      maxProgress: 5
    },

    // Completion Category
    {
      id: 'journey-mapper',
      title: 'Journey Mapper',
      description: 'Mapped your first customer journey - understanding your users!',
      icon: <Star className="h-6 w-6" />,
      category: 'completion',
      tier: 'bronze',
      points: 75,
      unlocked: journeysCount >= 1,
      completed: journeysCount >= 1,
      progress: Math.min(journeysCount, 1),
      maxProgress: 1
    },
    {
      id: 'experience-designer',
      title: 'Experience Designer',
      description: 'Created 3 customer journeys - you craft amazing experiences!',
      icon: <Sparkles className="h-6 w-6" />,
      category: 'completion',
      tier: 'silver',
      points: 150,
      unlocked: journeysCount >= 3,
      completed: journeysCount >= 3,
      progress: Math.min(journeysCount, 3),
      maxProgress: 3
    },
    {
      id: 'startup-builder',
      title: 'Startup Builder',
      description: 'Completed the full cycle - problem, validation, and journey!',
      icon: <Rocket className="h-6 w-6" />,
      category: 'completion',
      tier: 'gold',
      points: 300,
      unlocked: problemsCount >= 1 && validationsCount >= 1 && journeysCount >= 1,
      completed: problemsCount >= 1 && validationsCount >= 1 && journeysCount >= 1,
      progress: [problemsCount >= 1, validationsCount >= 1, journeysCount >= 1].filter(Boolean).length,
      maxProgress: 3
    },

    // Mastery Category
    {
      id: 'level-5',
      title: 'Rising Star',
      description: 'Reached level 5 - your startup skills are growing!',
      icon: <Award className="h-6 w-6" />,
      category: 'mastery',
      tier: 'silver',
      points: 100,
      unlocked: userLevel >= 5,
      completed: userLevel >= 5,
      progress: Math.min(userLevel, 5),
      maxProgress: 5
    },
    {
      id: 'level-10',
      title: 'Startup Veteran',
      description: 'Reached level 10 - you\'re becoming a true entrepreneur!',
      icon: <Trophy className="h-6 w-6" />,
      category: 'mastery',
      tier: 'gold',
      points: 200,
      unlocked: userLevel >= 10,
      completed: userLevel >= 10,
      progress: Math.min(userLevel, 10),
      maxProgress: 10
    }
  ]

  useEffect(() => {
    setAchievements(allAchievements)
  }, [problemsCount, validationsCount, journeysCount, userLevel, totalPoints])

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'bronze': return 'text-amber-600 bg-amber-50 border-amber-200'
      case 'silver': return 'text-gray-600 bg-gray-50 border-gray-200'
      case 'gold': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'platinum': return 'text-purple-600 bg-purple-50 border-purple-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'exploration': return 'text-blue-600 bg-blue-50'
      case 'validation': return 'text-green-600 bg-green-50'
      case 'completion': return 'text-purple-600 bg-purple-50'
      case 'mastery': return 'text-orange-600 bg-orange-50'
      case 'special': return 'text-pink-600 bg-pink-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const filteredAchievements = achievements.filter(achievement => {
    if (selectedCategory === 'all') return true
    if (selectedCategory === 'completed') return achievement.completed
    if (selectedCategory === 'unlocked') return achievement.unlocked && !achievement.completed
    return achievement.category === selectedCategory
  })

  const completedCount = achievements.filter(a => a.completed).length
  const totalAchievements = achievements.length

  const categories = [
    { id: 'all', name: 'All', count: totalAchievements },
    { id: 'completed', name: 'Completed', count: completedCount },
    { id: 'unlocked', name: 'In Progress', count: achievements.filter(a => a.unlocked && !a.completed).length }
  ]

  return (
    <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Trophy className="h-5 w-5 text-orange-600" />
            <span>Achievements</span>
          </div>
          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
            {completedCount}/{totalAchievements}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="text-xs"
            >
              {category.name} ({category.count})
            </Button>
          ))}
        </div>

        {/* Achievement List */}
        <div className="space-y-2 max-h-60 overflow-y-auto">
          <AnimatePresence>
            {filteredAchievements.slice(0, 6).map((achievement) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`flex items-center space-x-3 p-2 rounded-lg border transition-all ${
                  achievement.completed
                    ? 'bg-green-50 border-green-200'
                    : achievement.unlocked
                      ? getTierColor(achievement.tier)
                      : 'bg-gray-50 border-gray-200 opacity-60'
                }`}
              >
                {/* Icon */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  achievement.completed
                    ? 'bg-green-100 text-green-600'
                    : achievement.unlocked
                      ? getCategoryColor(achievement.category)
                      : 'bg-gray-100 text-gray-400'
                }`}>
                  {achievement.completed ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : achievement.unlocked ? (
                    achievement.icon
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="font-medium text-xs text-gray-800 truncate">
                      {achievement.title}
                    </h4>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getTierColor(achievement.tier)}`}
                    >
                      {achievement.tier}
                    </Badge>
                  </div>
                  
                  {/* Progress Bar */}
                  {achievement.unlocked && !achievement.completed && (
                    <div className="space-y-1">
                      <Progress 
                        value={(achievement.progress / achievement.maxProgress) * 100} 
                        className="h-1"
                      />
                    </div>
                  )}
                </div>

                {/* Points */}
                <div className="flex-shrink-0 text-right">
                  <div className="text-xs font-bold text-orange-600">
                    +{achievement.points}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredAchievements.length === 0 && (
          <div className="text-center py-4 text-gray-500">
            <Trophy className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-xs">No achievements yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}