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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

interface AddProblemModalProps {
  isOpen: boolean
  onClose: () => void
}

// Form schema
const formSchema = z.object({
  domain: z.string().min(1, 'Domain is required'),
  description: z.string().min(10, 'Problem description must be at least 10 characters'),
  interestLevel: z.enum(['not_interested', 'very_interested']),
  reason: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

const domainOptions = [
  'Technology',
  'Health',
  'Education',
  'Finance',
  'Productivity',
  'Environment',
  'Social',
  'Entertainment',
  'Other',
]

export default function AddProblemModal({ isOpen, onClose }: AddProblemModalProps) {
  const { toast } = useToast()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      domain: '',
      description: '',
      interestLevel: 'very_interested',
      reason: '',
    },
  })

  const createProblemMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      // Process tags from description
      const tags = data.domain === 'Other' ? [] : [data.domain]
      
      // Add some basic tags based on the description
      const keywords = data.description.toLowerCase().split(/\s+/)
      const commonTags = ['digital', 'online', 'mobile', 'app', 'platform', 'automation', 'service']
      
      for (const keyword of commonTags) {
        if (keywords.includes(keyword) && !tags.includes(keyword)) {
          tags.push(keyword.charAt(0).toUpperCase() + keyword.slice(1))
        }
      }
      
      await apiRequest('POST', '/api/problems', {
        ...data,
        tags,
        isAiGenerated: false,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/problems'] })
      form.reset()
      onClose()
      toast({
        title: 'Problem added',
        description: 'Your problem has been saved successfully.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to add problem: ${error}`,
        variant: 'destructive',
      })
    },
  })

  const onSubmit = (data: FormValues) => {
    createProblemMutation.mutate(data)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Problem</DialogTitle>
          <DialogDescription>
            Describe a problem you've observed that might be worth solving.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="domain"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Domain</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select domain" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {domainOptions.map((domain) => (
                        <SelectItem key={domain} value={domain}>
                          {domain}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Problem Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the problem you've observed..."
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="interestLevel"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel>Interest Level</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-2"
                    >
                      <FormItem className="flex items-center space-x-1 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="not_interested" />
                        </FormControl>
                        <FormLabel className="text-sm font-normal">
                          Not Interested
                        </FormLabel>
                      </FormItem>

                      <FormItem className="flex items-center space-x-1 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="very_interested" />
                        </FormControl>
                        <FormLabel className="text-sm font-normal">
                          Interested
                        </FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Why are you interested in this problem?</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Explain why this problem interests you..."
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button 
                variant="outline" 
                type="button" 
                onClick={onClose}
                disabled={createProblemMutation.isPending}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={createProblemMutation.isPending}
              >
                {createProblemMutation.isPending ? 'Saving...' : 'Save Problem'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}