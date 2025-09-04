import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckSquare, Clock } from 'lucide-react'

interface Validation {
  id: number
  name: string
  description?: string
  status?: string
  createdAt: string
}

interface ValidationsGridProps {
  validations?: Validation[]
}

export function ValidationsGrid({ validations = [] }: ValidationsGridProps) {
  if (!validations.length) {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-purple-600" />
              Validation Framework
            </CardTitle>
            <CardDescription>
              Comprehensive startup concept validation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground mb-3">
              • Target market analysis
              • Value proposition testing
              • Business model validation
            </div>
            <button 
              className="w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
              onClick={() => {
                // Start validation process - this creates a comprehensive validation framework
                alert('Validation framework will guide you through target market analysis, value proposition testing, and business model validation!')
              }}
            >
              Start Validation
            </button>
          </CardContent>
        </Card>
        
        <Card className="p-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-orange-600" />
              Evangelist Feedback
            </CardTitle>
            <CardDescription>
              Collect structured feedback from potential users
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground mb-3">
              • Conversation flow management
              • Feedback analysis
              • Insight generation
            </div>
            <button 
              className="w-full px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
              onClick={() => {
                // Open evangelist feedback system
                alert('Evangelist feedback system will help you collect structured feedback from potential users with intelligent conversation flows!')
              }}
            >
              Collect Feedback
            </button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {validations.map((validation) => (
        <Card key={validation.id} className="p-3 hover:shadow-sm transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 truncate">
                {validation.name}
              </h4>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {validation.status || 'In Progress'}
                </Badge>
              </div>
            </div>
            <Clock className="h-3 w-3 text-gray-400 ml-2 flex-shrink-0" />
          </div>
        </Card>
      ))}
    </div>
  )
}