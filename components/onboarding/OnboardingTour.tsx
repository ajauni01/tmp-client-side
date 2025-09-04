'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { X, ArrowRight, ArrowLeft, Lightbulb, CheckSquare, Map, Sparkles, Brain, Target } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface TourStep {
  id: string
  title: string
  description: string
  aiMessage: string
  icon: React.ReactNode
  position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  highlightSelector?: string
  action?: {
    text: string
    href?: string
    onClick?: () => void
  }
}

interface OnboardingTourProps {
  onComplete: () => void
  onSkip: () => void
}

const tourSteps: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Startup Builder! 🚀',
    description: 'I\'m your AI guide, here to help you build your startup from idea to launch!',
    aiMessage: 'Hey there, future entrepreneur! Ready to turn your ideas into reality? Let me show you around!',
    icon: <Sparkles className="h-6 w-6 text-purple-500" />,
    position: 'center'
  },
  {
    id: 'problem-ideation',
    title: 'Problem Ideation',
    description: 'Start by discovering business problems worth solving. I can help generate ideas based on your background!',
    aiMessage: 'Every great startup begins with a problem! Let\'s find yours using AI-powered discovery.',
    icon: <Lightbulb className="h-6 w-6 text-amber-500" />,
    position: 'top-left',
    action: {
      text: 'Explore Problems',
      href: '/problems'
    }
  },
  {
    id: 'concept-development',
    title: 'Concept Development',
    description: 'Turn promising problems into validated startup concepts with AI assistance.',
    aiMessage: 'Got a problem? Great! Now let\'s develop it into a compelling startup concept that customers will love.',
    icon: <CheckSquare className="h-6 w-6 text-green-500" />,
    position: 'center',
    action: {
      text: 'Build Concepts',
      href: '/validation'
    }
  },
  {
    id: 'journey-mapping',
    title: 'Customer Journey Maps',
    description: 'Map out how customers will interact with your solution from discovery to success.',
    aiMessage: 'Understanding your customer\'s journey is key! Let\'s visualize their path to success with your product.',
    icon: <Map className="h-6 w-6 text-blue-500" />,
    position: 'bottom-right',
    action: {
      text: 'Create Journeys',
      href: '/journeys'
    }
  },
  {
    id: 'ai-powered',
    title: 'AI-Powered Everything',
    description: 'Get personalized suggestions, generate content, and receive expert guidance throughout your journey.',
    aiMessage: 'I\'m here whenever you need help! From generating problems to creating business plans, I\'ve got your back.',
    icon: <Brain className="h-6 w-6 text-purple-500" />,
    position: 'center'
  },
  {
    id: 'ready-to-start',
    title: 'Ready to Start Building?',
    description: 'You\'re all set! Begin with problem discovery or jump into any section. Remember, I\'m always here to help.',
    aiMessage: 'You\'ve got this! Start wherever feels right - there\'s no wrong way to begin your startup journey.',
    icon: <Target className="h-6 w-6 text-emerald-500" />,
    position: 'center',
    action: {
      text: 'Start Building',
      href: '/problems'
    }
  }
]

export default function OnboardingTour({ onComplete, onSkip }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [showAI, setShowAI] = useState(true)

  useEffect(() => {
    // Show AI character animation on mount
    const timer = setTimeout(() => setShowAI(true), 500)
    return () => clearTimeout(timer)
  }, [])

  const currentStepData = tourSteps[currentStep]
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === tourSteps.length - 1

  const handleNext = () => {
    if (isLastStep) {
      onComplete()
    } else {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleAction = () => {
    if (currentStepData.action?.href) {
      window.location.href = currentStepData.action.href
    } else if (currentStepData.action?.onClick) {
      currentStepData.action.onClick()
    }
    onComplete()
  }

  const getPositionClasses = (position: string) => {
    switch (position) {
      case 'top-left':
        return 'top-4 left-4'
      case 'top-right':
        return 'top-4 right-4'
      case 'bottom-left':
        return 'bottom-4 left-4'
      case 'bottom-right':
        return 'bottom-4 right-4'
      case 'center':
      default:
        return 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          transition={{ duration: 0.3 }}
          className={`absolute ${getPositionClasses(currentStepData.position)} max-w-md`}
        >
          <Card className="shadow-xl border-2 border-purple-200 bg-white">
            <CardContent className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {currentStepData.icon}
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900">
                      {currentStepData.title}
                    </h3>
                    <Badge variant="outline" className="text-xs mt-1">
                      Step {currentStep + 1} of {tourSteps.length}
                    </Badge>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={onSkip}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* AI Character */}
              <AnimatePresence>
                {showAI && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-start space-x-3 mb-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-100"
                  >
                    <motion.div
                      animate={{ 
                        rotate: [0, 5, -5, 0],
                        scale: [1, 1.05, 1]
                      }}
                      transition={{ 
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0"
                    >
                      <Sparkles className="h-5 w-5 text-white" />
                    </motion.div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {currentStepData.aiMessage}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Content */}
              <p className="text-gray-600 mb-6 leading-relaxed">
                {currentStepData.description}
              </p>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-xs text-gray-500 mb-2">
                  <span>Progress</span>
                  <span>{Math.round(((currentStep + 1) / tourSteps.length) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div 
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStep + 1) / tourSteps.length) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={isFirstStep}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous</span>
                </Button>

                <div className="flex space-x-2">
                  {currentStepData.action && (
                    <Button
                      variant="outline"
                      onClick={handleAction}
                      className="flex items-center space-x-2 text-purple-600 border-purple-200 hover:bg-purple-50"
                    >
                      <span>{currentStepData.action.text}</span>
                    </Button>
                  )}
                  
                  <Button
                    onClick={handleNext}
                    className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                  >
                    <span>{isLastStep ? 'Get Started' : 'Next'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Skip Option */}
              <div className="mt-4 text-center">
                <button
                  onClick={onSkip}
                  className="text-xs text-gray-400 hover:text-gray-600 underline"
                >
                  Skip tour
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}