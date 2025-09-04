"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { X } from 'lucide-react'

interface GenerateProblemsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function GenerateProblemsModal({ isOpen, onClose }: GenerateProblemsModalProps) {
  const [background, setBackground] = useState({
    hobbies: '',
    teachingTopics: '',
    talents: '',
    skills: '',
    challenges: ''
  })
  const [problems, setProblems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const generateProblems = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/problems/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(background)
      })
      
      if (!response.ok) {
        throw new Error('Failed to generate problems')
      }
      
      const data = await response.json()
      setProblems(data.problems || [])
    } catch (error) {
      console.error('Error generating problems:', error)
      alert('Error generating problems. Please make sure OpenAI API key is configured.')
    }
    setLoading(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Generate AI Problems</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="p-6 space-y-4">
          <p className="text-sm text-muted-foreground">
            Tell us about your background so we can generate personalized business problems for you.
          </p>
          
          <div>
            <label className="block text-sm font-medium mb-1">Hobbies & Interests</label>
            <Input
              value={background.hobbies}
              onChange={(e) => setBackground({...background, hobbies: e.target.value})}
              placeholder="Photography, cooking, gaming..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Topics You Could Teach</label>
            <Input
              value={background.teachingTopics}
              onChange={(e) => setBackground({...background, teachingTopics: e.target.value})}
              placeholder="Programming, marketing, design..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Natural Talents</label>
            <Input
              value={background.talents}
              onChange={(e) => setBackground({...background, talents: e.target.value})}
              placeholder="Problem solving, communication, creativity..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Professional Skills</label>
            <Input
              value={background.skills}
              onChange={(e) => setBackground({...background, skills: e.target.value})}
              placeholder="Project management, data analysis, sales..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Challenges You've Overcome</label>
            <Textarea
              value={background.challenges}
              onChange={(e) => setBackground({...background, challenges: e.target.value})}
              placeholder="Describe problems you've solved or challenges you've faced..."
              rows={3}
            />
          </div>
          
          <Button 
            onClick={generateProblems} 
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Generating Problems...' : 'Generate AI Problems'}
          </Button>
          
          {problems.length > 0 && (
            <div className="mt-6">
              <h3 className="font-medium mb-3">Generated Problems:</h3>
              <div className="space-y-2">
                {problems.map((problem, index) => (
                  <Card key={index} className="p-3">
                    <div className="text-sm font-medium">{problem.description}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Domain: {problem.domain}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}