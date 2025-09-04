import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Lightbulb } from 'lucide-react'
import { GenerateProblemsModal } from '@/components/modals/GenerateProblemsModal'
import AddProblemModal from '@/components/problems/AddProblemModal'

interface Problem {
  id: number
  userId: string
  domain: string
  description: string
  interestLevel?: string
  reason?: string
  tags?: string[]
  isAiGenerated?: boolean
  createdAt: string
  updatedAt: string
}

interface ProblemsGridProps {
  problems?: Problem[]
}

export function ProblemsGrid({ problems = [] }: ProblemsGridProps) {
  const [showGenerateModal, setShowGenerateModal] = useState(false)
  const [showAddProblemModal, setShowAddProblemModal] = useState(false)

  if (!problems.length) {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-blue-600" />
              AI Problem Generator
            </CardTitle>
            <CardDescription>
              Generate business problems based on your background
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground mb-3">
              • Personalized problem discovery
              • Market research integration  
              • Trend analysis
            </div>
            <button 
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              onClick={() => setShowGenerateModal(true)}
            >
              Generate Problems
            </button>
          </CardContent>
        </Card>
        
        <Card className="p-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-green-600" />
              Manual Problem Entry
            </CardTitle>
            <CardDescription>
              Add problems you've identified yourself
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground mb-3">
              • Custom problem descriptions
              • Domain categorization
              • Interest level tracking
            </div>
            <button 
              className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              onClick={() => setShowAddProblemModal(true)}
            >
              Add Problem
            </button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <>
      <GenerateProblemsModal 
        isOpen={showGenerateModal} 
        onClose={() => setShowGenerateModal(false)} 
      />
      <AddProblemModal 
        isOpen={showAddProblemModal} 
        onClose={() => setShowAddProblemModal(false)} 
      />
      <div className="space-y-3">
      {problems.map((problem) => (
        <Card key={problem.id} className="p-3 hover:shadow-sm transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 truncate">
                {problem.description.split('.')[0]}
              </h4>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {problem.domain}
                </Badge>
                {problem.isAiGenerated && (
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                    AI
                  </Badge>
                )}
              </div>
            </div>
            <Clock className="h-3 w-3 text-gray-400 ml-2 flex-shrink-0" />
          </div>
        </Card>
      ))}
    </div>
    </>
  )
}