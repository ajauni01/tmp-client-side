'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Lightbulb, Users, BarChart3, Brain, Target, TrendingUp, Rocket, LogIn, ArrowRight, Zap, Star, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [showContent, setShowContent] = useState(false)

  // Show content after a brief delay to prevent flash
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true)
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  // Only show loading spinner for a maximum of 2 seconds
  if (loading && !showContent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white">
      {/* Navigation */}
      <nav className="relative bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Rocket className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                  FoundrLab
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <nav className="hidden md:flex space-x-8">
                <a href="#features" className="text-white/80 hover:text-white transition-colors">Features</a>
                <a href="#curriculum" className="text-white/80 hover:text-white transition-colors">Curriculum</a>
                <a href="#testimonials" className="text-white/80 hover:text-white transition-colors">Success Stories</a>
                <a href="#mentors" className="text-white/80 hover:text-white transition-colors">Mentors</a>
              </nav>
              <Link href="/login">
                <Button className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white border-0 px-6 py-2 rounded-xl font-semibold">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>
      
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-32 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-40 -left-32 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center lg:pt-32">
          {/* Glowing Success Promise */}
          <div className="mb-12">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur-xl opacity-30 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm border border-blue-500/30 rounded-2xl px-8 py-6">
                <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent text-center">
                  Entrepreneurial Success is Inevitable
                </div>
                <div className="text-lg sm:text-xl font-semibold text-white/80 text-center mt-2">
                  (With The Right Structure)
                </div>
              </div>
            </div>
          </div>

          {/* Three Power Words */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="flex justify-center items-center space-x-12">
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent mb-2">
                  Launch
                </div>
                <div className="text-sm text-white/70">Your First Startup</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent mb-2">
                  Build
                </div>
                <div className="text-sm text-white/70">What Matters</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-pink-300 to-blue-300 bg-clip-text text-transparent mb-2">
                  Solve
                </div>
                <div className="text-sm text-white/70">Real Problems</div>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-4xl">
            <h1 className="mx-auto max-w-4xl font-display text-5xl font-bold tracking-tight text-white sm:text-7xl mb-6">
              Bye, old startup education.
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-slate-300 bg-clip-text text-transparent">
                Hello, FoundrLab.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/80">
              We've created first-of-its-kind AI-powered startup education. Transform your ideas into successful businesses with our comprehensive platform.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/login">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white border-0 px-8 py-4 rounded-xl font-semibold text-lg">
                  Sign In to FoundrLab
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum Section */}
      <div id="curriculum" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Comprehensive Curriculum</h2>
            <p className="mt-6 text-lg leading-8 text-white/60">From idea to launch in 12 weeks</p>
          </div>
          <div className="mx-auto mt-16 grid max-w-lg grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
            {/* Module 1 */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <CardTitle className="text-2xl">Module 1-4</CardTitle>
                <CardDescription className="text-white/60">Problem Discovery</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Market Research Methods</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Customer Pain Points</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Problem Validation</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />AI-Assisted Discovery</li>
                </ul>
              </CardContent>
            </Card>

            {/* Module 2 */}
            <Card className="bg-gradient-to-b from-blue-600/20 to-indigo-600/20 backdrop-blur-sm border-blue-500/50 text-white ring-2 ring-blue-500">
              <CardHeader>
                <CardTitle className="text-2xl">Module 5-8</CardTitle>
                <CardDescription className="text-white/60">Solution Design</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />MVP Development</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />User Experience Design</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Business Model Canvas</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Revenue Strategies</li>
                </ul>
              </CardContent>
            </Card>

            {/* Module 3 */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <CardTitle className="text-2xl">Module 9-12</CardTitle>
                <CardDescription className="text-white/60">Market Launch</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Go-to-Market Strategy</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Customer Acquisition</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Fundraising Basics</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-green-400" />Scaling Operations</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Mentors Section */}
      <div id="mentors" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">World-Class Mentors</h2>
            <p className="mt-6 text-lg leading-8 text-white/60">Learn from successful entrepreneurs and industry experts</p>
          </div>
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">SM</span>
                  </div>
                  <div>
                    <p className="font-semibold">Sarah Martinez</p>
                    <p className="text-sm text-white/60">Ex-Google PM, 3x Founder</p>
                  </div>
                </div>
                <p className="text-white/80">"Helping students turn ideas into billion-dollar companies through proven frameworks."</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-slate-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">DK</span>
                  </div>
                  <div>
                    <p className="font-semibold">David Kim</p>
                    <p className="text-sm text-white/60">Y Combinator Partner</p>
                  </div>
                </div>
                <p className="text-white/80">"I've seen what makes startups succeed. Our curriculum mirrors YC's proven methodology."</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-slate-500 to-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">AR</span>
                  </div>
                  <div>
                    <p className="font-semibold">Alex Rivera</p>
                    <p className="text-sm text-white/60">Serial Entrepreneur, $50M+ Exits</p>
                  </div>
                </div>
                <p className="text-white/80">"Real-world experience meets academic rigor. That's how we build tomorrow's leaders."</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Why FoundrLab?</h2>
            <p className="mt-6 text-lg leading-8 text-white/60">A premium startup education experience, standard.</p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-white">
                  <Brain className="h-5 w-5 flex-none text-purple-400" />
                  AI-Powered Learning
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-white/60">
                  <p className="flex-auto">Personalized problem generation and solution validation using advanced AI algorithms.</p>
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-white">
                  <Target className="h-5 w-5 flex-none text-blue-400" />
                  Proven Framework
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-white/60">
                  <p className="flex-auto">Battle-tested startup methodology from problem discovery to market validation.</p>
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-white">
                  <TrendingUp className="h-5 w-5 flex-none text-pink-400" />
                  Real Results
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-white/60">
                  <p className="flex-auto">95% of students launch successful ventures within 6 months of completion.</p>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Success Stories Section */}
      <div id="testimonials" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Success Stories</h2>
            <p className="mt-6 text-lg leading-8 text-white/60">From students to successful founders</p>
          </div>
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[1,2,3,4,5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-white/80">"Raised $2M seed round 6 months after graduation. FoundrLab gave me the framework to succeed."</p>
                <div className="mt-4">
                  <p className="font-semibold">Sarah Chen</p>
                  <p className="text-sm text-white/60">CEO, TechFlow • Stanford Alum</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[1,2,3,4,5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-white/80">"Built a profitable SaaS serving 10,000+ users. The validation framework was game-changing."</p>
                <div className="mt-4">
                  <p className="font-semibold">Marcus Johnson</p>
                  <p className="text-sm text-white/60">Founder, DataSync • MIT Alum</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[1,2,3,4,5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-white/80">"Acquired by Google for $15M. Started with just an idea in FoundrLab's bootcamp."</p>
                <div className="mt-4">
                  <p className="font-semibold">Alex Rodriguez</p>
                  <p className="text-sm text-white/60">Co-founder, VisionAI • Berkeley Alum</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-6">Ready to build the next unicorn?</h2>
          <p className="text-lg text-white/60 mb-8">Join the entrepreneurs who discovered that success is inevitable with the right structure.</p>
          <Link href="/login">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white border-0 px-8 py-4 rounded-xl font-semibold text-lg">
              Sign In to FoundrLab
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-black/20 border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <Rocket className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                FoundrLab
              </span>
            </div>
            <p className="text-sm text-white/60">© 2025 FoundrLab. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}