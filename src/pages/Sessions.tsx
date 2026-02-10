import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Calendar,
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Video,
  Mic,
  MessageSquare,
  Timer,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import api, { Booking, Therapist } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const SESSION_MODES = [
  { value: "video", label: "Video Call", icon: Video },
  { value: "audio", label: "Audio Call", icon: Mic },
  { value: "chat", label: "Chat", icon: MessageSquare },
];

export default function Sessions() {
  const navigate = useNavigate();
  const { user, token, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewedBookings, setReviewedBookings] = useState<Set<string>>(
    new Set(),
  );

  useEffect(() => {
    if (!authLoading && !token) {
      navigate("/auth");
    } else if (token) {
      fetchBookings();
    }
  }, [token, authLoading, navigate]);

  const fetchBookings = async () => {
    try {
      const bookingsRes = await api.getBookings();
      setBookings(bookingsRes);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await api.cancelBooking(bookingId);
      toast.success("Session cancelled");
      fetchBookings();
    } catch (error) {
      toast.error("Failed to cancel session");
    }
  };

  const openReviewDialog = (booking: Booking) => {
    setSelectedBooking(booking);
    setReviewRating(5);
    setReviewComment("");
    setReviewDialogOpen(true);
  };

  const submitReview = async () => {
    if (!selectedBooking || !user) return;

    const therapistId =
      typeof selectedBooking.therapistId === "object"
        ? selectedBooking.therapistId._id
        : selectedBooking.therapistId;

    setSubmittingReview(true);
    try {
      await api.createReview({
        therapistId,
        userId: user._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success("Review submitted successfully!");
      setReviewedBookings((prev) => new Set([...prev, selectedBooking._id]));
      setReviewDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading your sessions...</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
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

  const getTherapistName = (therapist: Therapist | string) => {
    if (
      typeof therapist === "object" &&
      therapist !== null &&
      "fullName" in therapist
    ) {
      return therapist.fullName;
    }
    return "Therapist";
  };

  const getTherapistInitial = (therapist: Therapist | string) => {
    const name = getTherapistName(therapist);
    return (
      name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("") || "T"
    );
  };

  const getModeIcon = (mode: string) => {
    const modeOption = SESSION_MODES.find((m) => m.value === mode);
    const Icon = modeOption?.icon || Video;
    return <Icon className="w-4 h-4" />;
  };

  const getModeLabel = (mode: string) => {
    return SESSION_MODES.find((m) => m.value === mode)?.label || "Video Call";
  };

  const canCancel = (booking: Booking) => {
    // Can only cancel within 1 minute of booking
    const bookingTime = new Date(booking.createdAt).getTime();
    const now = new Date().getTime();
    const oneMinute = 60 * 1000;
    return booking.status === "pending" && now - bookingTime < oneMinute;
  };

  const getTimeRemaining = (booking: Booking) => {
    const bookingTime = new Date(booking.createdAt).getTime();
    const now = new Date().getTime();
    const oneMinute = 60 * 1000;
    const remaining = oneMinute - (now - bookingTime);

    if (remaining <= 0) return null;

    const seconds = Math.floor((remaining / 1000) % 60);
    return `${seconds}s`;
  };

  const upcomingSessions = bookings.filter(
    (b) => b.status !== "cancelled" && new Date(b.scheduledAt) >= new Date(),
  );
  const pastSessions = bookings.filter(
    (b) => b.status === "completed" || new Date(b.scheduledAt) < new Date(),
  );
  const cancelledSessions = bookings.filter((b) => b.status === "cancelled");

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center gap-4 px-4 lg:px-8 py-4">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
        </div>
      </header>

      <main className="p-4 lg:p-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-xl border border-border shadow-card p-3 text-center"
          >
            <div className="flex justify-center mb-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-primary" />
              </div>
            </div>
            <div className="text-xl font-bold">{upcomingSessions.length}</div>
            <div className="text-xs text-muted-foreground">Upcoming</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl border border-border shadow-card p-3 text-center"
          >
            <div className="flex justify-center mb-2">
              <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-success" />
              </div>
            </div>
            <div className="text-xl font-bold">
              {pastSessions.filter((b) => b.status === "completed").length}
            </div>
            <div className="text-xs text-muted-foreground">Completed</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl border border-border shadow-card p-3 text-center"
          >
            <div className="flex justify-center mb-2">
              <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-4 h-4 text-destructive" />
              </div>
            </div>
            <div className="text-xl font-bold">{cancelledSessions.length}</div>
            <div className="text-xs text-muted-foreground">Cancelled</div>
          </motion.div>
        </div>

        {/* Upcoming Sessions */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Upcoming Sessions
          </h2>
          {upcomingSessions.length > 0 ? (
            <div className="space-y-4">
              {upcomingSessions.map((session) => (
                <div
                  key={session._id}
                  className="bg-card rounded-2xl border border-border shadow-card p-6"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-medium text-lg">
                        {getTherapistInitial(session.therapistId)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {getTherapistName(session.therapistId)}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(session.scheduledAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatTime(session.scheduledAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Timer className="w-4 h-4" />
                            {session.durationMinutes || 60} min
                          </span>
                          <span className="flex items-center gap-1">
                            {getModeIcon(session.sessionMode || "video")}
                            {getModeLabel(session.sessionMode || "video")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              session.status === "confirmed"
                                ? "bg-success/10 text-success"
                                : "bg-warning/10 text-warning"
                            }`}
                          >
                            {session.status === "confirmed" ? (
                              <span className="flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Confirmed
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Pending
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    {canCancel(session) ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          Cancel in {getTimeRemaining(session)}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleCancelBooking(session._id)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : session.status === "pending" ? (
                      <span className="text-xs text-muted-foreground">
                        Cancellation window closed
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-border p-8 text-center">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">No upcoming sessions</p>
              <Link to="/book">
                <Button variant="default">
                  <Video className="w-4 h-4 mr-2" />
                  Book a Session
                </Button>
              </Link>
            </div>
          )}
        </motion.section>

        {/* Past Sessions */}
        {pastSessions.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Past Sessions
            </h2>
            <div className="space-y-3">
              {pastSessions.map((session) => {
                const therapistId =
                  typeof session.therapistId === "object"
                    ? session.therapistId._id
                    : session.therapistId;
                const hasReviewed = reviewedBookings.has(session._id);
                const canReview =
                  session.status === "completed" && !hasReviewed;

                return (
                  <div
                    key={session._id}
                    className="bg-card rounded-xl border border-border p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium">
                          {getTherapistInitial(session.therapistId)}
                        </div>
                        <div>
                          <div className="font-medium text-foreground">
                            {getTherapistName(session.therapistId)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {formatDate(session.scheduledAt)} at{" "}
                            {formatTime(session.scheduledAt)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-success/10 text-success">
                          Completed
                        </span>
                        <span className="px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground">
                          {session.durationMinutes || 60} min
                        </span>
                        {canReview && (
                          <Button
                            size="sm"
                            onClick={() => openReviewDialog(session)}
                          >
                            <Star className="w-4 h-4 mr-1" />
                            Leave Review
                          </Button>
                        )}
                        {hasReviewed && (
                          <span className="px-2 py-1 rounded-full text-xs bg-primary/10 text-primary flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Reviewed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* Cancelled Sessions */}
        {cancelledSessions.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8"
          >
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Cancelled Sessions
            </h2>
            <div className="space-y-3">
              {cancelledSessions.map((session) => (
                <div
                  key={session._id}
                  className="bg-card rounded-xl border border-border p-4 opacity-60"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive font-medium">
                        {getTherapistInitial(session.therapistId)}
                      </div>
                      <div>
                        <div className="font-medium text-foreground line-through">
                          {getTherapistName(session.therapistId)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(session.scheduledAt)} at{" "}
                          {formatTime(session.scheduledAt)}
                        </div>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive">
                      Cancelled
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </main>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="w-[95%] max-w-md">
          <DialogHeader>
            <DialogTitle>Leave a Review</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">
                  Session with
                </p>
                <p className="font-semibold text-lg">
                  {getTherapistName(selectedBooking.therapistId)}
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Your Rating</label>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= reviewRating
                            ? "fill-warning text-warning"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-center text-sm text-muted-foreground">
                  {reviewRating === 5
                    ? "Excellent!"
                    : reviewRating === 4
                      ? "Very Good"
                      : reviewRating === 3
                        ? "Good"
                        : reviewRating === 2
                          ? "Fair"
                          : "Poor"}
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">
                  Your Comment (optional)
                </label>
                <Textarea
                  placeholder="Share your experience with this session..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setReviewDialogOpen(false)}
                  disabled={submittingReview}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={submitReview}
                  disabled={submittingReview}
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
