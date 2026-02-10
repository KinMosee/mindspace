import { useState, useEffect } from "react";
import { Star, User, MessageSquare, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { api, Review } from "@/lib/api";

interface TherapistReviewsProps {
  therapistId: string;
}

export function TherapistReviews({ therapistId }: TherapistReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  useEffect(() => {
    fetchReviews();
    fetchAverageRating();
  }, [therapistId]);

  const fetchReviews = async () => {
    try {
      const data = await api.getTherapistReviews(therapistId);
      setReviews(data);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAverageRating = async () => {
    try {
      const data = await api.getTherapistAverageRating(therapistId);
      setAverageRating(data.averageRating);
      setTotalReviews(data.totalReviews);
    } catch (error) {
      console.error("Error fetching average rating:", error);
    }
  };

  const renderStars = (rating: number, size: "sm" | "md" = "sm") => {
    const starSize = size === "md" ? "w-5 h-5" : "w-4 h-4";
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`${starSize} ${
          i < Math.round(rating)
            ? "fill-warning text-warning"
            : "text-muted-foreground/30"
        }`}
      />
    ));
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-muted/30 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-primary" />
            </div>
            <span>Reviews</span>
          </CardTitle>
          {totalReviews > 0 && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {renderStars(averageRating, "md")}
              </div>
              <div className="flex items-center gap-1">
                <span className="text-2xl font-bold">
                  {averageRating.toFixed(1)}
                </span>
                <span className="text-sm text-muted-foreground">/ 5</span>
              </div>
            </div>
          )}
        </div>
        {totalReviews > 0 && (
          <p className="text-sm text-muted-foreground mt-2">
            Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
          </p>
        )}
      </CardHeader>
      <CardContent className="p-0">
        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <MessageSquare className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No Reviews Yet
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Check back later for client reviews and feedback on your sessions.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {reviews.map((review) => {
              const userName =
                typeof review.userId === "object"
                  ? review.userId.fullName || "Anonymous"
                  : "Anonymous";
              const userInitial = userName[0]?.toUpperCase() || "A";
              const userAvatar =
                typeof review.userId === "object"
                  ? (review.userId as any).avatarUrl
                  : null;

              return (
                <div
                  key={review._id}
                  className="p-4 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <Avatar className="w-12 h-12 border-2 border-border">
                      {userAvatar && (
                        <img
                          src={userAvatar}
                          alt={userName}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <AvatarFallback className="bg-primary/10 text-primary font-medium">
                        {userInitial}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {userName}
                          </span>
                          <div className="flex items-center gap-1">
                            {renderStars(review.rating)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                          <Clock className="w-3 h-3" />
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-muted-foreground text-sm mt-2 leading-relaxed">
                          {review.comment}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
