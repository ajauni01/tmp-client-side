import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { apiRequest, queryClient } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Zap, AlertCircle } from 'lucide-react'

interface GenerateProblemModalProps {
  isOpen: boolean
  onClose: () => void
  remainingQuota?: number
}

// Form schema
const formSchema = z.object({
  hobbies: z.string().optional(),
  teachingTopics: z.string().optional(),
  talents: z.string().optional(),
  skills: z.string().optional(),
  challenges: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

export default function GenerateProblemModal({ 
  isOpen, 
  onClose,
  remainingQuota = 0
}: GenerateProblemModalProps) {
  const { toast } = useToast()
  const [generatedProblems, setGeneratedProblems] = useState<any[]>([])

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hobbies: '',
      teachingTopics: '',
      talents: '',
      skills: '',
      challenges: '',
    },
  })

  const generateProblemsMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const response = await apiRequest('POST', '/api/ai/generate-problems', data)
      return response.json()
    },
    onSuccess: async (data) => {
      // Save the generated problems to the user's problem list
      const problems = data.problems || []
      setGeneratedProblems(problems)
      
      // Save each problem to the database
      if (problems.length > 0) {
        for (const problem of problems) {
          try {
            await apiRequest('POST', '/api/problems', {
              ...problem,
              isAiGenerated: true,
              userId: 'not-needed', // Will be overridden by server
              interestLevel: undefined, // No default interest level
              reason: '' // Empty reason
            })
          } catch (error) {
            console.error('Failed to save generated problem:', error)
          }
        }
      }
      
      // Refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/problems'] })
      queryClient.invalidateQueries({ queryKey: ['/api/ai/quota'] })
      
      toast({
        title: 'Problems generated and saved',
        description: `${problems.length} business problems have been generated and saved to your problem list.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to generate problems: ${error}`,
        variant: 'destructive',
      })
    },
  })

  const handleGenerate = (data: FormValues) => {
    // Check if any field has content
    const hasContent = Object.values(data).some(value => value && value.trim() !== '')
    
    if (!hasContent) {
      toast({
        title: 'Input required',
        description: 'Please fill in at least one field to generate problems.',
        variant: 'destructive',
      })
      return
    }
    
    generateProblemsMutation.mutate(data)
  }

  const handleCancel = () => {
    form.reset()
    setGeneratedProblems([])
    onClose()
  }

  const hasGeneratedProblems = generatedProblems.length > 0
  const noQuotaRemaining = remainingQuota <= 0

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Generate Problems with AI</DialogTitle>
          <DialogDescription>
            Let AI help you discover potential business problems based on your background and interests.
          </DialogDescription>
        </DialogHeader>

        {noQuotaRemaining && !hasGeneratedProblems ? (
          <div className="bg-yellow-50 p-4 rounded-md flex items-start space-x-3 mb-4">
            <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-800">AI generation limit reached</h4>
              <p className="text-yellow-700 text-sm">
                You've used all your AI generation quota for today. Try again tomorrow or add problems manually.
              </p>
            </div>
          </div>
        ) : !hasGeneratedProblems ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
              <div className="text-sm text-gray-500 mb-2">
                Fill in one or more sections below to help the AI understand your background.
              </div>
              
              <div className="space-y-3 md:space-y-4">
                <FormField
                  control={form.control}
                  name="hobbies"
                  render={({ field }) => (
                    <FormItem className="mb-2">
                      <FormLabel className="text-sm">Hobbies & Interests</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What do you enjoy doing in your free time?"
                          rows={1}
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="teachingTopics"
                  render={({ field }) => (
                    <FormItem className="mb-2">
                      <FormLabel className="text-sm">Teaching Topics</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What subjects could you teach others about?"
                          rows={1}
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="talents"
                  render={({ field }) => (
                    <FormItem className="mb-2">
                      <FormLabel className="text-sm">Talents</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What are you naturally good at?"
                          rows={1}
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="skills"
                  render={({ field }) => (
                    <FormItem className="mb-2">
                      <FormLabel className="text-sm">Skills & Expertise</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What professional skills have you developed?"
                          rows={1}
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="challenges"
                  render={({ field }) => (
                    <FormItem className="mb-2">
                      <FormLabel className="text-sm">Challenges You've Faced</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What problems have you personally experienced?"
                          rows={1}
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter className="pt-4 sm:flex-row flex-col gap-2">
                <div className="text-xs text-gray-500 flex items-center sm:mr-auto mb-2 sm:mb-0">
                  <Zap className="h-3 w-3 text-amber-500 mr-1" />
                  <span>{remainingQuota} AI generation{remainingQuota !== 1 ? 's' : ''} remaining today</span>
                </div>
                <Button 
                  variant="outline" 
                  type="button" 
                  onClick={handleCancel}
                  disabled={generateProblemsMutation.isPending}
                  className="sm:w-auto w-full"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={generateProblemsMutation.isPending || noQuotaRemaining}
                  className="inline-flex items-center sm:w-auto w-full"
                >
                  {generateProblemsMutation.isPending ? (
                    <>
                      <Skeleton className="w-4 h-4 mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-4 w-4 text-amber-500" />
                      Generate Problems
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-gray-500 mb-4">
              Here are some business problem ideas based on your background:
            </div>
            
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
              {generatedProblems.map((problem, index) => (
                <Card key={index} className="p-4 hover:shadow-sm">
                  <h4 className="font-medium text-gray-900 mb-1">{problem.description.split('.')[0]}</h4>
                  <p className="text-sm text-gray-600 mb-2">{problem.description}</p>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span className="bg-gray-100 px-2 py-0.5 rounded">{problem.domain}</span>
                    {problem.tags?.map((tag: string, tagIndex: number) => (
                      <span key={tagIndex} className="bg-gray-100 px-2 py-0.5 rounded">{tag}</span>
                    ))}
                  </div>
                </Card>
              ))}
            </div>

            <DialogFooter className="border-t pt-4 sm:flex-row flex-col gap-3 items-start sm:items-center">
              <div className="text-xs text-gray-500 sm:mr-auto">
                These problems have been saved to your problems list. You can rate them from there.
              </div>
              <Button onClick={handleCancel} className="sm:w-auto w-full">
                Close
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}