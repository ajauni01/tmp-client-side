import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Pencil, Trash2, Link, Lightbulb, Zap, ExternalLink } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useMutation, useQuery } from '@tanstack/react-query'
import { apiRequest, queryClient } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'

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

interface ProblemCardProps {
  problem: Problem
  onDelete: (id: number) => void
  onUpdate: (id: number, data: Partial<Problem>) => void
  onUpdateInterestLevel: (id: number, interestLevel: string) => void
  type: 'ai-generated' | 'very-interested' | 'not-interested'
}

export default function ProblemCard({
  problem,
  onDelete,
  onUpdate,
  onUpdateInterestLevel,
  type,
}: ProblemCardProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isInterestDialogOpen, setIsInterestDialogOpen] = useState(false)
  
  // Check if this problem already has a concept (validation)
  const { data: validationData, isLoading: isCheckingValidation } = useQuery({
    queryKey: [`/api/problems/${problem.id}/validation`],
    enabled: problem.id !== undefined,
  })
  
  // Store whether this problem has a concept
  const [hasConcept, setHasConcept] = useState(false)
  const [conceptId, setConceptId] = useState<number | null>(null)
  
  // Update the state when validation data changes
  useEffect(() => {
    if (validationData) {
      const response = validationData as any
      if (response && typeof response === 'object' && 'validationId' in response) {
        const validationId = response.validationId
        
        if (validationId !== null && validationId !== undefined) {
          setHasConcept(true)
          setConceptId(validationId)
        } else {
          setHasConcept(false)
          setConceptId(null)
        }
      }
    }
  }, [validationData])
  
  // Generate similar problems mutation
  const generateSimilarMutation = useMutation({
    mutationFn: async (problemId: number) => {
      const response = await apiRequest(
        'POST', 
        '/api/ai/generate-similar-problems', 
        { problemId }
      )
      return response.json()
    },
    onSuccess: async (data) => {
      const problems = data.problems || []
      
      // Save each problem to the database
      if (problems.length > 0) {
        for (const problem of problems) {
          try {
            await apiRequest('POST', '/api/problems', {
              ...problem,
              isAiGenerated: true,
              userId: 'not-needed',
              interestLevel: undefined,
              reason: ''
            })
          } catch (error) {
            console.error('Failed to save generated similar problem:', error)
          }
        }
      }
      
      // Refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/problems'] })
      queryClient.invalidateQueries({ queryKey: ['/api/ai/quota'] })
      
      toast({
        title: 'Similar problems generated and saved',
        description: `${problems.length} similar problems have been generated and saved to your problem list.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to generate similar problems: ${error}`,
        variant: 'destructive',
      })
    },
  })

  const handleSolveThis = () => {
    // Create a new concept - navigate to validation with the problem ID
    router.push(`/validation?problem=${problem.id}&directToEvangelists=true`)
  }
  
  const handleGoToConcept = () => {
    if (conceptId) {
      // Navigate to the existing concept
      router.push(`/validation?id=${conceptId}&directToEvangelists=true`)
    }
  }

  const handleGenerateSimilar = () => {
    generateSimilarMutation.mutate(problem.id)
  }

  const getInterestBadge = () => {
    switch (type) {
      case 'very-interested':
        return (
          <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
            Interested
          </Badge>
        )
      case 'not-interested':
        return (
          <Badge variant="outline" className="bg-gray-100 text-gray-800">
            Not Interested
          </Badge>
        )
      case 'ai-generated':
        return (
          <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
            AI Generated
          </Badge>
        )
      default:
        return null
    }
  }

  const getBorderColor = () => {
    switch (type) {
      case 'very-interested':
        return 'border-green-200'

      case 'ai-generated':
        return 'border-blue-200'
      default:
        return 'border-gray-200'
    }
  }

  return (
    <>
      <Card className={`p-5 hover:shadow-md transition-shadow border ${getBorderColor()}`}>
        <div className="flex justify-between items-start">
          {getInterestBadge()}
          <div className="flex space-x-2">
            <Button variant="ghost" size="icon" onClick={() => setIsDeleteDialogOpen(true)}>
              <Trash2 className="h-5 w-5 text-gray-400 hover:text-gray-500" />
            </Button>
            <Button variant="ghost" size="icon">
              <Pencil className="h-5 w-5 text-gray-400 hover:text-gray-500" />
            </Button>
          </div>
        </div>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <h3 className="mt-3 text-lg font-medium text-gray-900 mb-3 cursor-help">
                {problem.description.split('.')[0]}.
              </h3>
            </TooltipTrigger>
            <TooltipContent className="max-w-sm">
              <p>{problem.description}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            {problem.tags?.map((tag) => (
              <Badge key={tag} variant="secondary" className="bg-gray-100 text-gray-800 hover:bg-gray-200">
                {tag}
              </Badge>
            ))}
            {!problem.tags?.length && (
              <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                {problem.domain}
              </Badge>
            )}
          </div>
          
          <div className="flex space-x-2">
            {type === 'ai-generated' ? (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => onUpdateInterestLevel(problem.id, 'not_interested')}
                >
                  Not Interested
                </Button>

                <Button 
                  size="sm"
                  onClick={() => onUpdateInterestLevel(problem.id, 'very_interested')}
                >
                  Interested
                </Button>
              </>
            ) : type === 'not-interested' ? (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsInterestDialogOpen(true)}
              >
                Change Interest
              </Button>
            ) : (
              <>
                {type === 'very-interested' && problem.isAiGenerated && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleGenerateSimilar}
                    disabled={generateSimilarMutation.isPending}
                  >
                    <Lightbulb className="mr-1 h-3 w-3" />
                    Generate Similar
                  </Button>
                )}
                {problem.isAiGenerated ? (
                  hasConcept ? (
                    <Button 
                      size="sm"
                      onClick={handleGoToConcept}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <ExternalLink className="mr-1 h-3 w-3" />
                      Go To Concept
                    </Button>
                  ) : (
                    <Button 
                      size="sm"
                      onClick={handleSolveThis}
                    >
                      <Link className="mr-1 h-3 w-3" />
                      Solve This
                    </Button>
                  )
                ) : (
                  <Button 
                    size="sm"
                    onClick={handleSolveThis}
                  >
                    <Link className="mr-1 h-3 w-3" />
                    Solve This
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{type === 'not-interested' ? 'Permanently Delete Problem' : 'Delete Problem'}</DialogTitle>
            <DialogDescription>
              {type === 'not-interested' 
                ? 'Are you sure you want to permanently delete this problem? This action cannot be undone and will completely remove it from your database.'
                : 'Are you sure you want to move this problem to the Deleted section? You can restore it later if needed.'
              }
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => {
                onDelete(problem.id)
                setIsDeleteDialogOpen(false)
              }}
            >
              {type === 'not-interested' ? 'Permanently Delete' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Interest Level Dialog */}
      <Dialog open={isInterestDialogOpen} onOpenChange={setIsInterestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Interest Level</DialogTitle>
            <DialogDescription>
              Update your interest level for this problem.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col space-y-2 py-4">
            <Button 
              variant={type === 'not-interested' ? 'default' : 'outline'} 
              className="justify-start"
              onClick={() => {
                onUpdateInterestLevel(problem.id, 'not_interested')
                setIsInterestDialogOpen(false)
              }}
            >
              Not Interested
            </Button>

            <Button 
              variant={type === 'very-interested' ? 'default' : 'outline'} 
              className="justify-start"
              onClick={() => {
                onUpdateInterestLevel(problem.id, 'very_interested')
                setIsInterestDialogOpen(false)
              }}
            >
              Interested
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}