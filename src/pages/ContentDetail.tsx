import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  User,
  Eye,
  Tag,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import api, { Content } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export default function ContentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
  }, [id]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const data = await api.getContentById(id!);
      setContent(data);
    } catch (error) {
      console.error("Error fetching content:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <span className="text-primary-foreground font-semibold">M</span>
          </div>
          <p className="text-muted-foreground">Loading content...</p>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
            <span className="text-muted-foreground">404</span>
          </div>
          <p className="text-muted-foreground mb-4">Content not found</p>
          <Button onClick={() => navigate(-1)} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const isAdmin = role === "admin";

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <div className="border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Button
            onClick={() =>
              navigate(isAdmin ? "/admin-dashboard?tab=content" : "/blog")
            }
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </div>

      {/* Content */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cover Image */}
        {content.coverImage && (
          <div className="mb-8">
            <img
              src={content.coverImage}
              alt={content.title}
              className="w-full h-64 sm:h-80 md:h-96 object-cover rounded-2xl shadow-lg"
            />
          </div>
        )}

        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <Badge
              variant={content.status === "published" ? "default" : "secondary"}
            >
              {content.status}
            </Badge>
            <Badge variant="outline">{content.category}</Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            {content.title}
          </h1>

          {content.excerpt && (
            <p className="text-lg text-muted-foreground mb-4">
              {content.excerpt}
            </p>
          )}

          {/* Meta Info */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground flex-wrap">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{content.authorName || "Admin"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{new Date(content.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              <span>{content.views} views</span>
            </div>
          </div>

          {/* Tags */}
          {content.tags && content.tags.length > 0 && (
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <Tag className="w-4 h-4 text-muted-foreground" />
              {content.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </header>

        {/* Divider */}
        <hr className="border-border mb-8" />

        {/* Content Body */}
        <div className="prose prose-lg max-w-none">
          <div className="whitespace-pre-wrap text-foreground">
            {content.content}
          </div>
        </div>

        {/* Attached Images */}
        {content.attachedImages && content.attachedImages.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              Attached Images
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {content.attachedImages.map((img, index) => (
                <div
                  key={index}
                  className="relative group rounded-xl overflow-hidden border border-border"
                >
                  <img
                    src={img}
                    alt={`Attached image ${index + 1}`}
                    className="w-full h-40 object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Actions for Admin */}
        {isAdmin && (
          <div className="mt-12 pt-8 border-t border-border flex gap-4">
            <Button
              onClick={() =>
                navigate(`/admin-dashboard?tab=content&edit=${content._id}`)
              }
              variant="outline"
            >
              Edit Content
            </Button>
            {content.status === "draft" && (
              <Button
                onClick={async () => {
                  await api.updateContent(content!._id, {
                    status: "published",
                  });
                  fetchContent();
                }}
              >
                Publish
              </Button>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
