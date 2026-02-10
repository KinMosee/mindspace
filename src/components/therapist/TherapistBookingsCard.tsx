import { motion } from "framer-motion";
import { Check, XCircle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Booking } from "@/lib/api";

interface TherapistBookingsCardProps {
  title: string;
  bookings: Booking[];
  type: "pending" | "upcoming";
  onAccept?: (bookingId: string) => void;
  onReject?: (bookingId: string) => void;
  onMessage?: (userId: string, userName: string) => void;
}

export function TherapistBookingsCard({
  title,
  bookings,
  type,
  onAccept,
  onReject,
  onMessage,
}: TherapistBookingsCardProps) {
  const getUserName = (booking: Booking) => {
    if (typeof booking.userId === "object" && booking.userId?.fullName) {
      return booking.userId.fullName;
    }
    return "User";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-border shadow-card p-6"
    >
      <h2 className="text-lg font-semibold text-foreground mb-6">{title}</h2>
      {bookings.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          {type === "pending" ? "No pending bookings" : "No upcoming sessions"}
        </p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-muted/30"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-medium">
                  {getUserName(booking)[0] || "U"}
                </div>
                <div>
                  <div className="font-medium text-foreground">
                    {getUserName(booking)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(booking.scheduledAt).toLocaleDateString()} at{" "}
                    {new Date(booking.scheduledAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  {booking.notes && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                      {booking.notes}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {type === "pending" ? (
                  <>
                    <Button
                      size="sm"
                      className="bg-success text-success-foreground hover:bg-success/90"
                      onClick={() => onAccept?.(booking._id)}
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onMessage?.(
                          typeof booking.userId === "object"
                            ? booking.userId._id
                            : booking.userId,
                          getUserName(booking),
                        )
                      }
                    >
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => onReject?.(booking._id)}
                    >
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onMessage?.(
                          typeof booking.userId === "object"
                            ? booking.userId._id
                            : booking.userId,
                          getUserName(booking),
                        )
                      }
                    >
                      <MessageCircle className="w-4 h-4 mr-1" />
                      Message
                    </Button>
                    <Button variant="soft" size="sm">
                      Join Session
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
