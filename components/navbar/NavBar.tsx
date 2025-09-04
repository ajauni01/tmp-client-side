"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import ThemeToggle from "@/components/theme/ThemeToggle";
import ClientOnly from "@/components/ui/client-only";
import { Menu, X, User, Mail, Calendar, LogOut, Rocket } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string;
  createdAt: string;
}

export default function NavBar() {
  const { logout, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  const getDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    } else if (user?.firstName) {
      return user.firstName;
    } else if (user?.email) {
      return user.email.split('@')[0];
    } else {
      return 'User';
    }
  };

  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    } else if (user?.firstName) {
      return user.firstName[0].toUpperCase();
    } else if (user?.email) {
      return user.email[0].toUpperCase();
    } else {
      return 'U';
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 border-b border-slate-700/50 p-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link href="/">
          <div className="flex items-center space-x-3 cursor-pointer">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Rocket className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
              FoundrLab
            </h1>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          <nav className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className={`text-sm font-medium transition-colors ${
                isActive("/dashboard")
                  ? "text-white border-b-2 border-blue-400 pb-1"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/problems"
              className={`text-sm font-medium transition-colors ${
                isActive("/problems")
                  ? "text-white border-b-2 border-blue-400 pb-1"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Problems
            </Link>
            <Link
              href="/concepts"
              className={`text-sm font-medium transition-colors ${
                isActive("/concepts")
                  ? "text-white border-b-2 border-blue-400 pb-1"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Concepts
            </Link>
            <Link
              href="/validation"
              className={`text-sm font-medium transition-colors ${
                isActive("/validation")
                  ? "text-white border-b-2 border-blue-400 pb-1"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Validation
            </Link>
            <Link
              href="/mvp"
              className={`text-sm font-medium transition-colors ${
                isActive("/mvp")
                  ? "text-white border-b-2 border-blue-400 pb-1"
                  : "text-white/80 hover:text-white"
              }`}
            >
              MVP
            </Link>
            <Link
              href="/journey_map"
              className={`text-sm font-medium transition-colors ${
                isActive("/journey_map")
                  ? "text-white border-b-2 border-blue-400 pb-1"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Journey Map
            </Link>
          </nav>
          {mounted && (
            <ThemeToggle />
          )}
          {user ? (
            <Avatar 
              className="h-8 w-8 cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
              onClick={() => setShowProfileModal(true)}
            >
              <AvatarImage src={user.profileImageUrl} alt={getDisplayName()} />
              <AvatarFallback className="bg-blue-500 text-white text-sm font-medium">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
          ) : (
            <Button 
              onClick={() => window.location.href = "/login"}
              variant="outline" 
              size="sm"
            >
              Sign In
            </Button>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center gap-2">
          {mounted && (
            <>
              <ThemeToggle />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      <ClientOnly>
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-border">
            <nav className="flex flex-col space-y-3 pt-4">
              <Link
                href="/dashboard"
                className={`text-sm font-medium px-2 py-1 ${
                  isActive("/dashboard")
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                href="/problems"
                className={`text-sm font-medium px-2 py-1 ${
                  isActive("/problems")
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Problems
              </Link>
              <Link
                href="/concepts"
                className={`text-sm font-medium px-2 py-1 ${
                  isActive("/concepts")
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Concepts
              </Link>
              <Link
                href="/validation"
                className={`text-sm font-medium px-2 py-1 ${
                  isActive("/validation")
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Validation
              </Link>
              <Link
                href="/mvp"
                className={`text-sm font-medium px-2 py-1 ${
                  isActive("/mvp")
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                MVP
              </Link>
              <Link
                href="/journey_map"
                className={`text-sm font-medium px-2 py-1 ${
                  isActive("/journey_map")
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Journey Map
              </Link>
              {user ? (
                <div className="px-2 py-1">
                  <Button 
                    onClick={() => {
                      setShowProfileModal(true);
                      setMobileMenuOpen(false);
                    }}
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                  >
                    Profile
                  </Button>
                </div>
              ) : (
                <div className="px-2 py-1">
                  <Button 
                    onClick={() => {
                      window.location.href = "/login";
                      setMobileMenuOpen(false);
                    }}
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                  >
                    Sign In
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </ClientOnly>

      {/* Profile Modal */}
      <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user?.profileImageUrl} alt={getDisplayName()} />
                <AvatarFallback className="bg-blue-500 text-white">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold">{getDisplayName()}</h3>
                <p className="text-sm text-muted-foreground">User Profile</p>
              </div>
            </DialogTitle>
            <DialogDescription>
              View your account information and manage your profile settings.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm text-muted-foreground">{user?.email || 'Not provided'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Member Since</p>
                <p className="text-sm text-muted-foreground">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">User ID</p>
                <p className="text-sm text-muted-foreground font-mono">{user?.id || 'Unknown'}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button 
              variant="outline" 
              onClick={() => setShowProfileModal(false)}
              className="flex-1"
            >
              Close
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleLogout}
              className="flex-1"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </nav>
  );
}