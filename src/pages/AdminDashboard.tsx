import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Users,
  Calendar,
  MessageCircle,
  BookOpen,
  Settings,
  LogOut,
  Plus,
  TrendingUp,
  UserPlus,
  BarChart3,
  Menu,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Edit,
  Trash2,
  Bell,
  UsersRound,
  Info,
  User,
  Video,
  AudioLines,
  Stethoscope,
  Tag,
  Folder,
  Mail,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import api, { Therapist, Booking } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { CreateTherapistModal } from "@/components/admin/CreateTherapistModal";
import { EditTherapistModal } from "@/components/admin/EditTherapistModal";
import {
  CommunitiesTab,
  CreateCommunityModal,
} from "@/components/admin/CommunitiesTab";
import { AdminMessagesTab } from "@/components/admin/AdminMessagesTab";
import ContentTab from "@/components/admin/ContentTab";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const bookingsData = [
  { month: "Jan", bookings: 45 },
  { month: "Feb", bookings: 52 },
  { month: "Mar", bookings: 78 },
  { month: "Apr", bookings: 65 },
  { month: "May", bookings: 89 },
  { month: "Jun", bookings: 95 },
];

const usersData = [
  { week: "Week 1", users: 120 },
  { week: "Week 2", users: 145 },
  { week: "Week 3", users: 132 },
  { week: "Week 4", users: 178 },
];

const chatActivityData = [
  { name: "User-Therapist", value: 65, color: "hsl(var(--primary))" },
  { name: "AI Chatbot", value: 25, color: "hsl(var(--accent))" },
  { name: "Community", value: 10, color: "hsl(var(--success))" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, role, loading: authLoading, signOut } = useAuth();
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTherapists: 0,
    totalBookings: 0,
    pendingBookings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreateCommunityModal, setShowCreateCommunityModal] =
    useState(false);
  const [editingTherapist, setEditingTherapist] = useState<Therapist | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState("overview");

  const [specializations, setSpecializations] = useState<string[]>([
    "Anxiety",
    "Depression",
    "Trauma",
    "Relationship Issues",
    "Family Conflict",
    "Stress Management",
    "Grief & Loss",
    "Self-Esteem",
    "Addiction",
    "Eating Disorders",
    "Sleep Issues",
    "Work-Life Balance",
  ]);
  const [communityCategories, setCommunityCategories] = useState<string[]>([
    "General Support",
    "Anxiety Support",
    "Depression Support",
    "Grief & Healing",
    "Mindfulness",
    "Self-Care",
  ]);
  const [blogCategories, setBlogCategories] = useState<string[]>([
    "Mental Health",
    "Wellness Tips",
    "Therapy Resources",
    "Self-Improvement",
    "Mindfulness",
    "Expert Advice",
  ]);

  useEffect(() => {
    if (!authLoading && (!user || role !== "admin")) {
      toast.error("Admin access required");
      navigate("/admin-login");
    }
  }, [user, role, authLoading, navigate]);

  useEffect(() => {
    if (user && role === "admin") {
      fetchData();
    }
  }, [user, role]);

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchTherapists(), fetchStats()]);
    setLoading(false);
  };

  const fetchTherapists = async () => {
    try {
      const data = await api.getTherapists();
      setTherapists(data);
    } catch (error) {
      console.error("Error fetching therapists:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const therapistsData = await api.getTherapists();
      const bookingsData = await api.getBookings();
      const pendingBookings = bookingsData.filter(
        (b) => b.status === "pending",
      ).length;

      setStats({
        totalUsers: 0,
        totalTherapists: therapistsData.length,
        totalBookings: bookingsData.length,
        pendingBookings: pendingBookings,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
    navigate("/admin-login");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg gradient-hero flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-sidebar-foreground">
                Admin Portal
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-sidebar-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            <NavItem
              icon={BarChart3}
              label="Overview"
              active={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
            />
            <NavItem
              icon={Users}
              label="Therapists"
              active={activeTab === "therapists"}
              onClick={() => setActiveTab("therapists")}
            />
            <NavItem
              icon={UsersRound}
              label="Communities"
              active={activeTab === "communities"}
              onClick={() => setActiveTab("communities")}
            />
            <NavItem
              icon={Calendar}
              label="Bookings"
              active={activeTab === "bookings"}
              onClick={() => setActiveTab("bookings")}
            />
            <NavItem
              icon={MessageCircle}
              label="Messages"
              active={activeTab === "messages"}
              onClick={() => setActiveTab("messages")}
            />
            <NavItem
              icon={BookOpen}
              label="Content"
              active={activeTab === "content"}
              onClick={() => setActiveTab("content")}
            />
            <NavItem
              icon={Stethoscope}
              label="Specializations"
              active={activeTab === "specializations"}
              onClick={() => setActiveTab("specializations")}
            />
            <NavItem
              icon={Folder}
              label="Community Categories"
              active={activeTab === "communityCategories"}
              onClick={() => setActiveTab("communityCategories")}
            />
            <NavItem
              icon={Tag}
              label="Blog Categories"
              active={activeTab === "blogCategories"}
              onClick={() => setActiveTab("blogCategories")}
            />
            <NavItem
              icon={Settings}
              label="Settings"
              active={activeTab === "settings"}
              onClick={() => setActiveTab("settings")}
            />
          </nav>

          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center text-destructive font-medium">
                A
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sidebar-foreground truncate">
                  Administrator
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

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
          <div className="flex items-center justify-between px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-muted"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-semibold text-foreground">
                {activeTab === "overview" && ""}
                {activeTab === "therapists" && ""}
                {activeTab === "communities" && ""}
                {activeTab === "bookings" && ""}
                {activeTab === "messages" && ""}
                {activeTab === "content" && ""}
                {activeTab === "specializations" && "Specializations"}
                {activeTab === "communityCategories" && "Community Categories"}
                {activeTab === "blogCategories" && "Blog Categories"}
                {activeTab === "settings" && "Settings"}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2 rounded-lg hover:bg-muted text-muted-foreground">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-destructive" />
              </button>
              {activeTab === "therapists" && (
                <Button onClick={() => setShowCreateModal(true)}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Therapist
                </Button>
              )}
              {activeTab === "communities" && (
                <Button onClick={() => setShowCreateCommunityModal(true)}>
                  <UsersRound className="w-4 h-4 mr-2" />
                  Create Community
                </Button>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          {activeTab === "overview" && <OverviewTab stats={stats} />}
          {activeTab === "therapists" && (
            <TherapistsTab
              therapists={therapists}
              onRefresh={fetchTherapists}
              onEdit={(therapist) => setEditingTherapist(therapist)}
            />
          )}
          {activeTab === "communities" && (
            <CommunitiesTab
              onCreateClick={() => setShowCreateCommunityModal(true)}
            />
          )}
          {activeTab === "bookings" && <BookingsTab />}
          {activeTab === "messages" && <AdminMessagesTab />}
          {activeTab === "content" && (
            <ContentTab blogCategories={blogCategories} />
          )}
          {activeTab === "specializations" && (
            <SpecializationsTab
              specializations={specializations}
              setSpecializations={setSpecializations}
            />
          )}
          {activeTab === "communityCategories" && (
            <CommunityCategoriesTab
              categories={communityCategories}
              setCategories={setCommunityCategories}
            />
          )}
          {activeTab === "blogCategories" && (
            <BlogCategoriesTab
              categories={blogCategories}
              setCategories={setBlogCategories}
            />
          )}
          {activeTab === "settings" && (
            <div className="bg-card rounded-2xl border border-border p-8 text-center">
              <Settings className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Settings Coming Soon
              </h3>
              <p className="text-muted-foreground">
                Platform settings will be available shortly.
              </p>
            </div>
          )}
        </main>
      </div>

      <CreateTherapistModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={fetchTherapists}
      />
      <EditTherapistModal
        isOpen={!!editingTherapist}
        onClose={() => setEditingTherapist(null)}
        onSuccess={fetchTherapists}
        therapist={editingTherapist}
      />
      {showCreateCommunityModal && (
        <CreateCommunityModal
          isOpen={showCreateCommunityModal}
          onClose={() => setShowCreateCommunityModal(false)}
          onSuccess={() => setShowCreateCommunityModal(false)}
        />
      )}
    </div>
  );
}

function NavItem({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: any;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active ? "bg-sidebar-accent text-sidebar-primary" : "text-sidebar-foreground hover:bg-sidebar-accent/50"}`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </button>
  );
}

function OverviewTab({ stats }: { stats: any }) {
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={Users}
          label="Total Users"
          value={stats.totalUsers}
          color="bg-primary/10 text-primary"
        />
        <StatCard
          icon={UserPlus}
          label="Therapists"
          value={stats.totalTherapists}
          color="bg-accent/10 text-accent"
        />
        <StatCard
          icon={Calendar}
          label="Total Bookings"
          value={stats.totalBookings}
          color="bg-success/10 text-success"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={stats.pendingBookings}
          color="bg-warning/10 text-warning"
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border shadow-card p-6"
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Bookings Trend
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={bookingsData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="month"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Line
                type="monotone"
                dataKey="bookings"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border shadow-card p-6"
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Weekly Active Users
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={usersData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="week"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Bar
                dataKey="users"
                fill="hsl(var(--accent))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card rounded-2xl border border-border shadow-card p-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Chat Activity Distribution
        </h3>
        <div className="flex items-center justify-center">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={chatActivityData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {chatActivityData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </>
  );
}

function TherapistsTab({
  therapists,
  onRefresh,
  onEdit,
}: {
  therapists: Therapist[];
  onRefresh: () => void;
  onEdit: (therapist: Therapist) => void;
}) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (therapistId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this therapist? This action cannot be undone.",
      )
    )
      return;
    setDeletingId(therapistId);
    try {
      await api.deleteTherapist(therapistId);
      toast.success("Therapist deleted successfully");
      onRefresh();
    } catch (error) {
      console.error("Error deleting therapist:", error);
      toast.error("Failed to delete therapist");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                Therapist
              </th>
              <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                Specializations
              </th>
              <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                Experience
              </th>
              <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                Rate
              </th>
              <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                Status
              </th>
              <th className="text-right px-6 py-4 text-sm font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {therapists.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-muted-foreground"
                >
                  No therapists found. Click "Add Therapist" to create one.
                </td>
              </tr>
            ) : (
              therapists.map((therapist) => (
                <tr
                  key={therapist._id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-medium">
                        {typeof therapist.userId === "object" &&
                        therapist.userId?.fullName
                          ? therapist.userId.fullName[0]
                          : "T"}
                      </div>
                      <div>
                        <div className="font-medium text-foreground">
                          {typeof therapist.userId === "object" &&
                          therapist.userId?.fullName
                            ? therapist.userId.fullName
                            : "Unknown"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {therapist.bio?.slice(0, 50) || "No bio"}...
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {therapist.specializations.slice(0, 2).map((spec) => (
                        <span
                          key={spec}
                          className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full"
                        >
                          {spec}
                        </span>
                      ))}
                      {therapist.specializations.length > 2 && (
                        <span className="text-xs text-muted-foreground">
                          +{therapist.specializations.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground">
                    {therapist.yearsExperience} years
                  </td>
                  <td className="px-6 py-4">
                    {therapist.isAvailable ? (
                      <span className="flex items-center gap-1 text-xs text-success bg-success/10 px-2 py-1 rounded-full w-fit">
                        <CheckCircle2 className="w-3 h-3" />
                        Available
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full w-fit">
                        <XCircle className="w-3 h-3" />
                        Unavailable
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(therapist)}
                        className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(therapist._id)}
                        disabled={deletingId === therapist._id}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BookingsTab() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showInfoDialog, setShowInfoDialog] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const data = await api.getBookings();
      setBookings(data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTherapistName = (booking: Booking) => {
    if (
      typeof booking.therapistId === "object" &&
      booking.therapistId?.userId
    ) {
      const therapist = booking.therapistId.userId as any;
      return therapist.fullName || "Unknown Therapist";
    }
    return "Unknown Therapist";
  };

  const getClientName = (booking: Booking) => {
    if (typeof booking.userId === "object" && booking.userId?.fullName)
      return booking.userId.fullName;
    return "Unknown Client";
  };

  const getClientEmail = (booking: Booking) => {
    if (typeof booking.userId === "object" && booking.userId?.email)
      return booking.userId.email;
    return "No email";
  };

  const getTherapistEmail = (booking: Booking) => {
    if (
      typeof booking.therapistId === "object" &&
      booking.therapistId?.userId
    ) {
      const therapist = booking.therapistId.userId as any;
      return therapist.email || "No email";
    }
    return "No email";
  };

  const getSessionDuration = (booking: Booking) => {
    return booking.durationMinutes
      ? `${booking.durationMinutes} minutes`
      : "Not specified";
  };

  const getTherapistInitials = (booking: Booking) => {
    const name = getTherapistName(booking);
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getClientInitials = (booking: Booking) => {
    const name = getClientName(booking);
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading)
    return (
      <div className="text-center py-8 text-muted-foreground">
        Loading bookings...
      </div>
    );

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Recent Bookings
      </h3>
      {bookings.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No bookings yet.
        </p>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <div>
                <div className="font-medium text-foreground">
                  Booking #{booking._id.slice(0, 8)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {new Date(booking.scheduledAt).toLocaleDateString()} at{" "}
                  {new Date(booking.scheduledAt).toLocaleTimeString()}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs px-2 py-1 rounded-full ${booking.status === "confirmed" ? "bg-success/10 text-success" : booking.status === "pending" ? "bg-warning/10 text-warning" : booking.status === "completed" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
                >
                  {booking.status}
                </span>
                <button
                  onClick={() => {
                    setSelectedBooking(booking);
                    setShowInfoDialog(true);
                  }}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={showInfoDialog} onOpenChange={setShowInfoDialog}>
        <DialogContent className="w-[95%] max-w-sm md:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Booking Details
            </DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                  Therapist
                </h4>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Avatar>
                    <AvatarFallback className="gradient-hero text-primary-foreground">
                      {getTherapistInitials(selectedBooking)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground">
                      {getTherapistName(selectedBooking)}
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {getTherapistEmail(selectedBooking)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                  Client
                </h4>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Avatar>
                    <AvatarFallback className="bg-accent text-accent-foreground">
                      {getClientInitials(selectedBooking)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground">
                      {getClientName(selectedBooking)}
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {getClientEmail(selectedBooking)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                  Session Details
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        Date
                      </span>
                    </div>
                    <p className="font-medium text-foreground">
                      {new Date(
                        selectedBooking.scheduledAt,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        Time
                      </span>
                    </div>
                    <p className="font-medium text-foreground">
                      {new Date(
                        selectedBooking.scheduledAt,
                      ).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Timer className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        Duration
                      </span>
                    </div>
                    <p className="font-medium text-foreground">
                      {getSessionDuration(selectedBooking)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: any;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-border shadow-card p-5"
    >
      <div
        className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-bold text-foreground mb-1">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </motion.div>
  );
}

function SpecializationsTab({
  specializations,
  setSpecializations,
}: {
  specializations: string[];
  setSpecializations: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  const [newSpec, setNewSpec] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const handleAdd = () => {
    if (newSpec.trim() && !specializations.includes(newSpec.trim())) {
      setSpecializations([...specializations, newSpec.trim()]);
      setNewSpec("");
      toast.success("Specialization added");
    }
  };

  const handleDelete = (index: number) => {
    setSpecializations(specializations.filter((_, i) => i !== index));
    toast.success("Specialization deleted");
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditValue(specializations[index]);
  };

  const saveEdit = (index: number) => {
    const updated = [...specializations];
    updated[index] = editValue.trim();
    setSpecializations(updated);
    setEditingIndex(null);
    setEditValue("");
    toast.success("Specialization updated");
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-6">
      <h3 className="text-lg font-semibold text-foreground mb-6">
        Manage Therapist Specializations
      </h3>
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={newSpec}
          onChange={(e) => setNewSpec(e.target.value)}
          placeholder="Add new specialization..."
          className="flex-1 h-10 px-4 rounded-lg border border-border bg-background text-foreground"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Add
        </Button>
      </div>
      <div className="space-y-2">
        {specializations.map((spec, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
          >
            {editingIndex === index ? (
              <div className="flex-1 flex gap-2 mr-3">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 h-8 px-3 rounded border border-border bg-background"
                  autoFocus
                />
                <Button size="sm" onClick={() => saveEdit(index)}>
                  Save
                </Button>
              </div>
            ) : (
              <span className="text-foreground">{spec}</span>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={() => startEditing(index)}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(index)}
                className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      {specializations.length === 0 && (
        <p className="text-muted-foreground text-center py-8">
          No specializations yet. Add one above.
        </p>
      )}
    </div>
  );
}

function CommunityCategoriesTab({
  categories,
  setCategories,
}: {
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  const [newCat, setNewCat] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const handleAdd = () => {
    if (newCat.trim() && !categories.includes(newCat.trim())) {
      setCategories([...categories, newCat.trim()]);
      setNewCat("");
      toast.success("Category added");
    }
  };

  const handleDelete = (index: number) => {
    setCategories(categories.filter((_, i) => i !== index));
    toast.success("Category deleted");
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditValue(categories[index]);
  };

  const saveEdit = (index: number) => {
    const updated = [...categories];
    updated[index] = editValue.trim();
    setCategories(updated);
    setEditingIndex(null);
    setEditValue("");
    toast.success("Category updated");
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-6">
      <h3 className="text-lg font-semibold text-foreground mb-6">
        Manage Community Categories
      </h3>
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          placeholder="Add new category..."
          className="flex-1 h-10 px-4 rounded-lg border border-border bg-background text-foreground"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Add
        </Button>
      </div>
      <div className="space-y-2">
        {categories.map((cat, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
          >
            {editingIndex === index ? (
              <div className="flex-1 flex gap-2 mr-3">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 h-8 px-3 rounded border border-border bg-background"
                  autoFocus
                />
                <Button size="sm" onClick={() => saveEdit(index)}>
                  Save
                </Button>
              </div>
            ) : (
              <span className="text-foreground">{cat}</span>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={() => startEditing(index)}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(index)}
                className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      {categories.length === 0 && (
        <p className="text-muted-foreground text-center py-8">
          No categories yet. Add one above.
        </p>
      )}
    </div>
  );
}

function BlogCategoriesTab({
  categories,
  setCategories,
}: {
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  const [newCat, setNewCat] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const handleAdd = () => {
    if (newCat.trim() && !categories.includes(newCat.trim())) {
      setCategories([...categories, newCat.trim()]);
      setNewCat("");
      toast.success("Category added");
    }
  };

  const handleDelete = (index: number) => {
    setCategories(categories.filter((_, i) => i !== index));
    toast.success("Category deleted");
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditValue(categories[index]);
  };

  const saveEdit = (index: number) => {
    const updated = [...categories];
    updated[index] = editValue.trim();
    setCategories(updated);
    setEditingIndex(null);
    setEditValue("");
    toast.success("Category updated");
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-6">
      <h3 className="text-lg font-semibold text-foreground mb-6">
        Manage Blog Categories
      </h3>
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          placeholder="Add new category..."
          className="flex-1 h-10 px-4 rounded-lg border border-border bg-background text-foreground"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Add
        </Button>
      </div>
      <div className="space-y-2">
        {categories.map((cat, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
          >
            {editingIndex === index ? (
              <div className="flex-1 flex gap-2 mr-3">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 h-8 px-3 rounded border border-border bg-background"
                  autoFocus
                />
                <Button size="sm" onClick={() => saveEdit(index)}>
                  Save
                </Button>
              </div>
            ) : (
              <span className="text-foreground">{cat}</span>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={() => startEditing(index)}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(index)}
                className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      {categories.length === 0 && (
        <p className="text-muted-foreground text-center py-8">
          No categories yet. Add one above.
        </p>
      )}
    </div>
  );
}
