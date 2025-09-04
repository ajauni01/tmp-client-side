"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { 
  Send, 
  MessageSquare, 
  User, 
  Bot, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Lightbulb,
  Target
} from "lucide-react";

interface ChatMessage {
  role: string;
  content: string;
  timestamp: string;
}

interface ChatSession {
  sessionId: string;
  evangelistId: number;
  evangelistName: string;
  validationName: string;
  problemDescription: string;
  messages: ChatMessage[];
  isFirstTime: boolean;
  status: string;
}

interface Evangelist {
  id: number;
  name: string;
  email?: string;
  status: string;
}

export default function EvangelistChatPage() {
  const { token } = useParams();
  const [chatSession, setChatSession] = useState<ChatSession | null>(null);
  const [evangelist, setEvangelist] = useState<Evangelist | null>(null);
  const [currentMessage, setCurrentMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [step, setStep] = useState(0);
  const { toast } = useToast();

  const chatQuestions = [
    "Hi! I'm here to help validate a startup idea. Could you start by telling me a bit about your background and experience in this problem area?",
    "Have you personally faced this type of problem in your own experience? If so, how did it affect you?",
    "What solutions have you tried in the past to address this problem? What worked and what didn't?",
    "How would you describe the current level of frustration or urgency around this problem?",
    "Would a solution that addresses this problem be valuable to you personally? Why or why not?",
    "What features or capabilities would be most important to you in an ideal solution?",
    "How much would you be willing to pay for a solution that effectively solves this problem?",
    "Who else do you think would benefit from this type of solution?",
    "What concerns or hesitations would you have about using a new solution in this space?",
    "Is there anything else about this problem or potential solutions you'd like to share?"
  ];

  useEffect(() => {
    if (token) {
      loadEvangelistData();
    }
  }, [token]);

  const loadEvangelistData = async () => {
    try {
      const response = await fetch(`/api/evangelists/token/${token}`);
      if (response.ok) {
        const evangelistData = await response.json();
        setEvangelist(evangelistData);
      } else {
        throw new Error("Evangelist not found");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Invalid or expired evangelist link",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const startChatSession = async () => {
    if (!evangelist) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/evangelists/chat/start/${token}`, {
        method: "POST"
      });

      if (response.ok) {
        const session = await response.json();
        setChatSession(session);
        setIsStarted(true);
        
        // Add welcome message
        const welcomeMessage: ChatMessage = {
          role: "assistant",
          content: `Welcome ${session.evangelistName}! I'm excited to get your feedback on "${session.validationName}". ${chatQuestions[0]}`,
          timestamp: new Date().toISOString()
        };
        
        setChatSession(prev => prev ? {
          ...prev,
          messages: [welcomeMessage]
        } : null);
        
        setStep(1);
      } else {
        throw new Error("Failed to start chat session");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start interview session",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() || !chatSession || isSending) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: currentMessage.trim(),
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...chatSession.messages, userMessage];
    setChatSession(prev => prev ? { ...prev, messages: updatedMessages } : null);
    setCurrentMessage("");
    setIsSending(true);

    try {
      // Update chat session with new message
      await fetch(`/api/evangelists/chat/${chatSession.sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedMessages)
      });

      // Generate bot response
      let botResponse = "";
      if (step < chatQuestions.length) {
        botResponse = chatQuestions[step];
        setStep(step + 1);
      } else {
        botResponse = "Thank you so much for your valuable feedback! This completes our interview. Your insights will help improve this startup idea.";
        
        // Complete the session
        await fetch(`/api/evangelists/chat/${chatSession.sessionId}/complete`, {
          method: "POST"
        });
        
        setChatSession(prev => prev ? { ...prev, status: "Completed" } : null);
      }

      const botMessage: ChatMessage = {
        role: "assistant",
        content: botResponse,
        timestamp: new Date().toISOString()
      };

      const finalMessages = [...updatedMessages, botMessage];
      setChatSession(prev => prev ? { ...prev, messages: finalMessages } : null);

      // Update chat session with bot response
      await fetch(`/api/evangelists/chat/${chatSession.sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalMessages)
      });

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive"
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="flex items-center justify-center p-8">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 animate-spin" />
              <span>Loading interview session...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!evangelist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
              <h2 className="text-xl font-semibold">Invalid Link</h2>
              <p className="text-muted-foreground">
                This evangelist interview link is invalid or has expired.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Startup Idea Validation Interview
            </h1>
            <p className="text-gray-600">
              Help us validate and improve this startup concept with your valuable feedback
            </p>
          </div>

          {!isStarted ? (
            <Card className="max-w-2xl mx-auto">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  <Target className="h-5 w-5" />
                  Welcome, {evangelist.name}!
                </CardTitle>
                <CardDescription>
                  You've been invited to provide feedback on a startup idea
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert>
                  <Lightbulb className="h-4 w-4" />
                  <AlertDescription>
                    This interview will take about 10-15 minutes. Your feedback will help the founder understand if their idea solves real problems and how to improve it.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <h3 className="font-semibold">What to expect:</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      Questions about your experience with this type of problem
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      Your thoughts on potential solutions
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      Feedback on the proposed startup idea
                    </li>
                  </ul>
                </div>

                <Button 
                  onClick={startChatSession} 
                  disabled={isLoading}
                  className="w-full"
                  size="lg"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Start Interview
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Interview Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span>Questions</span>
                        <span className="font-medium">{step - 1}/{chatQuestions.length}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${((step - 1) / chatQuestions.length) * 100}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        {chatSession?.status === "Completed" ? (
                          <>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span className="text-green-700">Interview Complete</span>
                          </>
                        ) : (
                          <>
                            <Clock className="h-4 w-4 text-blue-500" />
                            <span className="text-blue-700">In Progress</span>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="lg:col-span-3">
                <Card className="h-[600px] flex flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Interview Chat
                    </CardTitle>
                    <CardDescription>
                      Concept: {chatSession?.validationName}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <ScrollArea className="flex-1 pr-4">
                      <div className="space-y-4">
                        {chatSession?.messages.map((message, index) => (
                          <div
                            key={index}
                            className={`flex gap-3 ${
                              message.role === "user" ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`flex gap-3 max-w-[80%] ${
                                message.role === "user" ? "flex-row-reverse" : "flex-row"
                              }`}
                            >
                              <Avatar className="w-8 h-8">
                                <AvatarFallback>
                                  {message.role === "user" ? (
                                    <User className="h-4 w-4" />
                                  ) : (
                                    <Bot className="h-4 w-4" />
                                  )}
                                </AvatarFallback>
                              </Avatar>
                              <div
                                className={`rounded-lg p-3 ${
                                  message.role === "user"
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-100 text-gray-900"
                                }`}
                              >
                                <p className="text-sm leading-relaxed">
                                  {message.content}
                                </p>
                                <p className="text-xs opacity-70 mt-1">
                                  {new Date(message.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                        {isSending && (
                          <div className="flex gap-3 justify-start">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback>
                                <Bot className="h-4 w-4" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="bg-gray-100 rounded-lg p-3">
                              <div className="flex items-center gap-2">
                                <div className="flex space-x-1">
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                </div>
                                <span className="text-xs text-gray-500">Thinking...</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>

                    {chatSession?.status !== "Completed" && (
                      <div className="border-t pt-4 mt-4">
                        <div className="flex gap-2">
                          <Textarea
                            placeholder="Type your response..."
                            value={currentMessage}
                            onChange={(e) => setCurrentMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            disabled={isSending}
                            className="resize-none"
                            rows={2}
                          />
                          <Button
                            onClick={sendMessage}
                            disabled={!currentMessage.trim() || isSending}
                            size="icon"
                            className="self-end"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {chatSession?.status === "Completed" && (
                      <Alert className="mt-4">
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>
                          Thank you for completing the interview! Your feedback is valuable and will help improve this startup idea.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}