import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Send,
  MessageCircle,
  ArrowLeft,
  Circle,
  Plus,
  Search,
  Image,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import api, { DirectMessage, Conversation, User } from "@/lib/api";
import { toast } from "sonner";

interface TherapistMessagingProps {
  therapistUserId: string;
  selectedUserId?: string;
  selectedUserName?: string;
  onClose?: () => void;
}

interface UserInfo {
  id: string;
  name: string;
}

export function TherapistMessaging({
  therapistUserId,
  selectedUserId: initialUserId,
  selectedUserName: initialUserName,
  onClose,
}: TherapistMessagingProps) {
  const [selectedUser, setSelectedUser] = useState<UserInfo | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch conversations
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getConversations();
      setConversations(data);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      toast.error("Failed to load conversations");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch messages for selected user
  const loadMessages = useCallback(async (userId: string) => {
    try {
      const data = await api.getDirectMessages(userId);
      setMessages(data);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Failed to load messages");
    }
  }, []);

  // Search for users
  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const bookings = await api.getBookings();
      const users = bookings
        .filter((b) => {
          const userName =
            typeof b.userId === "object" ? (b.userId as User).fullName : "";
          return userName.toLowerCase().includes(query.toLowerCase());
        })
        .map((b) => (typeof b.userId === "object" ? b.userId : null))
        .filter((u): u is User => u !== null);
      setSearchResults(users);
    } catch (error) {
      console.error("Error searching users:", error);
      toast.error("Failed to search users");
    } finally {
      setSearching(false);
    }
  };

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Sync selectedUser with props
  useEffect(() => {
    if (initialUserId && initialUserName) {
      setSelectedUser({ id: initialUserId, name: initialUserName });
    }
  }, [initialUserId, initialUserName]);

  // Load messages when user is selected
  useEffect(() => {
    if (selectedUser) {
      loadMessages(selectedUser.id);
    }
  }, [selectedUser, loadMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle search query change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    searchUsers(query);
  };

  const handleSelectConversation = (userId: string, userName: string) => {
    setSelectedUser({ id: userId, name: userName });
    setShowNewMessage(false);
  };

  const handleStartNewConversation = (user: User) => {
    setSelectedUser({ id: user._id, name: user.fullName });
    setSearchQuery("");
    setSearchResults([]);
    setShowNewMessage(false);
    loadMessages(user._id);
  };

  const handleBack = () => {
    setSelectedUser(null);
    setMessages([]);
    onClose?.();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setSelectedImage(base64);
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

  const sendMessage = async () => {
    if ((!newMessage.trim() && !selectedImage) || !selectedUser) return;

    setSending(true);
    try {
      const sentMessage = await api.sendDirectMessage(
        selectedUser.id,
        newMessage.trim(),
        selectedImage || undefined,
      );
      setMessages((prev) => [...prev, sentMessage]);
      setNewMessage("");
      setSelectedImage(null);
      loadConversations();
      toast.success("Message sent");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  // Show conversation list
  if (!selectedUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-border shadow-card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-foreground">Messages</h2>
          <Dialog open={showNewMessage} onOpenChange={setShowNewMessage}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-1" />
                New Message
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Start New Conversation</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="pl-10"
                  />
                </div>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {searchResults.map((user) => (
                    <button
                      key={user._id}
                      onClick={() => handleStartNewConversation(user)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                    >
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-medium">
                        {user.fullName[0]?.toUpperCase() || "U"}
                      </div>
                      <div>
                        <div className="font-medium text-foreground">
                          {user.fullName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {user.email}
                        </div>
                      </div>
                    </button>
                  ))}
                  {searchQuery && searchResults.length === 0 && !searching && (
                    <p className="text-center text-muted-foreground py-4">
                      No users found
                    </p>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-8 text-muted-foreground">
            Loading conversations...
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No conversations yet</p>
            <p className="text-sm mt-1">
              Click "New Message" to start a conversation
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {conversations.map((conv) => (
              <div
                key={conv.userId}
                onClick={() =>
                  handleSelectConversation(conv.userId, conv.userName)
                }
                className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-medium">
                    {conv.userName[0]?.toUpperCase() || "U"}
                  </div>
                  {conv.unreadCount > 0 && (
                    <Circle className="absolute -top-1 -right-1 w-4 h-4 text-primary fill-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground truncate flex items-center gap-2">
                    {conv.userName}
                    {conv.unreadCount > 0 && (
                      <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {conv.lastMessage}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {new Date(conv.lastMessageAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  // Show chat view
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-border shadow-card p-6 flex flex-col h-[500px]"
    >
      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
        <Button variant="ghost" size="icon" onClick={handleBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-medium">
          {selectedUser.name[0]?.toUpperCase() || "U"}
        </div>
        <div>
          <div className="font-medium text-foreground">{selectedUser.name}</div>
          <div className="text-xs text-muted-foreground">Client</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 mb-4">
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => {
            const isFromTherapist =
              typeof message.senderId === "object"
                ? message.senderId._id === therapistUserId
                : message.senderId === therapistUserId;

            return (
              <div
                key={message._id}
                className={`flex ${isFromTherapist ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl overflow-hidden ${
                    isFromTherapist
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {/* Image Message */}
                  {message.imageUrl && (
                    <img
                      src={message.imageUrl}
                      alt="Shared image"
                      className="w-full max-h-64 object-contain cursor-pointer"
                      onClick={() => window.open(message.imageUrl, "_blank")}
                    />
                  )}
                  {/* Text Message */}
                  {message.content && (
                    <div className="p-3 py-2">
                      <p className="text-sm whitespace-pre-wrap">
                        {message.content}
                      </p>
                    </div>
                  )}
                  <div
                    className={`px-3 py-1.5 text-xs ${
                      isFromTherapist
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview */}
      {selectedImage && (
        <div className="mb-2">
          <div className="relative inline-block">
            <img
              src={selectedImage}
              alt="Selected"
              className="max-h-24 rounded-lg object-cover"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute -top-2 -right-2 w-6 h-6"
              onClick={removeImage}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0"
        >
          <Image className="w-5 h-5" />
        </Button>
        <Textarea
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="min-h-[44px] max-h-[100px] resize-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
        />
        <Button
          onClick={sendMessage}
          disabled={sending || (!newMessage.trim() && !selectedImage)}
          className="shrink-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}
