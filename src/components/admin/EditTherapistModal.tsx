import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Mail,
  Lock,
  Clock,
  DollarSign,
  Phone,
  MapPin,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import api, { Therapist } from "@/lib/api";

const SPECIALIZATION_OPTIONS = [
  "Anxiety & Stress",
  "Depression",
  "Relationship Issues",
  "Trauma & PTSD",
  "Family Therapy",
  "Grief & Loss",
  "Addiction Recovery",
  "Eating Disorders",
  "Child & Adolescent",
  "Career Counseling",
  "LGBTQ+ Issues",
  "Anger Management",
];

interface EditTherapistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  therapist: Therapist | null;
}

export function EditTherapistModal({
  isOpen,
  onClose,
  onSuccess,
  therapist,
}: EditTherapistModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    bio: "",
    yearsExperience: "",
    hourlyRate: "",
    phone: "",
    location: "",
    specializations: [] as string[],
    isAvailable: true,
  });

  useEffect(() => {
    if (therapist) {
      const userInfo = therapist.userId as any;
      setFormData({
        fullName: userInfo?.fullName || "",
        email: userInfo?.email || "",
        password: "",
        bio: therapist.bio || "",
        yearsExperience: therapist.yearsExperience?.toString() || "",
        hourlyRate: therapist.hourlyRate?.toString() || "",
        phone: (therapist as any).phone || "",
        location: (therapist as any).location || "",
        specializations: therapist.specializations || [],
        isAvailable: therapist.isAvailable ?? true,
      });
    }
  }, [therapist]);

  const toggleSpecialization = (spec: string) => {
    setFormData((prev) => ({
      ...prev,
      specializations: prev.specializations.includes(spec)
        ? prev.specializations.filter((s) => s !== spec)
        : [...prev.specializations, spec],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!therapist) return;

    setLoading(true);

    try {
      // Get user ID from therapist
      const userId =
        typeof therapist.userId === "object"
          ? therapist.userId._id
          : therapist.userId;

      // Update therapist profile
      await api.updateTherapist(therapist._id, {
        bio: formData.bio,
        yearsExperience: parseInt(formData.yearsExperience) || 0,
        hourlyRate: parseFloat(formData.hourlyRate) || 0,
        specializations: formData.specializations,
        isAvailable: formData.isAvailable,
        phone: formData.phone,
        location: formData.location,
      });

      // Update password if provided
      if (formData.password) {
        await api.updateUser(userId, { password: formData.password });
      }

      toast.success("Therapist updated successfully");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error updating therapist:", error);
      toast.error(error.message || "Failed to update therapist");
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async () => {
    if (!therapist) return;

    try {
      await api.updateTherapist(therapist._id, { isAvailable: false });
      toast.success("Therapist account deactivated");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error deactivating therapist:", error);
      toast.error(error.message || "Failed to deactivate therapist");
    }
  };

  const handleActivate = async () => {
    if (!therapist) return;

    try {
      await api.updateTherapist(therapist._id, { isAvailable: true });
      toast.success("Therapist account activated");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error activating therapist:", error);
      toast.error(error.message || "Failed to activate therapist");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-card rounded-2xl border border-border shadow-elevated w-full max-w-2xl max-h-[90vh] overflow-auto m-4"
          >
            <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">
                Edit Therapist Account
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-muted"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Read-only User Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      className="pl-10 bg-muted"
                      disabled
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      className="pl-10 bg-muted"
                      disabled
                    />
                  </div>
                </div>
              </div>

              {/* Password Reset */}
              <div className="space-y-2">
                <Label htmlFor="password">
                  New Password (leave blank to keep current)
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter new password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    className="pl-10"
                    minLength={6}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Leave blank to keep the current password unchanged.
                </p>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      placeholder="+1 (555) 000-0000"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="location"
                      placeholder="New York, NY"
                      value={formData.location}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          location: e.target.value,
                        }))
                      }
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              {/* Specializations */}
              <div className="space-y-3">
                <Label>Specializations</Label>
                <div className="flex flex-wrap gap-2">
                  {SPECIALIZATION_OPTIONS.map((spec) => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => toggleSpecialization(spec)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        formData.specializations.includes(spec)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
                {formData.specializations.length > 0 && (
                  <p className="text-sm text-primary">
                    Selected: {formData.specializations.join(", ")}
                  </p>
                )}
              </div>

              {/* Experience & Rate */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="yearsExperience">Years of Experience</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="yearsExperience"
                      type="number"
                      placeholder="5"
                      value={formData.yearsExperience}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          yearsExperience: e.target.value,
                        }))
                      }
                      className="pl-10"
                      min="0"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="hourlyRate"
                      type="number"
                      placeholder="150"
                      value={formData.hourlyRate}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hourlyRate: e.target.value,
                        }))
                      }
                      className="pl-10"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Brief description of the therapist's background, approach, and expertise..."
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  rows={4}
                />
              </div>

              {/* Status Toggle */}
              <div className="flex items-center gap-4">
                <Label>Account Status:</Label>
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    formData.isAvailable
                      ? "bg-success/10 text-success"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {formData.isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
                <div className="flex gap-2">
                  {formData.isAvailable ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleDeactivate}
                      className="text-destructive border-destructive hover:bg-destructive/10"
                    >
                      Deactivate Account
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleActivate}
                      className="text-success border-success hover:bg-success/10"
                    >
                      Activate Account
                    </Button>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="hero" disabled={loading}>
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
