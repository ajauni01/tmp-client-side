'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { HelpCircle, X, Sparkles, Lightbulb, Coffee, Zap } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface HelpBubbleProps {
  topic: string
  title: string
  content: string
  wittyMessage?: string
  position?: 'top' | 'bottom' | 'left' | 'right' | 'auto'
  variant?: 'primary' | 'secondary' | 'success' | 'warning'
  size?: 'sm' | 'md' | 'lg'
  triggerElement?: React.ReactNode
  className?: string
}

const helpMessages = {
  problems: [
    "Think of this as a treasure hunt for business gold! 💰",
    "Every successful startup started with someone saying 'This is annoying!' 😤",
    "Problems are like dragons - scary at first, but valuable when conquered! 🐉",
    "The best problems are the ones that make you go 'Finally, someone gets it!' 🎯"
  ],
  validation: [
    "Time to play startup scientist! Mix ideas with reality and see what bubbles up! 🧪",
    "Validation is like dating - you need to know if there's real chemistry! 💕",
    "Think of this as your startup's report card. Will it make the honor roll? 📊",
    "This is where dreams meet spreadsheets. May the best idea win! 📈"
  ],
  journeys: [
    "Customer journeys are like GPS for your business - no more driving in circles! 🗺️",
    "Map out the royal treatment your customers deserve! 👑",
    "Think of this as choreographing the perfect customer dance! 💃",
    "Every touchpoint is a chance to make someone's day better! ✨"
  ],
  aiGeneration: [
    "I'm like a creative genie, but with better logic and fewer wishes! 🧞‍♂️",
    "Let me sprinkle some AI magic dust on your ideas! ✨",
    "Think of me as your brainstorming buddy who never runs out of coffee! ☕",
    "I've read the internet so you don't have to! (You're welcome) 🤖"
  ],
  progress: [
    "Leveling up in real life is way more satisfying than video games! 🎮",
    "Every milestone is a small victory dance waiting to happen! 💃",
    "Progress bars in life > progress bars in apps! 📊",
    "You're basically becoming a startup superhero, one step at a time! 🦸‍♂️"
  ],
  tips: [
    "Pro tip: Great startups solve problems people didn't know they had! 🤯",
    "Remember: Even unicorns started as regular horses with dreams! 🦄",
    "The best time to start was yesterday. The second best time is right now! ⏰",
    "Failure is just success in progress. Keep going! 🚀"
  ]
}

const getRandomMessage = (category: keyof typeof helpMessages) => {
  const messages = helpMessages[category] || helpMessages.tips
  return messages[Math.floor(Math.random() * messages.length)]
}

const getVariantColors = (variant: string) => {
  switch (variant) {
    case 'primary': return 'from-purple-500 to-blue-500'
    case 'secondary': return 'from-gray-500 to-gray-600'
    case 'success': return 'from-green-500 to-emerald-500'
    case 'warning': return 'from-amber-500 to-orange-500'
    default: return 'from-purple-500 to-blue-500'
  }
}

export default function HelpBubble({
  topic,
  title,
  content,
  wittyMessage,
  position = 'auto',
  variant = 'primary',
  size = 'md',
  triggerElement,
  className = ''
}: HelpBubbleProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [actualPosition, setActualPosition] = useState(position)
  const triggerRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen && position === 'auto' && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      const viewportWidth = window.innerWidth

      // Determine best position based on available space
      if (rect.bottom + 200 > viewportHeight && rect.top > 200) {
        setActualPosition('top')
      } else if (rect.right + 300 > viewportWidth && rect.left > 300) {
        setActualPosition('left')
      } else if (rect.left - 300 < 0 && rect.right < viewportWidth - 300) {
        setActualPosition('right')
      } else {
        setActualPosition('bottom')
      }
    }
  }, [isOpen, position])

  const randomMessage = wittyMessage || getRandomMessage(topic as keyof typeof helpMessages)
  const gradientColors = getVariantColors(variant)

  const getPositionClasses = () => {
    const sizeClasses = {
      sm: 'w-64',
      md: 'w-80',
      lg: 'w-96'
    }

    const baseClasses = `absolute z-50 ${sizeClasses[size]}`

    switch (actualPosition) {
      case 'top':
        return `${baseClasses} bottom-full mb-2 left-1/2 transform -translate-x-1/2`
      case 'bottom':
        return `${baseClasses} top-full mt-2 left-1/2 transform -translate-x-1/2`
      case 'left':
        return `${baseClasses} right-full mr-2 top-1/2 transform -translate-y-1/2`
      case 'right':
        return `${baseClasses} left-full ml-2 top-1/2 transform -translate-y-1/2`
      default:
        return `${baseClasses} top-full mt-2 left-1/2 transform -translate-x-1/2`
    }
  }

  const getArrowClasses = () => {
    const arrowSize = 'w-3 h-3'
    const baseClasses = `absolute bg-white border border-gray-200 transform rotate-45 ${arrowSize}`

    switch (actualPosition) {
      case 'top':
        return `${baseClasses} top-full left-1/2 -translate-x-1/2 -translate-y-1/2`
      case 'bottom':
        return `${baseClasses} bottom-full left-1/2 -translate-x-1/2 translate-y-1/2`
      case 'left':
        return `${baseClasses} left-full top-1/2 -translate-x-1/2 -translate-y-1/2`
      case 'right':
        return `${baseClasses} right-full top-1/2 translate-x-1/2 -translate-y-1/2`
      default:
        return `${baseClasses} bottom-full left-1/2 -translate-x-1/2 translate-y-1/2`
    }
  }

  const defaultTrigger = (
    <Button
      variant="ghost"
      size="icon"
      className="text-gray-400 hover:text-purple-600 transition-colors"
      onClick={() => setIsOpen(!isOpen)}
    >
      <HelpCircle className="h-4 w-4" />
    </Button>
  )

  return (
    <div className={`relative inline-block ${className}`} ref={triggerRef}>
      {/* Trigger Element */}
      <div onClick={() => setIsOpen(!isOpen)}>
        {triggerElement || defaultTrigger}
      </div>

      {/* Help Bubble */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Bubble */}
            <motion.div
              ref={bubbleRef}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ duration: 0.2 }}
              className={getPositionClasses()}
            >
              {/* Arrow */}
              <div className={getArrowClasses()} />
              
              <Card className="shadow-xl border-2 border-gray-100 bg-white overflow-hidden">
                <CardContent className="p-0">
                  {/* Header */}
                  <div className={`bg-gradient-to-r ${gradientColors} p-4 text-white`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <motion.div
                          animate={{ 
                            rotate: [0, 10, -10, 0],
                            scale: [1, 1.1, 1]
                          }}
                          transition={{ 
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                        >
                          <Sparkles className="h-5 w-5" />
                        </motion.div>
                        <h3 className="font-semibold text-lg">{title}</h3>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsOpen(false)}
                        className="text-white hover:bg-white/20 h-6 w-6"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>

                    {/* Witty AI Message */}
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="mt-2 p-2 bg-white/20 rounded-lg"
                    >
                      <div className="flex items-start space-x-2">
                        <Coffee className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <p className="text-sm italic">
                          {randomMessage}
                        </p>
                      </div>
                    </motion.div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="prose prose-sm max-w-none">
                      <p className="text-gray-700 leading-relaxed mb-0">
                        {content}
                      </p>
                    </div>

                    {/* Action hint */}
                    <div className="mt-4 flex items-center space-x-2 text-xs text-gray-500">
                      <Lightbulb className="h-3 w-3" />
                      <span>Click anywhere outside to close</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}