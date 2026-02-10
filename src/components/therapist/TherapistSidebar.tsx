import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  Calendar,
  Clock,
  MessageCircle,
  Users,
  BookOpen,
  Star,
  User,
  Settings,
  LogOut,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface TherapistSidebarProps {
  userName: string;
  userEmail: string;
  activeTab: string;
  pendingCount: number;
  onTabChange: (tab: string) => void;
  onSignOut: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { id: "dashboard", icon: Calendar, label: "Dashboard" },
  { id: "bookings", icon: Clock, label: "Bookings" },
  { id: "messages", icon: MessageCircle, label: "Messages" },
  { id: "profile", icon: User, label: "My Profile" },
  { id: "communities", icon: Users, label: "Communities" },
  { id: "posts", icon: BookOpen, label: "My Posts" },
  { id: "reviews", icon: Star, label: "Reviews" },
  { id: "settings", icon: Settings, label: "Settings" },
];

export function TherapistSidebar({
  userName,
  userEmail,
  activeTab,
  pendingCount,
  onTabChange,
  onSignOut,
  isOpen,
  onClose,
}: TherapistSidebarProps) {
  const [profilePicture, setProfilePicture] = useState<string | null>(null);

  useEffect(() => {
    // Load profile picture from localStorage
    const stored = localStorage.getItem("mindspace_profile_picture");
    if (stored) {
      setProfilePicture(stored);
    }
  }, []);
  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg gradient-hero flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <span className="font-semibold text-sidebar-foreground">
                  MindSpace
                </span>
                <span className="block text-xs text-muted-foreground">
                  Therapist Portal
                </span>
              </div>
            </Link>
            <button
              onClick={onClose}
              className="lg:hidden text-sidebar-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </div>
                {item.id === "bookings" && pendingCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-primary text-primary-foreground">
                    {pendingCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3 mb-4">
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt="Profile"
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-medium">
                  {userName[0]?.toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sidebar-foreground truncate">
                  {userName}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {userEmail}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground"
              onClick={onSignOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
}
