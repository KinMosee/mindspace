import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Calendar,
  Clock,
  Star,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
  Video,
  Mic,
  MessageSquare,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api, { Therapist } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const TIME_SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

const DURATIONS = [
  { value: 30, label: "30 minutes" },
  { value: 60, label: "1 hour" },
  { value: 90, label: "1.5 hours" },
  { value: 120, label: "2 hours" },
];

const SESSION_MODES = [
  { value: "video", label: "Video Call", icon: Video },
  { value: "audio", label: "Audio Call", icon: Mic },
  { value: "chat", label: "Chat", icon: MessageSquare },
];

const SPECIALIZATION_CATEGORIES = [
  "Anxiety",
  "Depression",
  "Trauma",
  "PTSD",
  "Relationship Issues",
  "Family Conflict",
  "Grief and Loss",
  "Stress Management",
  "Self-Esteem",
  "Addiction",
  "Eating Disorders",
  "Sleep Issues",
  "ADHD",
  "Bipolar Disorder",
  "OCD",
  "Phobias",
];

export default function BookSession() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [filteredTherapists, setFilteredTherapists] = useState<Therapist[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [selectedTherapist, setSelectedTherapist] = useState<Therapist | null>(
    null,
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(60);
  const [selectedMode, setSelectedMode] = useState<string>("video");
  const [notes, setNotes] = useState("");
  const [booking, setBooking] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [sortBy, setSortBy] = useState<string>("name");
  const [filterSpecialization, setFilterSpecialization] =
    useState<string>("all");

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchTherapists();
  }, [user, navigate]);

  useEffect(() => {
    filterAndSortTherapists();
  }, [therapists, sortBy, filterSpecialization]);

  const fetchTherapists = async () => {
    try {
      const therapistsData = await api.getTherapists();
      setTherapists(therapistsData);
    } catch (error) {
      console.error("Error fetching therapists:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortTherapists = () => {
    let filtered = [...therapists];

    // Filter by specialization
    if (filterSpecialization !== "all") {
      filtered = filtered.filter((t) =>
        t.specializations.includes(filterSpecialization),
      );
    }

    // Sort
    switch (sortBy) {
      case "name":
        filtered.sort((a, b) => {
          const nameA =
            typeof a.userId === "object" ? a.userId.fullName : "Therapist";
          const nameB =
            typeof b.userId === "object" ? b.userId.fullName : "Therapist";
          return nameA.localeCompare(nameB);
        });
        break;
      case "experience":
        filtered.sort(
          (a, b) => (b.yearsExperience || 0) - (a.yearsExperience || 0),
        );
        break;
    }

    setFilteredTherapists(filtered);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today || date.getDay() === 0 || date.getDay() === 6;
  };

  const handleBooking = async () => {
    if (!selectedTherapist || !selectedDate || !selectedTime || !user) return;

    setBooking(true);

    // Parse time
    const [time, period] = selectedTime.split(" ");
    const [hours, minutes] = time.split(":").map(Number);
    let hour24 = hours;
    if (period === "PM" && hours !== 12) hour24 += 12;
    if (period === "AM" && hours === 12) hour24 = 0;

    const scheduledAt = new Date(selectedDate);
    scheduledAt.setHours(hour24, minutes || 0, 0, 0);

    try {
      await api.createBooking({
        therapistId: selectedTherapist._id,
        scheduledAt: scheduledAt.toISOString(),
        durationMinutes: selectedDuration,
        sessionMode: selectedMode,
        notes: notes || undefined,
      });
      toast.success(
        "Booking request sent! The therapist will confirm shortly.",
      );
      navigate("/dashboard");
    } catch (error) {
      console.error("Error creating booking:", error);
      toast.error("Failed to create booking. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  const getTherapistName = (therapist: Therapist) => {
    if (typeof therapist.userId === "object" && therapist.userId?.fullName) {
      return therapist.userId.fullName;
    }
    return "Therapist";
  };

  const getTherapistInitial = (therapist: Therapist) => {
    if (typeof therapist.userId === "object" && therapist.userId?.fullName) {
      return therapist.userId.fullName[0];
    }
    return "T";
  };

  const getModeIcon = (mode: string) => {
    const modeOption = SESSION_MODES.find((m) => m.value === mode);
    const Icon = modeOption?.icon || Video;
    return <Icon className="w-4 h-4" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">
            Loading available therapists...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() =>
                  step > 1 ? setStep(step - 1) : navigate("/dashboard")
                }
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <div className="text-sm text-muted-foreground">
                Step {step} of 3
              </div>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 flex-1 rounded-full ${s <= step ? "bg-primary" : "bg-muted"}`}
                />
              ))}
            </div>
          </div>

          {/* Step 1: Select Therapist */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Choose Your Therapist
              </h1>
              <p className="text-muted-foreground mb-8">
                Select a therapist that matches your needs
              </p>

              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-muted-foreground" />
                  <Select
                    value={filterSpecialization}
                    onValueChange={setFilterSpecialization}
                  >
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Filter by expertise" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Specializations</SelectItem>
                      {SPECIALIZATION_CATEGORIES.map((spec) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name (A-Z)</SelectItem>
                    <SelectItem value="experience">Most Experience</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {filteredTherapists.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-2xl border border-border">
                  <p className="text-muted-foreground">
                    No therapists match your selected criteria.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTherapists.map((therapist) => (
                    <div
                      key={therapist._id}
                      onClick={() => {
                        setSelectedTherapist(therapist);
                        setStep(2);
                      }}
                      className={`p-6 rounded-2xl border cursor-pointer transition-all ${
                        selectedTherapist?._id === therapist._id
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center text-primary-foreground font-bold text-xl">
                          {getTherapistInitial(therapist)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-semibold text-foreground">
                              {getTherapistName(therapist)}
                            </h3>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {therapist.bio?.slice(0, 100)}...
                          </p>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {therapist.specializations.map((spec) => (
                              <span
                                key={spec}
                                className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {therapist.yearsExperience} years exp
                            </span>
                            <span className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-warning" />
                              4.9 (50+ reviews)
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Step 2: Select Date & Time */}
          {step === 2 && selectedTherapist && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Select Date & Time
              </h1>
              <p className="text-muted-foreground mb-8">
                Choose a convenient time for your session
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Calendar */}
                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-foreground">
                      {currentMonth.toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })}
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setCurrentMonth(
                            new Date(
                              currentMonth.getFullYear(),
                              currentMonth.getMonth() - 1,
                            ),
                          )
                        }
                        className="p-2 rounded-lg hover:bg-muted"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setCurrentMonth(
                            new Date(
                              currentMonth.getFullYear(),
                              currentMonth.getMonth() + 1,
                            ),
                          )
                        }
                        className="p-2 rounded-lg hover:bg-muted"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 mb-2">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (day) => (
                        <div
                          key={day}
                          className="text-center text-xs text-muted-foreground py-2"
                        >
                          {day}
                        </div>
                      ),
                    )}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {getDaysInMonth(currentMonth).map((date, i) => (
                      <div key={i} className="aspect-square">
                        {date && (
                          <button
                            onClick={() =>
                              !isDateDisabled(date) && setSelectedDate(date)
                            }
                            disabled={isDateDisabled(date)}
                            className={`w-full h-full rounded-lg text-sm font-medium transition-colors ${
                              selectedDate?.toDateString() ===
                              date.toDateString()
                                ? "bg-primary text-primary-foreground"
                                : isDateDisabled(date)
                                  ? "text-muted-foreground/50 cursor-not-allowed"
                                  : "hover:bg-muted text-foreground"
                            }`}
                          >
                            {date.getDate()}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Time Slots & Options */}
                <div className="space-y-6">
                  {/* Duration */}
                  <div className="bg-card rounded-2xl border border-border p-6">
                    <h3 className="font-semibold text-foreground mb-4">
                      Session Duration
                    </h3>
                    <Select
                      value={selectedDuration.toString()}
                      onValueChange={(v) => setSelectedDuration(parseInt(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DURATIONS.map((d) => (
                          <SelectItem key={d.value} value={d.value.toString()}>
                            {d.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Session Mode */}
                  <div className="bg-card rounded-2xl border border-border p-6">
                    <h3 className="font-semibold text-foreground mb-4">
                      Session Mode
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                      {SESSION_MODES.map((mode) => {
                        const Icon = mode.icon;
                        return (
                          <button
                            key={mode.value}
                            onClick={() => setSelectedMode(mode.value)}
                            className={`p-4 rounded-xl text-center transition-all ${
                              selectedMode === mode.value
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted hover:bg-muted/80 text-foreground"
                            }`}
                          >
                            <Icon className="w-6 h-6 mx-auto mb-2" />
                            <span className="text-sm font-medium">
                              {mode.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div className="bg-card rounded-2xl border border-border p-6">
                    <h3 className="font-semibold text-foreground mb-4">
                      {selectedDate
                        ? `Available times for ${selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}`
                        : "Select a date first"}
                    </h3>

                    {selectedDate ? (
                      <Select
                        value={selectedTime || ""}
                        onValueChange={setSelectedTime}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a time slot" />
                        </SelectTrigger>
                        <SelectContent>
                          {TIME_SLOTS.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        Please select a date to see available times.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <Button
                  onClick={() => setStep(3)}
                  disabled={!selectedDate || !selectedTime}
                  variant="hero"
                  size="lg"
                >
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && selectedTherapist && selectedDate && selectedTime && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Confirm Your Booking
              </h1>
              <p className="text-muted-foreground mb-8">
                Review your session details before confirming
              </p>

              <div className="bg-card rounded-2xl border border-border p-6 mb-6">
                <div className="flex items-start gap-4 mb-6 pb-6 border-b border-border">
                  <div className="w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center text-primary-foreground font-bold text-xl">
                    {getTherapistInitial(selectedTherapist)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {getTherapistName(selectedTherapist)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedTherapist.specializations.join(", ")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <div className="text-sm text-muted-foreground">Date</div>
                      <div className="font-medium text-foreground">
                        {selectedDate.toLocaleDateString("en-US", {
                          weekday: "long",
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <div className="text-sm text-muted-foreground">Time</div>
                      <div className="font-medium text-foreground">
                        {selectedTime} ({selectedDuration} minutes)
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getModeIcon(selectedMode)}
                    <div>
                      <div className="text-sm text-muted-foreground">Mode</div>
                      <div className="font-medium text-foreground">
                        {SESSION_MODES.find((m) => m.value === selectedMode)
                          ?.label || "Video Call"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-border">
                  <label
                    className="text-sm font-medium text-foreground mb-2 block"
                    htmlFor="notes"
                  >
                    Notes for your therapist (optional)
                  </label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share anything you'd like your therapist to know before the session..."
                    rows={3}
                  />
                </div>

                <div className="mt-6 pt-6 border-t border-border flex justify-end">
                  <Button
                    onClick={handleBooking}
                    disabled={booking}
                    variant="hero"
                    size="lg"
                  >
                    {booking ? (
                      <span className="animate-pulse-soft">Booking...</span>
                    ) : (
                      <>
                        <Check className="w-5 h-5 mr-2" />
                        Confirm Booking
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <p className="text-sm text-muted-foreground text-center">
                By confirming, you agree to our booking terms. The therapist
                will confirm your appointment shortly.
              </p>
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
