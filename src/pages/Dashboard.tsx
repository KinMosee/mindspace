import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Calendar,
  MessageCircle,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Search,
  Plus,
  TrendingUp,
  Clock,
  CheckCircle2,
  Menu,
  X,
  Video,
  Mic,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api, {
  Booking,
  Community,
  DirectMessage,
  User,
  Therapist,
  Notification,
} from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { LucideIcon } from "lucide-react";

// Type guards for union types
function isUser(obj: User | string): obj is User {
  return typeof obj === "object" && obj !== null && "fullName" in obj;
}

function isTherapist(obj: Therapist | string): obj is Therapist {
  return typeof obj === "object" && obj !== null && "fullName" in obj;
}

function isCommunity(obj: Community | string): obj is Community {
  return typeof obj === "object" && obj !== null && "name" in obj;
}

const SESSION_MODES = [
  { value: "video", label: "Video Call", icon: Video },
  { value: "audio", label: "Audio Call", icon: Mic },
  { value: "chat", label: "Chat", icon: MessageSquare },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, loading: authLoading, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [profilePicture, setProfilePicture] = useState<string>("");

  useEffect(() => {
    if (!authLoading && !token) {
      navigate("/user-login");
    } else if (token) {
      fetchDashboardData();
    }
  }, [token, authLoading, navigate]);

  // Load profile picture from local storage
  useEffect(() => {
    const savedPicture = localStorage.getItem("mindspace_profile_picture");
    if (savedPicture) {
      setProfilePicture(savedPicture);
    } else if (user?.avatarUrl) {
      setProfilePicture(user.avatarUrl);
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const [bookingsRes, messagesRes, communitiesRes, notificationsRes] =
        await Promise.all([
          api.getBookings(),
          api.getRecentMessages(),
          api.getCommunities(),
          user ? api.getNotifications(user._id) : Promise.resolve([]),
        ]);

      setBookings(bookingsRes.slice(0, 5));
      setMessages(messagesRes.slice(0, 5));
      setCommunities(communitiesRes.slice(0, 3));
      setNotifications(notificationsRes || []);
      setUnreadCount(
        (notificationsRes || []).filter((n: Notification) => !n.isRead).length,
      );
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
    navigate("/user-login");
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const userName = user?.fullName || user?.email?.split("@")[0] || "User";
  const upcomingCount = bookings.filter(
    (b) => b.status === "confirmed" && new Date(b.scheduledAt) >= new Date(),
  ).length;
  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const messageUnreadCount = messages.filter((m) => !m.isRead).length;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const getTherapistName = (therapist: Therapist | string) => {
    if (isTherapist(therapist)) {
      return therapist.fullName || "Therapist";
    }
    return "Therapist";
  };

  const getTherapistInitials = (therapist: Therapist | string) => {
    if (isTherapist(therapist)) {
      return (
        therapist.fullName
          ?.split(" ")
          .slice(1, 3)
          .map((n) => n[0])
          .join("") || "T"
      );
    }
    return "T";
  };

  const getSenderName = (sender: User | string) => {
    if (isUser(sender)) {
      return sender.fullName;
    }
    return "Unknown";
  };

  const getModeLabel = (mode: string) => {
    return SESSION_MODES.find((m) => m.value === mode)?.label || "Video Call";
  };

  const navItems = [
    { icon: BarChart3, label: "Overview", to: "/user-dashboard" },
    {
      icon: Calendar,
      label: "Sessions",
      to: "/sessions",
      badge: upcomingCount > 0 ? String(upcomingCount) : undefined,
    },
    {
      icon: MessageCircle,
      label: "Messages",
      to: "/messages",
      badge: messageUnreadCount > 0 ? String(messageUnreadCount) : undefined,
    },
    {
      icon: Bell,
      label: "Notifications",
      to: "/notifications",
      badge: unreadCount > 0 ? String(unreadCount) : undefined,
    },
    { icon: Users, label: "My Communities", to: "/my-communities" },
    { icon: Plus, label: "Book Session", to: "/book" },
    { icon: Settings, label: "Settings", to: "/settings" },
  ];

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg gradient-hero flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-sidebar-foreground">
                MindSpace
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-sidebar-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <NavItem
                key={item.to}
                icon={item.icon}
                label={item.label}
                to={item.to}
                badge={item.badge}
                active={location.pathname === item.to}
              />
            ))}
          </nav>

          {/* User */}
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
                  {user?.email}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
          <div className="flex items-center justify-between px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-muted"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  className="pl-9 w-64 h-10 bg-muted/50 border-0"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/notifications">
                <Button variant="ghost" size="sm" className="relative">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-[10px] flex items-center justify-center text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Link to="/book">
                <Button variant="default" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Book Session
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-4 lg:p-8">
          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-2">
              Welcome back, {userName}! 👋
            </h1>
            <p className="text-muted-foreground">
              Here's an overview of your mental wellness journey.
            </p>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            <StatCard
              icon={Calendar}
              label="Upcoming Sessions"
              value={String(upcomingCount)}
              trend="Active bookings"
              color="bg-primary/10 text-primary"
            />
            <StatCard
              icon={MessageCircle}
              label="Unread Messages"
              value={String(messageUnreadCount)}
              trend={messageUnreadCount > 0 ? "New messages" : "All caught up"}
              color="bg-accent/10 text-accent"
            />
            <StatCard
              icon={Users}
              label="Communities"
              value={String(communities.length)}
              trend="Join discussions"
              color="bg-success/10 text-success"
            />
            <StatCard
              icon={TrendingUp}
              label="Wellness Score"
              value="78%"
              trend="+5% from last week"
              color="bg-warning/10 text-warning"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upcoming Sessions */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card rounded-2xl border border-border shadow-card p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-foreground">
                    Upcoming Sessions
                  </h2>
                  <Link to="/sessions">
                    <Button variant="ghost" size="sm" className="text-primary">
                      View All
                    </Button>
                  </Link>
                </div>
                <div className="space-y-4">
                  {bookings.length > 0 ? (
                    bookings.map((session) => (
                      <div
                        key={session._id}
                        className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-medium">
                            {getTherapistInitials(session.therapistId)}
                          </div>
                          <div>
                            <div className="font-medium text-foreground">
                              {getTherapistName(session.therapistId)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {formatDate(session.scheduledAt)} •{" "}
                              {formatTime(session.scheduledAt)} •{" "}
                              {getModeLabel(session.sessionMode || "video")}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {session.status === "confirmed" ? (
                            <span className="flex items-center gap-1 text-xs text-success bg-success/10 px-2 py-1 rounded-full">
                              <CheckCircle2 className="w-3 h-3" />
                              Confirmed
                            </span>
                          ) : session.status === "pending" ? (
                            <span className="flex items-center gap-1 text-xs text-warning bg-warning/10 px-2 py-1 rounded-full">
                              <Clock className="w-3 h-3" />
                              Pending
                            </span>
                          ) : session.status === "cancelled" ? (
                            <span className="flex items-center gap-1 text-xs text-destructive bg-destructive/10 px-2 py-1 rounded-full">
                              Cancelled
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-muted bg-muted/10 px-2 py-1 rounded-full">
                              {session.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No upcoming sessions</p>
                      <Link to="/book">
                        <Button variant="link" className="text-primary">
                          Book your first session
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Recent Messages */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl border border-border shadow-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-foreground">
                  Messages
                </h2>
                <Link to="/messages">
                  <Button variant="ghost" size="sm" className="text-primary">
                    View All
                  </Button>
                </Link>
              </div>
              <div className="space-y-4">
                {messages.length > 0 ? (
                  messages.map((message) => (
                    <div
                      key={message._id}
                      className={`p-4 rounded-xl transition-colors cursor-pointer ${
                        !message.isRead
                          ? "bg-primary/5 border border-primary/10"
                          : "bg-muted/30 hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-medium text-foreground text-sm">
                          {getSenderName(message.senderId)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {getTimeAgo(message.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {message.content}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No messages yet</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Recent Notifications Preview */}
          {notifications.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-6 bg-card rounded-2xl border border-border shadow-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-foreground">
                  Recent Notifications
                </h2>
                <Link to="/notifications">
                  <Button variant="ghost" size="sm" className="text-primary">
                    View All
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {notifications.slice(0, 3).map((notification) => (
                  <div
                    key={notification._id}
                    className={`p-4 rounded-xl transition-colors ${
                      !notification.isRead
                        ? "bg-primary/5 border border-primary/10"
                        : "bg-muted/30"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-medium text-foreground text-sm">
                        {notification.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {getTimeAgo(notification.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {notification.message}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Communities */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 bg-card rounded-2xl border border-border shadow-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">
                Your Communities
              </h2>
              <Link to="/my-communities">
                <Button variant="ghost" size="sm" className="text-primary">
                  View All
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {communities.length > 0 ? (
                communities.map((community) => (
                  <Link
                    key={community._id}
                    to={`/community/${community._id}`}
                    className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <div className="font-medium text-foreground mb-2">
                      {community.name}
                    </div>
                    <div className="text-sm text-muted-foreground line-clamp-2 mb-2">
                      {community.description || "Join the discussion"}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {community.memberCount || 0}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="col-span-3 text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No communities yet</p>
                  <Link to="/my-communities">
                    <Button variant="link" className="text-primary">
                      Explore communities
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

function NavItem({
  icon: Icon,
  label,
  to,
  active,
  badge,
}: {
  icon: LucideIcon;
  label: string;
  to: string;
  active?: boolean;
  badge?: string;
}) {
  return (
    <Link
      to={to}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-sidebar-accent text-sidebar-primary"
          : "text-sidebar-foreground hover:bg-sidebar-accent/50"
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5" />
        {label}
      </div>
      {badge && (
        <span className="px-2 py-0.5 rounded-full text-xs bg-primary text-primary-foreground">
          {badge}
        </span>
      )}
    </Link>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  color,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  trend: string;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl border border-border shadow-card p-3"
    >
      <div
        className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center mb-2`}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-xl font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-xs text-primary mt-1">{trend}</div>
    </motion.div>
  );
}
