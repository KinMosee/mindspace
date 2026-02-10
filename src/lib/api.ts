const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: Record<string, unknown>;
  requiresAuth?: boolean;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem("token");
    }
    return this.token;
  }

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = "GET", body, requiresAuth = true } = options;

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (requiresAuth && this.getToken()) {
      headers["Authorization"] = `Bearer ${this.getToken()}`;
    }

    const config: RequestInit = {
      method,
      headers,
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${endpoint}`, config);

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new Error(error.error || "Request failed");
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
      requiresAuth: false,
    });
  }

  async register(email: string, password: string, fullName: string) {
    return this.request<AuthResponse>("/auth/register", {
      method: "POST",
      body: { email, password, fullName },
      requiresAuth: false,
    });
  }

  async getMe() {
    return this.request<User>("/auth/me", { requiresAuth: true });
  }

  async logout() {
    return this.request("/auth/logout", { method: "POST", requiresAuth: true });
  }

  // Users
  async getUser(id: string) {
    return this.request<User>(`/users/${id}`, { requiresAuth: true });
  }

  async updateUser(id: string, data: Partial<User>) {
    return this.request<User>(`/users/${id}`, {
      method: "PUT",
      body: data,
      requiresAuth: true,
    });
  }

  async getUserRole(id: string) {
    return this.request<{ role: string }>(`/users/${id}/role`, {
      requiresAuth: true,
    });
  }

  // Therapists
  async getTherapists() {
    return this.request<Therapist[]>("/therapists", { requiresAuth: false });
  }

  async getTherapist(id: string) {
    return this.request<Therapist>(`/therapists/${id}`, {
      requiresAuth: false,
    });
  }

  async getTherapistByUserId(userId: string) {
    return this.request<Therapist>(`/therapists/user/${userId}`, {
      requiresAuth: false,
    });
  }

  async createTherapist(data: Partial<Therapist>) {
    return this.request<Therapist>("/therapists", {
      method: "POST",
      body: data,
      requiresAuth: true,
    });
  }

  async updateTherapist(id: string, data: Partial<Therapist>) {
    return this.request<Therapist>(`/therapists/${id}`, {
      method: "PUT",
      body: data,
      requiresAuth: true,
    });
  }

  async deleteTherapist(id: string) {
    return this.request(`/therapists/${id}`, {
      method: "DELETE",
      requiresAuth: true,
    });
  }

  // Bookings
  async getBookings() {
    return this.request<Booking[]>("/bookings", { requiresAuth: true });
  }

  async getUserBookings(userId: string) {
    return this.request<Booking[]>(`/bookings/user/${userId}`, {
      requiresAuth: true,
    });
  }

  async getTherapistBookings(therapistId: string) {
    return this.request<Booking[]>(`/bookings/therapist/${therapistId}`, {
      requiresAuth: true,
    });
  }

  async createBooking(data: {
    therapistId: string;
    scheduledAt: string;
    durationMinutes?: number;
    sessionMode?: string;
    notes?: string;
  }) {
    return this.request<Booking>("/bookings", {
      method: "POST",
      body: data,
      requiresAuth: true,
    });
  }

  async updateBooking(id: string, data: Partial<Booking>) {
    return this.request<Booking>(`/bookings/${id}`, {
      method: "PUT",
      body: data,
      requiresAuth: true,
    });
  }

  async cancelBooking(id: string) {
    return this.request(`/bookings/${id}`, {
      method: "DELETE",
      requiresAuth: true,
    });
  }

  // Communities
  async getCommunities() {
    return this.request<Community[]>("/communities", { requiresAuth: false });
  }

  async getCommunity(id: string) {
    return this.request<Community>(`/communities/${id}`, {
      requiresAuth: false,
    });
  }

  async createCommunity(data: Partial<Community>) {
    return this.request<Community>("/communities", {
      method: "POST",
      body: data,
      requiresAuth: true,
    });
  }

  async updateCommunity(id: string, data: Partial<Community>) {
    return this.request<Community>(`/communities/${id}`, {
      method: "PUT",
      body: data,
      requiresAuth: true,
    });
  }

  async deleteCommunity(id: string) {
    return this.request(`/communities/${id}`, {
      method: "DELETE",
      requiresAuth: true,
    });
  }

  async joinCommunity(id: string) {
    return this.request(`/communities/${id}/join`, {
      method: "POST",
      requiresAuth: true,
    });
  }

  async leaveCommunity(id: string) {
    return this.request(`/communities/${id}/leave`, {
      method: "POST",
      requiresAuth: true,
    });
  }

  async getCommunityMembers(id: string) {
    return this.request<CommunityMember[]>(`/communities/${id}/members`, {
      requiresAuth: true,
    });
  }

  async checkMembership(id: string) {
    return this.request<{ isMember: boolean; role?: string }>(
      `/communities/${id}/membership`,
      { requiresAuth: true },
    );
  }

  async getMemberCount(id: string) {
    return this.request<{ count: number }>(`/communities/${id}/member-count`, {
      requiresAuth: false,
    });
  }

  // Messages
  async getCommunityMessages(communityId: string) {
    return this.request<CommunityMessage[]>(
      `/messages/community/${communityId}`,
      { requiresAuth: true },
    );
  }

  async sendCommunityMessage(
    communityId: string,
    content: string,
    imageUrl?: string,
    replyTo?: string,
  ) {
    return this.request<CommunityMessage>("/messages/community", {
      method: "POST",
      body: { communityId, content, imageUrl, replyTo },
      requiresAuth: true,
    });
  }

  async getDirectMessages(otherUserId: string) {
    return this.request<DirectMessage[]>(`/messages/direct/${otherUserId}`, {
      requiresAuth: true,
    });
  }

  async sendDirectMessage(
    receiverId: string,
    content: string,
    imageUrl?: string,
  ) {
    return this.request<DirectMessage>("/messages/direct", {
      method: "POST",
      body: { receiverId, content, imageUrl },
      requiresAuth: true,
    });
  }

  async markDirectMessagesAsRead(senderId: string) {
    return this.request(`/messages/direct/${senderId}/read`, {
      method: "PUT",
      requiresAuth: true,
    });
  }

  async getUnreadDirectMessageCount() {
    return this.request<{ count: number }>("/messages/direct/unread/count", {
      requiresAuth: true,
    });
  }

  async getRecentMessages() {
    return this.request<DirectMessage[]>("/messages/recent", {
      requiresAuth: true,
    });
  }

  async deleteCommunityMessage(messageId: string) {
    return this.request(`/messages/community/${messageId}`, {
      method: "DELETE",
      requiresAuth: true,
    });
  }

  async getConversations() {
    return this.request<Conversation[]>("/messages/conversations", {
      requiresAuth: true,
    });
  }

  // Chatbot
  async sendAiChatMessage(messages: { role: string; content: string }[]) {
    return this.request<{ response: string }>("/chatbot/ai-chat", {
      method: "POST",
      body: { messages },
      requiresAuth: true,
    });
  }

  // Content
  async getContent(params?: {
    status?: string;
    category?: string;
    search?: string;
  }) {
    const query = new URLSearchParams(
      params as Record<string, string>,
    ).toString();
    return this.request<Content[]>(`/content${query ? `?${query}` : ""}`, {
      requiresAuth: true,
    });
  }

  async getContentById(id: string) {
    return this.request<Content>(`/content/${id}`, { requiresAuth: false });
  }

  async createContent(data: Partial<Content>) {
    return this.request<Content>("/content", {
      method: "POST",
      body: data,
      requiresAuth: true,
    });
  }

  async updateContent(id: string, data: Partial<Content>) {
    return this.request<Content>(`/content/${id}`, {
      method: "PUT",
      body: data,
      requiresAuth: true,
    });
  }

  async deleteContent(id: string) {
    return this.request(`/content/${id}`, {
      method: "DELETE",
      requiresAuth: true,
    });
  }

  // Reviews
  async getTherapistReviews(therapistId: string) {
    return this.request<Review[]>(`/reviews/therapist/${therapistId}`, {
      requiresAuth: false,
    });
  }

  async getTherapistAverageRating(therapistId: string) {
    return this.request<{ averageRating: number; totalReviews: number }>(
      `/reviews/therapist/${therapistId}/average`,
      { requiresAuth: false },
    );
  }

  async createReview(data: {
    therapistId: string;
    userId: string;
    rating: number;
    comment?: string;
  }) {
    return this.request<Review>("/reviews", {
      method: "POST",
      body: data,
      requiresAuth: true,
    });
  }

  async deleteReview(reviewId: string) {
    return this.request(`/reviews/${reviewId}`, {
      method: "DELETE",
      requiresAuth: true,
    });
  }

  // Notifications
  async getNotifications(userId: string) {
    return this.request<Notification[]>(`/notifications/${userId}`, {
      requiresAuth: true,
    });
  }

  async getUnreadNotificationCount(userId: string) {
    return this.request<{ count: number }>(
      `/notifications/${userId}/unread-count`,
      {
        requiresAuth: true,
      },
    );
  }

  async markNotificationAsRead(notificationId: string) {
    return this.request<Notification>(`/notifications/${notificationId}/read`, {
      method: "PUT",
      requiresAuth: true,
    });
  }

  async markAllNotificationsAsRead(userId: string) {
    return this.request(`/notifications/${userId}/read-all`, {
      method: "PUT",
      requiresAuth: true,
    });
  }

  // Moderation
  async removeCommunityMember(
    communityId: string,
    userId: string,
    reason: string,
  ) {
    return this.request(
      `/communities/${communityId}/members/${userId}/remove`,
      {
        method: "POST",
        body: { reason },
        requiresAuth: true,
      },
    );
  }

  async getCommunityModerators(communityId: string) {
    return this.request<CommunityMember[]>(
      `/communities/${communityId}/moderators`,
      {
        requiresAuth: true,
      },
    );
  }

  async getMemberRole(communityId: string) {
    return this.request<{ role: string }>(
      `/communities/${communityId}/my-role`,
      {
        requiresAuth: true,
      },
    );
  }

  // Booking responses (therapist)
  async respondToBooking(bookingId: string, action: "accept" | "reject") {
    return this.request<Booking>(`/bookings/${bookingId}/respond`, {
      method: "PUT",
      body: { action },
      requiresAuth: true,
    });
  }
}

// Types
export interface AuthResponse {
  user: User;
  token: string;
}

export interface User {
  _id: string;
  id?: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: "admin" | "user" | "therapist";
  createdAt: string;
  updatedAt: string;
}

export interface Therapist {
  _id: string;
  userId: User | string;
  bio: string | null;
  hourlyRate: number | null;
  yearsExperience: number | null;
  specializations: string[];
  phone: string | null;
  location: string | null;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
  fullName?: string;
}

export interface Booking {
  _id: string;
  userId: User | string;
  therapistId: Therapist | string;
  scheduledAt: string;
  durationMinutes: number;
  sessionMode: "video" | "audio" | "chat";
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Community {
  _id: string;
  name: string;
  description: string | null;
  category: string;
  isPublic: boolean;
  profilePicture: string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  memberCount?: number;
}

export interface CommunityMember {
  _id: string;
  communityId: Community | string;
  userId: User | string;
  role: "member" | "admin";
  joinedAt: string;
}

export interface CommunityMessage {
  _id: string;
  communityId: Community | string;
  userId: User | string;
  content: string;
  imageUrl?: string;
  replyTo?: CommunityMessage | string;
  createdAt: string;
}

export interface DirectMessage {
  _id: string;
  senderId: User | string;
  receiverId: User | string;
  content: string;
  imageUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Content {
  _id: string;
  title: string;
  content: string;
  excerpt: string | null;
  category: string;
  tags: string[];
  coverImage: string | null;
  image: string | null;
  attachedImages: string[];
  authorId: User | string;
  authorName: string;
  status: "draft" | "published";
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  userId: string;
  userName: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface Review {
  _id: string;
  therapistId: string;
  userId: User | string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  type:
    | "booking_request"
    | "booking_confirmed"
    | "booking_rejected"
    | "booking_cancelled"
    | "reminder"
    | "message"
    | "general";
  title: string;
  message: string;
  relatedId: string | null;
  isRead: boolean;
  createdAt: string;
}

export const api = new ApiClient();
export default api;
