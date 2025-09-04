import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Map, Clock } from 'lucide-react'

interface Journey {
  id: number
  name: string
  description?: string
  status?: string
  createdAt: string
}

interface JourneysGridProps {
  journeys?: Journey[]
}

export function JourneysGrid({ journeys = [] }: JourneysGridProps) {
  if (!journeys.length) {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Map className="h-5 w-5 text-indigo-600" />
              Journey Builder
            </CardTitle>
            <CardDescription>
              Create interactive customer journey maps
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground mb-3">
              • Step-by-step journey mapping
              • Action and workflow management
              • Touchpoint identification
            </div>
            <button 
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
              onClick={() => {
                // Open journey builder
                alert('Journey builder will help you create step-by-step customer journey maps with actions, workflows, and touchpoint identification!')
              }}
            >
              Create Journey
            </button>
          </CardContent>
        </Card>
        
        <Card className="p-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Map className="h-5 w-5 text-teal-600" />
              AI Strategy Generator
            </CardTitle>
            <CardDescription>
              Generate comprehensive business strategies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground mb-3">
              • AI-powered strategy generation
              • Business model recommendations
              • Market entry strategies
            </div>
            <button 
              className="w-full px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors"
              onClick={() => {
                // Generate AI strategy
                alert('AI Strategy Generator will create comprehensive business strategies, business model recommendations, and market entry strategies based on your validation data!')
              }}
            >
              Generate Strategy
            </button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {journeys.map((journey) => (
        <Card key={journey.id} className="p-3 hover:shadow-sm transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 truncate">
                {journey.name}
              </h4>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {journey.status || 'Active'}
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