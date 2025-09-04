"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Send, MessageCircle, CheckCircle, Clock } from "lucide-react";

interface ChatMessage {
  role: string;
  content: string;
  timestamp: string;
}

interface EvangelistSession {
  sessionToken: string;
  validationName: string;
  problemStatement: string;
  evangelistName?: string;
  sessionStatus: string;
  chatTranscript?: string;
  createdAt: string;
}

interface ChatResponse {
  message: string;
  isComplete: boolean;
  nextQuestion?: string;
}

export default function EvangelistChatPage() {
  const params = useParams();
  const sessionToken = params.sessionToken as string;
  
  const [session, setSession] = useState<EvangelistSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sessionToken) {
      loadSession();
    }
  }, [sessionToken]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadSession = async () => {
    try {
      const response = await fetch(`/api/EvangelistChat/session/${sessionToken}`);
      if (response.ok) {
        const sessionData = await response.json();
        setSession(sessionData);
        
        // Load existing chat transcript
        if (sessionData.chatTranscript) {
          const transcript = JSON.parse(sessionData.chatTranscript);
          setMessages(transcript);
        }
        
        setIsComplete(sessionData.sessionStatus === "Completed");
        
        // If no messages yet, start the conversation
        if (!sessionData.chatTranscript || JSON.parse(sessionData.chatTranscript).length === 0) {
          await startInterview();
        }
      } else {
        console.error("Failed to load session:", response.status);
      }
    } catch (error) {
      console.error("Error loading session:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const startInterview = async () => {
    try {
      const response = await fetch(`/api/EvangelistChat/session/${sessionToken}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: "Hello, I'm ready to start the interview." }),
      });

      if (response.ok) {
        const chatResponse: ChatResponse = await response.json();
        const newMessage: ChatMessage = {
          role: "assistant",
          content: chatResponse.message,
          timestamp: new Date().toISOString(),
        };
        setMessages([newMessage]);
        setIsComplete(chatResponse.isComplete);
      }
    } catch (error) {
      console.error("Error starting interview:", error);
    }
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() || isSending || isComplete) return;

    setIsSending(true);
    
    // Add user message to chat
    const userMessage: ChatMessage = {
      role: "user",
      content: currentMessage.trim(),
      timestamp: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage("");

    try {
      const response = await fetch(`/api/EvangelistChat/session/${sessionToken}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userMessage.content }),
      });

      if (response.ok) {
        const chatResponse: ChatResponse = await response.json();
        
        const assistantMessage: ChatMessage = {
          role: "assistant",
          content: chatResponse.message,
          timestamp: new Date().toISOString(),
        };
        
        setMessages(prev => [...prev, assistantMessage]);
        setIsComplete(chatResponse.isComplete);
      } else {
        console.error("Failed to send message:", response.status);
      }
    } catch (error) {
      console.error("Error sending message:", error);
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

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading interview session...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <Card className="w-full max-w-md bg-black/20 backdrop-blur-sm border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-white">Session Not Found</CardTitle>
            <CardDescription className="text-gray-300">
              The interview session could not be found. Please check your link.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto p-4 max-w-4xl">
        {/* Header */}
        <Card className="mb-6 bg-black/20 backdrop-blur-sm border-purple-500/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <MessageCircle className="h-6 w-6" />
                  Startup Validation Interview
                </CardTitle>
                <CardDescription className="text-gray-300 mt-2">
                  <strong>Problem:</strong> {session.problemStatement}
                </CardDescription>
              </div>
              <Badge variant={isComplete ? "default" : "secondary"} className="bg-purple-600">
                {isComplete ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Complete
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4 mr-1" />
                    In Progress
                  </>
                )}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        {/* Chat Interface */}
        <Card className="bg-black/20 backdrop-blur-sm border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-white">Interview Chat</CardTitle>
            <CardDescription className="text-gray-300">
              Help validate this startup idea by sharing your thoughts and experiences.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Messages */}
            <ScrollArea className="h-96 mb-4 pr-4">
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.role === "user"
                          ? "bg-purple-600 text-white"
                          : "bg-gray-700 text-gray-100"
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{message.content}</div>
                      <div className="text-xs opacity-70 mt-1">
                        {formatTimestamp(message.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
                
                {isSending && (
                  <div className="flex justify-start">
                    <div className="bg-gray-700 text-gray-100 rounded-lg p-3 max-w-[80%]">
                      <div className="flex items-center space-x-2">
                        <div className="animate-pulse">Thinking...</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div ref={messagesEndRef} />
            </ScrollArea>

            {/* Input */}
            {!isComplete && (
              <div className="flex gap-2">
                <Input
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your response..."
                  disabled={isSending}
                  className="bg-gray-800/50 border-purple-500/20 text-white placeholder-gray-400"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!currentMessage.trim() || isSending}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            )}

            {isComplete && (
              <div className="text-center">
                <Badge variant="default" className="bg-green-600">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Interview Complete - Thank you for your time!
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-6 text-center text-gray-400 text-sm">
          <p>Powered by FoundrLab - Startup Validation Platform</p>
        </div>
      </div>
    </div>
  );
}