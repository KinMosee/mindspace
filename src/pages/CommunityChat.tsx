import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Send,
  Users,
  MoreVertical,
  Heart,
  Image,
  X,
  Reply,
  AlertTriangle,
  UserX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import api, {
  CommunityMessage,
  Community as CommunityType,
  User,
  CommunityMember,
} from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface ExtendedMessage extends CommunityMessage {
  replyTo?: ExtendedMessage;
}

interface Community {
  _id: string;
  name: string;
  description: string;
  category: string;
  profilePicture?: string;
}

interface ExtendedUser extends User {
  _id: string;
}

export default function CommunityChat() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [community, setCommunity] = useState<Community | null>(null);
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [memberCount, setMemberCount] = useState(0);
  const [userRole, setUserRole] = useState<string>("none");
  const [replyingTo, setReplyingTo] = useState<ExtendedMessage | null>(null);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [selectedMember, setSelectedMember] = useState<CommunityMember | null>(
    null,
  );
  const [removeReason, setRemoveReason] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!id || !user) {
      navigate("/community");
      return;
    }

    fetchCommunity();
    fetchMessages();
    checkMembership();
    fetchMembers();
  }, [id, user, navigate]);

  const fetchCommunity = async () => {
    try {
      const data = await api.getCommunity(id);
      setCommunity(data);
    } catch (error) {
      console.error("Error fetching community:", error);
      toast.error("Community not found");
      navigate("/community");
    }
  };

  const fetchMembers = async () => {
    if (!id) return;
    try {
      const data = await api.getCommunityMembers(id);
      setMembers(data);
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  };

  const checkMembership = async () => {
    if (!user || !id) return;

    try {
      const membership = await api.checkMembership(id);
      setUserRole(membership.role || "none");

      if (!membership.isMember) {
        await api.joinCommunity(id);
      }

      const result = await api.getMemberCount(id);
      setMemberCount(result.count);
    } catch (error) {
      console.error("Error checking membership:", error);
    }
  };

  const fetchMessages = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.getCommunityMessages(id);
      setMessages(data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (
      (!newMessage.trim() && !selectedImage?.trim()) ||
      !user ||
      sending ||
      !id
    )
      return;

    setSending(true);
    const messageContent = newMessage.trim();
    setNewMessage("");
    const imageToSend = selectedImage;
    setSelectedImage(null);

    try {
      await api.sendCommunityMessage(
        id,
        messageContent,
        imageToSend || undefined,
        replyingTo?._id,
      );
      setReplyingTo(null);
      fetchMessages();
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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

  const handleRemoveMember = async () => {
    if (!selectedMember || !id || !removeReason.trim()) return;

    try {
      await api.removeCommunityMember(
        id,
        selectedMember.userId.toString(),
        removeReason,
      );
      toast.success("Member removed successfully");
      setShowRemoveDialog(false);
      setSelectedMember(null);
      setRemoveReason("");
      fetchMembers();
      const result = await api.getMemberCount(id);
      setMemberCount(result.count);
    } catch (error: any) {
      console.error("Error removing member:", error);
      toast.error(error.message || "Failed to remove member");
    }
  };

  const openRemoveDialog = (member: CommunityMember) => {
    setSelectedMember(member);
    setShowRemoveDialog(true);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString();
  };

  const getSenderName = (msg: ExtendedMessage): string => {
    if (typeof msg.userId === "object" && msg.userId?.fullName) {
      return msg.userId.fullName;
    }
    return "Anonymous";
  };

  const getSenderAvatar = (msg: ExtendedMessage): string | null => {
    if (typeof msg.userId === "object" && msg.userId?.avatarUrl) {
      return msg.userId.avatarUrl;
    }
    return null;
  };

  const isAdmin = userRole === "admin";

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">
            Please sign in to access community chat
          </p>
          <Button onClick={() => navigate("/auth")}>Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/community")}
              className="p-2 rounded-lg hover:bg-muted"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            {community?.profilePicture ? (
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
              <h1 className="font-semibold text-foreground">
                {community?.name || "Loading..."}
              </h1>
              <p className="text-xs text-muted-foreground">
                {memberCount} members
                {isAdmin && <span className="ml-2 text-primary">• Admin</span>}
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-lg hover:bg-muted">
                <MoreVertical className="w-5 h-5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate("/community")}>
                Back to Communities
              </DropdownMenuItem>
              {isAdmin && (
                <>
                  <DropdownMenuItem disabled>
                    View Members ({members.length})
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Welcome to {community?.name}!
            </h3>
            <p className="text-muted-foreground">
              Be the first to start a conversation
            </p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => {
              const isOwnMessage =
                typeof message.userId === "object"
                  ? message.userId._id === user._id
                  : message.userId === user._id;
              const showDate =
                index === 0 ||
                formatDate(message.createdAt) !==
                  formatDate(messages[index - 1].createdAt);

              return (
                <div key={message._id}>
                  {showDate && (
                    <div className="text-center my-4">
                      <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                        {formatDate(message.createdAt)}
                      </span>
                    </div>
                  )}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] ${isOwnMessage ? "items-end" : "items-start"}`}
                    >
                      {!isOwnMessage && (
                        <p className="text-xs text-muted-foreground mb-1 ml-3">
                          {getSenderName(message)}
                        </p>
                      )}
                      <div
                        className={`rounded-2xl px-4 py-2.5 ${
                          isOwnMessage
                            ? "bg-primary text-primary-foreground rounded-br-md"
                            : "bg-muted text-foreground rounded-bl-md"
                        }`}
                      >
                        {/* Reply reference */}
                        {message.replyTo && (
                          <div
                            className={`text-xs mb-2 px-2 py-1 rounded ${
                              isOwnMessage
                                ? "bg-primary-foreground/10"
                                : "bg-foreground/10"
                            }`}
                          >
                            <span className="font-medium">
                              Replying to{" "}
                              {getSenderName(
                                message.replyTo as ExtendedMessage,
                              )}
                              :
                            </span>
                            <p className="truncate opacity-70">
                              {(message.replyTo as ExtendedMessage).content ||
                                "[Image]"}
                            </p>
                          </div>
                        )}

                        {/* Image */}
                        {message.imageUrl && (
                          <img
                            src={message.imageUrl}
                            alt="Shared image"
                            className="max-w-full rounded-lg mb-2 cursor-pointer"
                            onClick={() =>
                              window.open(message.imageUrl, "_blank")
                            }
                          />
                        )}

                        {/* Text content */}
                        {message.content && (
                          <p className="text-sm whitespace-pre-wrap">
                            {message.content}
                          </p>
                        )}

                        <div className="flex items-center justify-between gap-2 mt-1">
                          <p
                            className={`text-xs ${
                              isOwnMessage
                                ? "text-primary-foreground/70"
                                : "text-muted-foreground"
                            }`}
                          >
                            {formatTime(message.createdAt)}
                          </p>
                          {!isOwnMessage && (
                            <button
                              onClick={() => setReplyingTo(message)}
                              className={`p-1 rounded hover:bg-opacity-20 hover:bg-foreground ${
                                isOwnMessage
                                  ? "text-primary-foreground/70"
                                  : "text-muted-foreground"
                              }`}
                              title="Reply to this message"
                            >
                              <Reply className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Admin controls for other users' messages */}
                      {!isOwnMessage && isAdmin && (
                        <div className="flex gap-1 mt-1 ml-3">
                          <button
                            onClick={() => {
                              const member = members.find(
                                (m) =>
                                  typeof m.userId === "object" &&
                                  m.userId._id ===
                                    (typeof message.userId === "object"
                                      ? message.userId._id
                                      : message.userId),
                              );
                              if (member) {
                                openRemoveDialog(member);
                              }
                            }}
                            className="p-1 rounded text-destructive hover:bg-destructive/10"
                            title="Remove member"
                          >
                            <UserX className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Reply indicator */}
      {replyingTo && (
        <div className="px-4 py-2 border-t border-border bg-muted/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Reply className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Replying to</span>
            <span className="font-medium">{getSenderName(replyingTo)}</span>
          </div>
          <button
            onClick={() => setReplyingTo(null)}
            className="p-1 rounded hover:bg-muted"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      )}

      {/* Selected image preview */}
      {selectedImage && (
        <div className="px-4 py-2 border-t border-border bg-muted/50">
          <div className="flex items-center gap-2">
            <div className="relative">
              <img
                src={selectedImage}
                alt="Selected"
                className="w-16 h-16 rounded-lg object-cover"
              />
              <button
                onClick={removeImage}
                className="absolute -top-2 -right-2 w-5 h-5 bg-destructive rounded-full flex items-center justify-center text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <span className="text-sm text-muted-foreground">
              Image will be sent
            </span>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="sticky bottom-0 p-4 border-t border-border bg-card">
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={sending}
          >
            <Image className="w-5 h-5 text-muted-foreground" />
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1"
            disabled={sending}
          />
          <Button
            onClick={sendMessage}
            disabled={(!newMessage.trim() && !selectedImage) || sending}
            size="icon"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Remove Member Dialog */}
      <Dialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Remove Member
            </DialogTitle>
            <DialogDescription>
              You are about to remove a member from this community. Please
              provide a reason.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedMember && typeof selectedMember.userId === "object" && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">{selectedMember.userId.fullName}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedMember.userId.email}
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for removal</Label>
              <Textarea
                id="reason"
                placeholder="e.g., Abusive language, spam, inappropriate content..."
                value={removeReason}
                onChange={(e) => setRemoveReason(e.target.value)}
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                The member will be notified of this action with the reason
                provided.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRemoveDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveMember}
              disabled={!removeReason.trim()}
            >
              Remove Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
