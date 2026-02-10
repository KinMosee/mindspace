import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  User,
  Phone,
  MapPin,
  Clock,
  Save,
  Check,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import api, { Therapist } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const SPECIALIZATION_OPTIONS = [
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

const PROFILE_PICTURE_KEY = "mindspace_profile_picture";

export default function TherapistProfile() {
  const navigate = useNavigate();
  const { user, role, loading: authLoading } = useAuth();
  const [therapistData, setTherapistData] = useState<Therapist | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedSpecializations, setSelectedSpecializations] = useState<
    string[]
  >([]);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [profilePicture, setProfilePicture] = useState<string>("");
  const [formData, setFormData] = useState({
    bio: "",
    yearsExperience: "",
    phone: "",
    location: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!authLoading && (!user || role !== "therapist")) {
      toast.error("Therapist access required");
      navigate("/auth");
    }
  }, [user, role, authLoading, navigate]);

  useEffect(() => {
    if (user && role === "therapist") {
      fetchTherapistData();
    }
  }, [user, role]);

  // Load profile picture from local storage
  useEffect(() => {
    const savedPicture = localStorage.getItem(PROFILE_PICTURE_KEY);
    if (savedPicture) {
      setProfilePicture(savedPicture);
    } else if (user?.avatarUrl) {
      setProfilePicture(user.avatarUrl);
    }
  }, [user]);

  const fetchTherapistData = async () => {
    if (!user) return;

    try {
      const therapist = await api.getTherapistByUserId(user._id);
      setTherapistData(therapist);
      setFormData({
        bio: therapist.bio || "",
        yearsExperience: therapist.yearsExperience?.toString() || "",
        phone: therapist.phone || "",
        location: therapist.location || "",
      });
      setSelectedSpecializations(therapist.specializations || []);
    } catch (error) {
      console.error("Error fetching therapist:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSpecialization = (spec: string) => {
    setSelectedSpecializations((prev) =>
      prev.includes(spec)
        ? prev.filter((s) => s !== spec)
        : prev.length < 4
          ? [...prev, spec]
          : prev,
    );
  };

  const handleProfilePictureSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File size must be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setProfilePicture(base64);
        localStorage.setItem(PROFILE_PICTURE_KEY, base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeProfilePicture = () => {
    setProfilePicture("");
    localStorage.removeItem(PROFILE_PICTURE_KEY);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!therapistData) return;

    setSaving(true);
    try {
      const updateData = {
        bio: formData.bio,
        yearsExperience: formData.yearsExperience
          ? parseInt(formData.yearsExperience)
          : null,
        specializations: selectedSpecializations,
        phone: formData.phone,
        location: formData.location,
      };

      await api.updateTherapist(therapistData._id, updateData);
      toast.success("Profile updated successfully");
      fetchTherapistData();
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Therapist Profile
            </CardTitle>
            <CardDescription>
              Manage your profile information and availability
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-6">
              {profilePicture ? (
                <div className="relative">
                  <img
                    src={profilePicture}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-full gradient-hero flex items-center justify-center text-primary-foreground text-2xl font-medium">
                  {user?.fullName?.[0]?.toUpperCase() || "T"}
                </div>
              )}
              <div>
                <h2 className="text-xl font-semibold">{user?.fullName}</h2>
                <p className="text-muted-foreground">{user?.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      therapistData?.isAvailable
                        ? "bg-success/10 text-success"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {therapistData?.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Profile Form */}
        <Card>
          <CardHeader>
            <CardTitle>Edit Profile</CardTitle>
            <CardDescription>
              Update your professional information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Profile Picture */}
              <div className="flex items-center gap-4 mb-6">
                {profilePicture ? (
                  <div className="relative">
                    <img
                      src={profilePicture}
                      alt="Profile"
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full"
                      onClick={removeProfilePicture}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full gradient-hero flex items-center justify-center text-primary-foreground text-2xl font-medium">
                    {user?.fullName?.[0]?.toUpperCase() || "T"}
                  </div>
                )}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePictureSelect}
                    className="hidden"
                    id="profile-picture"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Change Photo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    JPG, GIF or PNG. Max size 2MB
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Tell clients about yourself and your approach..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Specializations (max 4)</Label>
                  <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between h-auto min-h-[100px] flex-wrap gap-2"
                      >
                        {selectedSpecializations.length === 0 ? (
                          <span className="text-muted-foreground">
                            Select specializations
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {selectedSpecializations.map((spec) => (
                              <span
                                key={spec}
                                className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs flex items-center gap-1"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Search specializations..." />
                        <CommandList>
                          <CommandEmpty>No specialization found.</CommandEmpty>
                          <CommandGroup>
                            {SPECIALIZATION_OPTIONS.map((spec) => {
                              const isSelected =
                                selectedSpecializations.includes(spec);
                              const isDisabled =
                                !isSelected &&
                                selectedSpecializations.length >= 4;
                              return (
                                <CommandItem
                                  key={spec}
                                  value={spec}
                                  onSelect={() => toggleSpecialization(spec)}
                                  disabled={isDisabled}
                                  className={`cursor-pointer ${
                                    isDisabled
                                      ? "opacity-50 cursor-not-allowed"
                                      : ""
                                  }`}
                                >
                                  <div className="flex items-center gap-2 w-full">
                                    <div
                                      className={`w-4 h-4 rounded border flex items-center justify-center ${
                                        isSelected
                                          ? "bg-primary border-primary"
                                          : "border-muted-foreground"
                                      }`}
                                    >
                                      {isSelected && (
                                        <Check className="w-3 h-3 text-primary-foreground" />
                                      )}
                                    </div>
                                    <span className="flex-1">{spec}</span>
                                    {isDisabled && (
                                      <span className="text-xs text-muted-foreground">
                                        Max 4
                                      </span>
                                    )}
                                  </div>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <p className="text-xs text-muted-foreground">
                    {selectedSpecializations.length}/4 selected
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="yearsExperience">Years of Experience</Label>
                  <div className="relative">
                    <Clock className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input
                      id="yearsExperience"
                      name="yearsExperience"
                      type="number"
                      value={formData.yearsExperience}
                      onChange={handleChange}
                      placeholder="5"
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="New York, NY"
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="submit" disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
