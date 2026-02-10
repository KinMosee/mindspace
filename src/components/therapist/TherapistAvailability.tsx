import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";
import { toast } from "sonner";

interface TherapistAvailabilityProps {
  therapistId: string;
  initialAvailability: boolean;
}

export function TherapistAvailability({
  therapistId,
  initialAvailability,
}: TherapistAvailabilityProps) {
  const [isAvailable, setIsAvailable] = useState(initialAvailability);
  const [saving, setSaving] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setSaving(true);
    try {
      await api.updateTherapist(therapistId, { isAvailable: checked });
      setIsAvailable(checked);
      toast.success(
        checked
          ? "You are now available for bookings"
          : "You are now unavailable",
      );
    } catch (error) {
      console.error("Failed to update availability:", error);
      toast.error("Failed to update availability");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-border shadow-card p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">Availability</h2>
        <div
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            isAvailable
              ? "bg-success/10 text-success"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {isAvailable ? "Available" : "Unavailable"}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <Label className="text-foreground font-medium">
                Accept New Bookings
              </Label>
              <p className="text-xs text-muted-foreground">
                Toggle to allow or pause new booking requests
              </p>
            </div>
          </div>
          <Switch
            checked={isAvailable}
            onCheckedChange={handleToggle}
            disabled={saving}
          />
        </div>

        {isAvailable && (
          <div className="p-4 rounded-xl border border-success/20 bg-success/5">
            <div className="flex items-center gap-2 text-success">
              <Check className="w-4 h-4" />
              <span className="text-sm font-medium">
                You're visible to users seeking therapy sessions
              </span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
