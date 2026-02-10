import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ArrowLeft, Search, User, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import api, { DirectMessage, User as UserType } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Conversation {
  sender: UserType | string;
  messages: DirectMessage[];
  lastMessage: DirectMessage;
  unread: number;
}

export default function Messages() {
  const navigate = useNavigate();
  const { user, token, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && !token) {
      navigate("/auth");
    } else if (token) {
      fetchMessages();
    }
  }, [token, authLoading, navigate]);

  useEffect(() => {
    if (selectedConversation) {
      const senderId =
        typeof selectedConversation.sender === "object"
          ? selectedConversation.sender._id
          : selectedConversation.sender;
      markAsRead(senderId);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedConversation]);

  const fetchMessages = async () => {
    try {
      const messagesRes = await api.getRecentMessages();
      setMessages(messagesRes);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const getSenderName = (sender: UserType | string) => {
    if (typeof sender === "object" && sender !== null && "fullName" in sender) {
      return sender.fullName;
    }
    return "Unknown User";
  };

  const getSenderId = (sender: UserType | string) => {
    if (typeof sender === "object" && sender !== null && "_id" in sender) {
      return sender._id;
    }
    return sender as string;
  };

  const markAsRead = async (senderId: string) => {
    try {
      await api.markDirectMessagesAsRead(senderId);
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedConversation) return;

    setSending(true);
    try {
      const receiverId = getSenderId(selectedConversation.sender);
      await api.sendDirectMessage(receiverId, replyText.trim());

      // Create new message object for local state
      const newMessage: DirectMessage = {
        _id: Date.now().toString(),
        senderId: user?._id || "",
        receiverId: receiverId,
        content: replyText.trim(),
        isRead: false,
        createdAt: new Date().toISOString(),
      };

      // Add to messages list
      setMessages((prev) => [...prev, newMessage]);
      setReplyText("");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  // Group messages by sender
  const groupedMessages = messages.reduce(
    (acc, msg) => {
      const senderId = getSenderId(msg.senderId);
      if (!acc[senderId]) {
        acc[senderId] = {
          sender: msg.senderId,
          messages: [],
          lastMessage: msg,
          unread: 0,
        };
      }
      acc[senderId].messages.push(msg);
      if (
        !msg.isRead &&
        typeof msg.receiverId === "object" &&
        msg.receiverId._id === user?._id
      ) {
        acc[senderId].unread++;
      }
      return acc;
    },
    {} as Record<string, Conversation>,
  );

  const conversationList = Object.values(groupedMessages).sort(
    (a, b) =>
      new Date(b.lastMessage.createdAt).getTime() -
      new Date(a.lastMessage.createdAt).getTime(),
  );

  const getConversationMessages = (conv: Conversation) => {
    const otherUserId = getSenderId(conv.sender);
    return messages
      .filter((msg) => {
        const msgSenderId = getSenderId(msg.senderId);
        const msgReceiverId =
          typeof msg.receiverId === "object"
            ? msg.receiverId._id
            : msg.receiverId;
        return (
          (msgSenderId === otherUserId && msgReceiverId === user?._id) ||
          (msgSenderId === user?._id && msgReceiverId === otherUserId)
        );
      })
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading messages...</p>
        </div>
      </div>
    );
  }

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
        {!selectedConversation ? (
          <>
            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  className="pl-9 bg-card border-border"
                />
              </div>
            </div>

            {/* Messages List */}
            <div className="space-y-2">
              {conversationList.length > 0 ? (
                conversationList.map((conv) => {
                  const senderId = getSenderId(conv.sender);
                  return (
                    <motion.div
                      key={senderId}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-card rounded-xl border border-border p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedConversation(conv)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground">
                                {getSenderName(conv.sender)}
                              </span>
                              {conv.unread > 0 && (
                                <span className="px-2 py-0.5 rounded-full text-xs bg-primary text-primary-foreground">
                                  {conv.unread} new
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {getTimeAgo(conv.lastMessage.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground truncate mt-1">
                            {conv.lastMessage.content}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-12">
                  <User className="w-12 h-12 mx-auto mb-3 opacity-50 text-muted-foreground" />
                  <p className="text-muted-foreground">No messages yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Start a conversation with your therapist
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Chat View */}
            <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
              {/* Chat Header */}
              <div className="flex items-center gap-3 p-4 border-b border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedConversation(null)}
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-foreground">
                    {getSenderName(selectedConversation.sender)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Direct Message
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="h-[400px] overflow-y-auto p-4 space-y-4">
                {getConversationMessages(selectedConversation).map((msg) => {
                  const isOwnMessage = getSenderId(msg.senderId) === user?._id;
                  return (
                    <div
                      key={msg._id}
                      className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                          isOwnMessage
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p
                          className={`text-xs mt-1 ${
                            isOwnMessage
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          }`}
                        >
                          {getTimeAgo(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Input */}
              <div className="flex items-center gap-2 p-4 border-t border-border">
                <Textarea
                  placeholder="Type your reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="min-h-[40px] max-h-[100px] resize-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendReply();
                    }
                  }}
                />
                <Button
                  onClick={handleSendReply}
                  disabled={!replyText.trim() || sending}
                  size="icon"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
