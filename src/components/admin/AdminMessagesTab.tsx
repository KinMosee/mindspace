import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  MessageCircle,
  Send,
  User,
  Search,
  ArrowLeft,
  Image,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import api, { Therapist, User as UserType, DirectMessage } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function AdminMessagesTab() {
  const { user } = useAuth();
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [selectedTherapist, setSelectedTherapist] = useState<Therapist | null>(
    null,
  );
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchTherapists();
  }, []);

  useEffect(() => {
    if (selectedTherapist && user) {
      fetchMessages();
    }
  }, [selectedTherapist, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchTherapists = async () => {
    setLoading(true);
    try {
      const data = await api.getTherapists();
      setTherapists(data);
    } catch (error) {
      console.error("Error fetching therapists:", error);
      toast.error("Failed to load therapists");
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!selectedTherapist || !user) return;

    try {
      // Get the therapist user ID
      const therapistUserId =
        typeof selectedTherapist.userId === "object"
          ? selectedTherapist.userId._id
          : selectedTherapist.userId;

      const data = await api.getDirectMessages(therapistUserId);
      setMessages(data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSendMessage = async () => {
    if ((!newMessage.trim() && !selectedImage) || !selectedTherapist || !user)
      return;

    setSendingMessage(true);

    try {
      // Get the therapist user ID
      const therapistUserId =
        typeof selectedTherapist.userId === "object"
          ? selectedTherapist.userId._id
          : selectedTherapist.userId;

      const message = await api.sendDirectMessage(
        therapistUserId,
        newMessage.trim(),
        selectedImage || undefined,
      );
      setMessages((prev) => [...prev, message]);
      setNewMessage("");
      setSelectedImage(null);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    } finally {
      setSendingMessage(false);
    }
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

  const getTherapistName = (therapist: Therapist) => {
    if (typeof therapist.userId === "object" && therapist.userId.fullName) {
      return therapist.userId.fullName;
    }
    return "Unknown Therapist";
  };

  const getTherapistFirstLetter = (therapist: Therapist) => {
    return getTherapistName(therapist)[0]?.toUpperCase() || "T";
  };

  const filteredTherapists = therapists.filter((t) =>
    getTherapistName(t).toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const isMessageFromMe = (message: DirectMessage) => {
    if (!user) return false;
    const senderId =
      typeof message.senderId === "object"
        ? message.senderId._id
        : message.senderId;
    return senderId === user._id;
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
        <p className="text-muted-foreground mt-4">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
      <div className="flex flex-col md:flex-row h-[calc(100vh-200px)] md:h-[600px]">
        {/* Therapist List - Hidden on mobile when therapist selected */}
        <div
          className={`w-full md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-border flex flex-col shrink-0 ${selectedTherapist ? "hidden md:flex" : "flex"}`}
        >
          <div className="p-3 md:p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search therapists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-9"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredTherapists.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground text-sm">
                No therapists found
              </div>
            ) : (
              filteredTherapists.map((therapist) => (
                <button
                  key={therapist._id}
                  onClick={() => setSelectedTherapist(therapist)}
                  className={`w-full p-3 md:p-4 flex items-center gap-3 hover:bg-muted/50 transition-colors border-b border-border ${
                    selectedTherapist?._id === therapist._id ? "bg-muted" : ""
                  }`}
                >
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-medium text-sm md:text-base">
                    {getTherapistFirstLetter(therapist)}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-foreground text-sm md:text-base">
                      {getTherapistName(therapist)}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {therapist.specializations?.slice(0, 2).join(", ") ||
                        "Therapist"}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-h-0">
          {selectedTherapist ? (
            <>
              {/* Header */}
              <div className="p-3 md:p-4 border-b border-border flex items-center gap-2 md:gap-3 shrink-0">
                <button
                  onClick={() => setSelectedTherapist(null)}
                  className="md:hidden p-1.5 rounded-lg hover:bg-muted transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-medium text-sm md:text-base">
                  {getTherapistFirstLetter(selectedTherapist)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground text-sm md:text-base truncate">
                    {getTherapistName(selectedTherapist)}
                  </div>
                  <div className="text-xs text-muted-foreground">Therapist</div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-8 md:py-12 text-muted-foreground">
                    <MessageCircle className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 md:mb-4 opacity-50" />
                    <p className="text-sm">
                      No messages yet. Start the conversation!
                    </p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isMe = isMessageFromMe(message);
                    return (
                      <motion.div
                        key={message._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[85%] md:max-w-[70%] rounded-2xl overflow-hidden ${
                            isMe
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-muted text-foreground rounded-bl-md"
                          }`}
                        >
                          {/* Image Message */}
                          {message.imageUrl && (
                            <img
                              src={message.imageUrl}
                              alt="Shared image"
                              className="w-full max-h-64 object-contain cursor-pointer"
                              onClick={() =>
                                window.open(message.imageUrl, "_blank")
                              }
                            />
                          )}
                          {/* Text Message */}
                          {message.content && (
                            <div className="p-3 py-2 md:p-4 md:py-2.5">
                              <p className="text-sm whitespace-pre-wrap">
                                {message.content}
                              </p>
                            </div>
                          )}
                          <div
                            className={`px-3 py-1.5 md:px-4 text-xs ${
                              isMe
                                ? "text-primary-foreground/70"
                                : "text-muted-foreground"
                            }`}
                          >
                            {new Date(message.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Image Preview */}
              {selectedImage && (
                <div className="p-3 border-t border-border bg-muted/30">
                  <div className="relative inline-block">
                    <img
                      src={selectedImage}
                      alt="Selected"
                      className="max-h-32 rounded-lg object-cover"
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

              {/* Input */}
              <div className="p-3 md:p-4 border-t border-border shrink-0">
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
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    rows={1}
                    className="resize-none text-sm"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={
                      (!newMessage.trim() && !selectedImage) || sendingMessage
                    }
                    size="icon"
                    className="shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground p-4">
              <div className="text-center">
                <MessageCircle className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 opacity-50" />
                <p className="text-base md:text-lg font-medium mb-2">
                  Select a Therapist
                </p>
                <p className="text-sm">
                  Choose a therapist from the list to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
