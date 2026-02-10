import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Globe,
  Lock,
  Plus,
  MessageCircle,
  Check,
  Eye,
  Settings,
  X,
  UserX,
  Trash2,
  Image,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import api, { Community, CommunityMember, CommunityMessage } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

interface CommunityWithMeta extends Community {
  memberCount?: number;
  isMember?: boolean;
}

interface TherapistCommunitiesProps {
  therapistUserId: string;
}

export function TherapistCommunities({
  therapistUserId,
}: TherapistCommunitiesProps) {
  const { user } = useAuth();
  const [communities, setCommunities] = useState<CommunityWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCommunity, setSelectedCommunity] =
    useState<CommunityWithMeta | null>(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [communityMembers, setCommunityMembers] = useState<CommunityMember[]>(
    [],
  );
  const [communityMessages, setCommunityMessages] = useState<
    CommunityMessage[]
  >([]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetchCommunities();
  }, []);

  const fetchCommunities = async () => {
    setLoading(true);
    try {
      const data = await api.getCommunities();

      // Get member counts and membership status for each community
      const communitiesWithData = await Promise.all(
        data.map(async (community) => {
          try {
            const [countData, membershipData] = await Promise.all([
              api.getMemberCount(community._id),
              api.checkMembership(community._id),
            ]);
            return {
              ...community,
              memberCount: countData.count,
              isMember: membershipData.isMember,
            };
          } catch {
            return { ...community, memberCount: 0, isMember: false };
          }
        }),
      );

      setCommunities(communitiesWithData);
    } catch (error) {
      console.error("Error fetching communities:", error);
      toast.error("Failed to load communities");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCommunity = async (communityId: string, name: string) => {
    try {
      await api.joinCommunity(communityId);
      toast.success(`Joined "${name}"`);
      fetchCommunities();
    } catch (error) {
      console.error("Error joining community:", error);
      toast.error("Failed to join community");
    }
  };

  const handleLeaveCommunity = async (communityId: string, name: string) => {
    try {
      await api.leaveCommunity(communityId);
      toast.success(`Left "${name}"`);
      fetchCommunities();
    } catch (error) {
      console.error("Error leaving community:", error);
      toast.error("Failed to leave community");
    }
  };

  const openManageModal = async (community: CommunityWithMeta) => {
    setSelectedCommunity(community);
    setShowManageModal(true);

    try {
      // Check if user is admin
      const membershipData = await api.checkMembership(community._id);
      setIsAdmin(membershipData.role === "admin");

      // Fetch members
      const members = await api.getCommunityMembers(community._id);
      setCommunityMembers(members);

      // Fetch messages
      const messages = await api.getCommunityMessages(community._id);
      setCommunityMessages(messages);
    } catch (error) {
      console.error("Error fetching community data:", error);
      toast.error("Failed to load community data");
    }
  };

  const handleRemoveMember = async (userId: string, userName: string) => {
    if (!selectedCommunity) return;

    try {
      await api.removeCommunityMember(
        selectedCommunity._id,
        userId,
        "Removed by admin",
      );
      toast.success(`Removed ${userName} from community`);

      // Refresh members
      const members = await api.getCommunityMembers(selectedCommunity._id);
      setCommunityMembers(members);
      fetchCommunities();
    } catch (error: any) {
      console.error("Error removing member:", error);
      toast.error(error.message || "Failed to remove member");
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!selectedCommunity) return;

    try {
      await api.deleteCommunityMessage(messageId);
      toast.success("Message deleted");

      // Refresh messages
      const messages = await api.getCommunityMessages(selectedCommunity._id);
      setCommunityMessages(messages);
    } catch (error: any) {
      console.error("Error deleting message:", error);
      toast.error(error.message || "Failed to delete message");
    }
  };

  // Check if therapist is the creator of a community
  const isCommunityCreator = (community: Community) => {
    return community.createdBy === therapistUserId;
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
        <p className="text-muted-foreground mt-4">Loading communities...</p>
      </div>
    );
  }

  return (
    <>
      {/* Header Actions */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-muted-foreground hidden sm:block">
          Browse and join support groups and community spaces
        </p>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Community
        </Button>
      </div>

      {/* Communities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {communities.length === 0 ? (
          <div className="col-span-full bg-card rounded-2xl border border-border p-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No Communities Yet
            </h3>
            <p className="text-muted-foreground mb-4">
              Create your first community to get started.
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Community
            </Button>
          </div>
        ) : (
          communities.map((community, index) => (
            <motion.div
              key={community._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card rounded-2xl border border-border shadow-card p-5 hover:shadow-elevated transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {community.profilePicture ? (
                    <img
                      src={community.profilePicture}
                      alt={community.name}
                      className="w-10 h-10 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary-foreground" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {community.name}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {community.category}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {community.isPublic ? (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      <Globe className="w-3 h-3" />
                      Public
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      <Lock className="w-3 h-3" />
                      Private
                    </div>
                  )}
                  {isCommunityCreator(community) && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openManageModal(community)}
                      title="Manage Community"
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {community.description || "No description provided."}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {community.memberCount || 0}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`/community/${community._id}`}
                    className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="View Community"
                  >
                    <Eye className="w-4 h-4" />
                  </a>
                  {isCommunityCreator(community) || community.isMember ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleLeaveCommunity(community._id, community.name)
                      }
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Joined
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() =>
                        handleJoinCommunity(community._id, community.name)
                      }
                    >
                      Join
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <CreateCommunityModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={fetchCommunities}
      />

      {/* Manage Community Modal */}
      <ManageCommunityModal
        isOpen={showManageModal}
        onClose={() => {
          setShowManageModal(false);
          setSelectedCommunity(null);
          setCommunityMembers([]);
          setCommunityMessages([]);
        }}
        community={selectedCommunity}
        members={communityMembers}
        messages={communityMessages}
        isAdmin={isAdmin}
        currentUserId={therapistUserId}
        onRemoveMember={handleRemoveMember}
        onDeleteMessage={handleDeleteMessage}
      />
    </>
  );
}

interface CreateCommunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function CreateCommunityModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateCommunityModalProps) {
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "General",
    isPublic: true,
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.createCommunity({
        name: formData.name,
        description: formData.description,
        category: formData.category,
        isPublic: formData.isPublic,
        profilePicture: selectedImage || "",
      });
      toast.success("Community created successfully");
      onSuccess();
      onClose();
      setFormData({
        name: "",
        description: "",
        category: "General",
        isPublic: true,
      });
      setSelectedImage(null);
    } catch (error: any) {
      console.error("Error creating community:", error);
      toast.error(error.message || "Failed to create community");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-card rounded-2xl border border-border shadow-elevated w-full max-w-lg max-h-[90vh] overflow-auto m-4 p-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-muted transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        <h2 className="text-xl font-semibold text-foreground mb-6">
          Create Community
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Profile Picture */}
          <div className="space-y-2">
            <Label>Community Picture</Label>
            <div className="flex items-center gap-4">
              {selectedImage ? (
                <div className="relative">
                  <img
                    src={selectedImage}
                    alt="Community preview"
                    className="w-20 h-20 rounded-xl object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 w-6 h-6"
                    onClick={removeImage}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ) : (
                <div
                  className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Image className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div>
                <p className="text-sm text-muted-foreground">
                  Upload a community picture
                </p>
                <p className="text-xs text-muted-foreground">
                  Max 5MB, JPG or PNG
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Community Name</Label>
            <Input
              id="name"
              placeholder="e.g., Anxiety Support Group"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What is this community about?"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              placeholder="e.g., Mental Health"
              value={formData.category}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, category: e.target.value }))
              }
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isPublic"
              checked={formData.isPublic}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, isPublic: e.target.checked }))
              }
              className="rounded border-gray-300"
            />
            <Label htmlFor="isPublic" className="cursor-pointer">
              Public community (anyone can join)
            </Label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Community"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ManageCommunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  community: CommunityWithMeta | null;
  members: CommunityMember[];
  messages: CommunityMessage[];
  isAdmin: boolean;
  currentUserId: string;
  onRemoveMember: (userId: string, userName: string) => void;
  onDeleteMessage: (messageId: string) => void;
}

function ManageCommunityModal({
  isOpen,
  onClose,
  community,
  members,
  messages,
  isAdmin,
  currentUserId,
  onRemoveMember,
  onDeleteMessage,
}: ManageCommunityModalProps) {
  const [activeTab, setActiveTab] = useState<"members" | "messages">("members");
  const [removeMemberId, setRemoveMemberId] = useState<string | null>(null);
  const [deleteMessageId, setDeleteMessageId] = useState<string | null>(null);

  const getUserName = (member: CommunityMember) => {
    if (typeof member.userId === "object" && member.userId.fullName) {
      return member.userId.fullName;
    }
    return "Unknown User";
  };

  const getUserId = (member: CommunityMember) => {
    return typeof member.userId === "object"
      ? member.userId._id
      : member.userId;
  };

  const getMessageSender = (message: CommunityMessage) => {
    if (typeof message.userId === "object" && message.userId.fullName) {
      return message.userId.fullName;
    }
    return "Unknown";
  };

  const isMessageSender = (message: CommunityMessage) => {
    const senderId =
      typeof message.userId === "object" ? message.userId._id : message.userId;
    return senderId === currentUserId;
  };

  if (!community) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-card rounded-2xl border border-border shadow-elevated w-full max-w-2xl max-h-[90vh] overflow-hidden m-4">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            {community.profilePicture ? (
              <img
                src={community.profilePicture}
                alt={community.name}
                className="w-10 h-10 rounded-xl object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
                <Users className="w-5 h-5 text-primary-foreground" />
              </div>
            )}
            <div>
              <h2 className="font-semibold text-foreground">
                {community.name}
              </h2>
              <p className="text-xs text-muted-foreground">Manage Community</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          <button
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "members"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setActiveTab("members")}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Members ({members.length})
          </button>
          <button
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "messages"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setActiveTab("messages")}
          >
            <MessageCircle className="w-4 h-4 inline mr-2" />
            Messages
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[50vh] overflow-y-auto p-4">
          {activeTab === "members" ? (
            <div className="space-y-2">
              {members.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No members yet
                </p>
              ) : (
                members.map((member) => {
                  const userId = getUserId(member);
                  const userName = getUserName(member);
                  const isCreator =
                    community.createdBy &&
                    community.createdBy.toString() === userId;
                  const isCurrentUser = userId === currentUserId;

                  return (
                    <div
                      key={member._id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage
                            src={
                              typeof member.userId === "object"
                                ? (member.userId as any).avatarUrl
                                : undefined
                            }
                          />
                          <AvatarFallback>
                            {userName[0]?.toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">
                              {userName}
                            </span>
                            {isCreator && (
                              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                Creator
                              </span>
                            )}
                            {member.role === "admin" && !isCreator && (
                              <span className="text-xs bg-secondary/10 text-secondary px-2 py-0.5 rounded-full">
                                Admin
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            Joined{" "}
                            {new Date(member.joinedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {isAdmin && !isCreator && !isCurrentUser && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setRemoveMemberId(userId)}
                        >
                          <UserX className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {messages.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No messages yet
                </p>
              ) : (
                messages.map((message) => {
                  const senderName = getMessageSender(message);
                  const senderId =
                    typeof message.userId === "object"
                      ? message.userId._id
                      : message.userId;
                  const isAdminMessageSender = senderId === currentUserId;

                  return (
                    <div
                      key={message._id}
                      className={`p-3 rounded-lg ${
                        isAdminMessageSender
                          ? "bg-primary/10 ml-8"
                          : "bg-muted/30 mr-8"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium">
                          {senderName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(message.createdAt).toLocaleString()}
                        </span>
                      </div>
                      {message.imageUrl && (
                        <img
                          src={message.imageUrl}
                          alt="Message attachment"
                          className="max-h-32 rounded-lg mb-2 cursor-pointer"
                          onClick={() =>
                            window.open(message.imageUrl, "_blank")
                          }
                        />
                      )}
                      {message.content && (
                        <p className="text-sm">{message.content}</p>
                      )}
                      {(isAdmin || isAdminMessageSender) && (
                        <div className="flex justify-end mt-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive h-6 w-6 p-0"
                            onClick={() => setDeleteMessageId(message._id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Remove Member Confirmation */}
      <AlertDialog
        open={!!removeMemberId}
        onOpenChange={() => setRemoveMemberId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this member from the community?
              They will no longer be able to access this community.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (removeMemberId) {
                  const member = members.find(
                    (m) => getUserId(m) === removeMemberId,
                  );
                  if (member) {
                    onRemoveMember(removeMemberId, getUserName(member));
                  }
                  setRemoveMemberId(null);
                }
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Message Confirmation */}
      <AlertDialog
        open={!!deleteMessageId}
        onOpenChange={() => setDeleteMessageId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Message</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this message? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (deleteMessageId) {
                  onDeleteMessage(deleteMessageId);
                  setDeleteMessageId(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
