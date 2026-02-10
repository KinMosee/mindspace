import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  Calendar,
  MessageCircle,
  Clock,
  Star,
  Menu,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import api, { Therapist, Booking } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { TherapistSidebar } from "@/components/therapist/TherapistSidebar";
import { TherapistStatCard } from "@/components/therapist/TherapistStatCard";
import { TherapistBookingsCard } from "@/components/therapist/TherapistBookingsCard";
import { TherapistAvailability } from "@/components/therapist/TherapistAvailability";
import { TherapistMessaging } from "@/components/therapist/TherapistMessaging";
import { TherapistCommunities } from "@/components/therapist/TherapistCommunities";
import { TherapistReviews } from "@/components/therapist/TherapistReviews";
import TherapistProfile from "./TherapistProfile";
import TherapistContentTab from "@/components/therapist/TherapistContentTab";

export default function TherapistDashboard() {
  const navigate = useNavigate();
  const { user, role, loading: authLoading, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [therapistData, setTherapistData] = useState<Therapist | null>(null);
  const [selectedMessageUser, setSelectedMessageUser] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [ratingData, setRatingData] = useState<{
    averageRating: number;
    totalReviews: number;
  }>({ averageRating: 0, totalReviews: 0 });

  useEffect(() => {
    if (!authLoading && (!user || role !== "therapist")) {
      toast.error("Therapist access required");
      navigate("/therapist-login");
    }
  }, [user, role, authLoading, navigate]);

  useEffect(() => {
    if (user && role === "therapist") {
      fetchTherapistData();
    }
  }, [user, role]);

  const fetchTherapistData = async () => {
    if (!user) return;

    try {
      // Try to get therapist by user ID
      const therapist = await api.getTherapistByUserId(user._id);
      setTherapistData(therapist);
      await fetchBookings(therapist._id);
      await fetchRating(therapist._id);
    } catch (error) {
      console.error("Error fetching therapist:", error);
      setLoading(false);
    }
  };

  const fetchBookings = async (tId: string) => {
    try {
      const data = await api.getTherapistBookings(tId);
      setBookings(data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRating = async (tId: string) => {
    try {
      const data = await api.getTherapistAverageRating(tId);
      setRatingData(data);
    } catch (error) {
      console.error("Error fetching rating:", error);
    }
  };

  const handleBookingAction = async (
    bookingId: string,
    action: "accept" | "reject",
  ) => {
    try {
      await api.respondToBooking(bookingId, action);
      toast.success(
        action === "accept"
          ? "Booking accepted! The client has been notified."
          : "Booking declined.",
      );

      if (therapistData) fetchBookings(therapistData._id);
    } catch (error) {
      console.error("Error responding to booking:", error);
      toast.error("Failed to respond to booking");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
    navigate("/therapist-login");
  };

  const handleMessageUser = (userId: string, userName: string) => {
    setSelectedMessageUser({ id: userId, name: userName });
    setActiveTab("messages");
  };

  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const upcomingSessions = bookings.filter(
    (b) => b.status === "confirmed" && new Date(b.scheduledAt) >= new Date(),
  );

  // Get unique users with bookings for messaging
  const usersWithBookings = Array.from(
    new Map(
      bookings.map((b) => [
        typeof b.userId === "object" ? b.userId._id : b.userId,
        {
          user_id: typeof b.userId === "object" ? b.userId._id : b.userId,
          user_name:
            typeof b.userId === "object" ? b.userId.fullName : "Unknown",
          last_booking: b.scheduledAt,
        },
      ]),
    ).values(),
  );

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">
            Loading therapist dashboard...
          </p>
        </div>
      </div>
    );
  }

  const userName = user?.fullName || user?.email?.split("@")[0] || "Therapist";

  return (
    <div className="min-h-screen bg-muted/20">
      <TherapistSidebar
        userName={userName}
        userEmail={user?.email || ""}
        activeTab={activeTab}
        pendingCount={pendingBookings.length}
        onTabChange={setActiveTab}
        onSignOut={handleSignOut}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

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
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2 rounded-lg hover:bg-muted text-muted-foreground">
                <Bell className="w-5 h-5" />
                {pendingBookings.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-destructive" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          {activeTab === "dashboard" && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                <TherapistStatCard
                  icon={Clock}
                  label="Pending Bookings"
                  value={pendingBookings.length.toString()}
                  color="bg-warning/10 text-warning"
                />
                <TherapistStatCard
                  icon={Calendar}
                  label="Upcoming Sessions"
                  value={upcomingSessions.length.toString()}
                  color="bg-primary/10 text-primary"
                />
                <TherapistStatCard
                  icon={MessageCircle}
                  label="Total Bookings"
                  value={bookings.length.toString()}
                  color="bg-accent/10 text-accent"
                />
                <TherapistStatCard
                  icon={Star}
                  label="Rating"
                  value={
                    ratingData.averageRating > 0
                      ? ratingData.averageRating.toFixed(1)
                      : "N/A"
                  }
                  color="bg-success/10 text-success"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <TherapistBookingsCard
                  title="Pending Booking Requests"
                  bookings={pendingBookings}
                  type="pending"
                  onAccept={(id) => handleBookingAction(id, "accept")}
                  onReject={(id) => handleBookingAction(id, "reject")}
                />
                <TherapistBookingsCard
                  title="Upcoming Sessions"
                  bookings={upcomingSessions.slice(0, 5)}
                  type="upcoming"
                  onMessage={handleMessageUser}
                />
              </div>

              {therapistData && (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <TherapistAvailability
                      therapistId={therapistData._id}
                      initialAvailability={therapistData.isAvailable ?? true}
                    />
                    <TherapistReviews therapistId={therapistData._id} />
                  </div>
                </>
              )}
            </>
          )}

          {activeTab === "bookings" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TherapistBookingsCard
                title="Pending Booking Requests"
                bookings={pendingBookings}
                type="pending"
                onAccept={(id) => handleBookingAction(id, "accept")}
                onReject={(id) => handleBookingAction(id, "reject")}
              />
              <TherapistBookingsCard
                title="All Upcoming Sessions"
                bookings={upcomingSessions}
                type="upcoming"
                onMessage={handleMessageUser}
              />
            </div>
          )}

          {activeTab === "messages" && user && (
            <TherapistMessaging
              therapistUserId={user._id}
              selectedUserId={selectedMessageUser?.id}
              selectedUserName={selectedMessageUser?.name}
              onClose={() => setSelectedMessageUser(null)}
            />
          )}

          {activeTab === "communities" && user && (
            <TherapistCommunities therapistUserId={user._id} />
          )}

          {activeTab === "settings" && therapistData && (
            <>
              <TherapistAvailability
                therapistId={therapistData._id}
                initialAvailability={therapistData.isAvailable ?? true}
              />
            </>
          )}

          {activeTab === "profile" && <TherapistProfile />}

          {activeTab === "posts" && <TherapistContentTab />}
        </main>
      </div>
    </div>
  );
}
