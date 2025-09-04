'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { CheckCircle, Circle, Star, Trophy, Zap, Target, Sparkles, PartyPopper } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Milestone {
  id: string
  title: string
  description: string
  points: number
  icon: React.ReactNode
  unlocked: boolean
  completed: boolean
  category: 'problems' | 'validation' | 'journeys' | 'general'
}

interface UserProgress {
  totalPoints: number
  level: number
  problemsCreated: number
  validationsCompleted: number
  journeysCreated: number
  milestones: Milestone[]
}

interface CelebrationModalProps {
  milestone: Milestone
  onClose: () => void
}

function CelebrationModal({ milestone, onClose }: CelebrationModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.5, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.5, y: 50 }}
        className="bg-white rounded-xl p-8 max-w-md mx-4 text-center relative overflow-hidden"
      >
        {/* Confetti Background */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
              initial={{ 
                x: Math.random() * 400,
                y: -10,
                rotate: 0,
                opacity: 1
              }}
              animate={{ 
                y: 400,
                rotate: 360,
                opacity: 0
              }}
              transition={{ 
                duration: 2,
                delay: Math.random() * 0.5,
                ease: "easeOut"
              }}
            />
          ))}
        </div>

        {/* Content */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 300 }}
          className="mb-4"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="h-10 w-10 text-white" />
          </div>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-2xl font-bold text-gray-900 mb-2"
        >
          🎉 Milestone Unlocked!
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex items-center justify-center space-x-2 mb-3"
        >
          {milestone.icon}
          <h3 className="text-lg font-semibold text-gray-800">
            {milestone.title}
          </h3>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="text-gray-600 mb-4"
        >
          {milestone.description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
          className="flex items-center justify-center space-x-2 mb-6"
        >
          <Star className="h-5 w-5 text-amber-500" />
          <span className="text-xl font-bold text-purple-600">
            +{milestone.points} points
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <Button 
            onClick={onClose}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
          >
            Continue Building! 🚀
          </Button>
        </motion.div>
      </motion.div>
    </div>
  )
}

interface ProgressTrackerProps {
  problemsCount: number
  validationsCount: number
  journeysCount: number
}

export default function ProgressTracker({ 
  problemsCount = 0, 
  validationsCount = 0, 
  journeysCount = 0 
}: ProgressTrackerProps) {
  const [showCelebration, setShowCelebration] = useState<Milestone | null>(null)
  const [progress, setProgress] = useState<UserProgress>({
    totalPoints: 0,
    level: 1,
    problemsCreated: 0,
    validationsCompleted: 0,
    journeysCreated: 0,
    milestones: []
  })

  // Define milestones
  const allMilestones: Milestone[] = [
    {
      id: 'first-problem',
      title: 'Problem Explorer',
      description: 'Created your first business problem',
      points: 50,
      icon: <Target className="h-5 w-5 text-amber-500" />,
      unlocked: problemsCount >= 1,
      completed: false,
      category: 'problems'
    },
    {
      id: 'problem-collector',
      title: 'Problem Collector',
      description: 'Discovered 5 business problems',
      points: 100,
      icon: <Zap className="h-5 w-5 text-amber-600" />,
      unlocked: problemsCount >= 5,
      completed: false,
      category: 'problems'
    },
    {
      id: 'first-validation',
      title: 'Concept Creator',
      description: 'Built your first startup concept',
      points: 75,
      icon: <CheckCircle className="h-5 w-5 text-green-500" />,
      unlocked: validationsCount >= 1,
      completed: false,
      category: 'validation'
    },
    {
      id: 'validation-master',
      title: 'Validation Master',
      description: 'Validated 3 startup concepts',
      points: 150,
      icon: <Sparkles className="h-5 w-5 text-green-600" />,
      unlocked: validationsCount >= 3,
      completed: false,
      category: 'validation'
    },
    {
      id: 'first-journey',
      title: 'Journey Mapper',
      description: 'Created your first customer journey',
      points: 75,
      icon: <Star className="h-5 w-5 text-blue-500" />,
      unlocked: journeysCount >= 1,
      completed: false,
      category: 'journeys'
    },
    {
      id: 'journey-architect',
      title: 'Journey Architect',
      description: 'Mapped 3 customer journeys',
      points: 150,
      icon: <Trophy className="h-5 w-5 text-blue-600" />,
      unlocked: journeysCount >= 3,
      completed: false,
      category: 'journeys'
    },
    {
      id: 'startup-builder',
      title: 'Startup Builder',
      description: 'Completed the full startup development cycle',
      points: 300,
      icon: <PartyPopper className="h-5 w-5 text-purple-600" />,
      unlocked: problemsCount >= 1 && validationsCount >= 1 && journeysCount >= 1,
      completed: false,
      category: 'general'
    }
  ]

  // Check for newly unlocked milestones
  useEffect(() => {
    const updatedMilestones = allMilestones.map(milestone => {
      const wasCompleted = progress.milestones.find(m => m.id === milestone.id)?.completed || false
      const isNowUnlocked = milestone.unlocked && !wasCompleted
      
      if (isNowUnlocked) {
        // Show celebration for newly unlocked milestone
        setTimeout(() => setShowCelebration(milestone), 500)
        return { ...milestone, completed: true }
      }
      
      return { ...milestone, completed: wasCompleted }
    })

    const totalPoints = updatedMilestones
      .filter(m => m.completed)
      .reduce((sum, m) => sum + m.points, 0)

    const level = Math.floor(totalPoints / 200) + 1

    setProgress({
      totalPoints,
      level,
      problemsCreated: problemsCount,
      validationsCompleted: validationsCount,
      journeysCreated: journeysCount,
      milestones: updatedMilestones
    })
  }, [problemsCount, validationsCount, journeysCount])

  const nextLevelPoints = progress.level * 200
  const currentLevelProgress = (progress.totalPoints % 200) / 200 * 100

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'problems': return 'text-amber-600 bg-amber-50 border-amber-200'
      case 'validation': return 'text-green-600 bg-green-50 border-green-200'
      case 'journeys': return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'general': return 'text-purple-600 bg-purple-50 border-purple-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  return (
    <>
      <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-purple-600" />
              <span>Your Progress</span>
            </div>
            <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
              Level {progress.level}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Level Progress */}
          <div>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Level Progress</span>
              <span>{progress.totalPoints} / {nextLevelPoints} points</span>
            </div>
            <Progress value={currentLevelProgress} className="h-3" />
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-600">{problemsCount}</div>
              <div className="text-xs text-gray-500">Problems</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{validationsCount}</div>
              <div className="text-xs text-gray-500">Concepts</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{journeysCount}</div>
              <div className="text-xs text-gray-500">Journeys</div>
            </div>
          </div>

          {/* Recent Milestones */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3 flex items-center space-x-2">
              <Star className="h-4 w-4 text-amber-500" />
              <span>Milestones</span>
            </h4>
            <div className="space-y-2">
              {progress.milestones.slice(0, 4).map((milestone) => (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    milestone.completed 
                      ? 'bg-green-50 border-green-200' 
                      : milestone.unlocked 
                        ? getCategoryColor(milestone.category)
                        : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {milestone.completed ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : milestone.unlocked ? (
                      milestone.icon
                    ) : (
                      <Circle className="h-5 w-5 text-gray-400" />
                    )}
                    <div>
                      <div className="text-sm font-medium text-gray-800">
                        {milestone.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {milestone.description}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-purple-600">
                    +{milestone.points}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Celebration Modal */}
      <AnimatePresence>
        {showCelebration && (
          <CelebrationModal
            milestone={showCelebration}
            onClose={() => setShowCelebration(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}