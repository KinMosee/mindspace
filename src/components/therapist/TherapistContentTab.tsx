import { useState, useEffect, useRef } from "react";
import api, { Content } from "../../lib/api";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Badge } from "../ui/badge";
import { Plus, Edit, Trash2, Image, X } from "lucide-react";

export default function TherapistContentTab() {
  const { user } = useAuth();
  const [content, setContent] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<Content | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [coverImagePreview, setCoverImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    category: "",
    tags: "",
    coverImage: "",
    image: "",
    status: "draft" as "draft" | "published",
  });

  useEffect(() => {
    if (user) {
      fetchContent();
    }
  }, [user, filter]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const params: { status?: string; authorId?: string } = {};
      if (filter === "draft" || filter === "published") {
        params.status = filter;
      }
      // Filter by current user (therapist)
      params.authorId = user._id;
      const data = await api.getContent(params);
      setContent(data);
    } catch (error) {
      console.error("Error fetching content:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const data = {
        ...formData,
        authorId: user._id,
        authorName: user.fullName || user.email,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      if (editingContent) {
        await api.updateContent(editingContent._id, data);
      } else {
        await api.createContent(data);
      }

      setIsDialogOpen(false);
      setEditingContent(null);
      resetForm();
      fetchContent();
    } catch (error) {
      console.error("Error saving content:", error);
    }
  };

  const handleEdit = (item: Content) => {
    // Only allow editing own content
    if (item.authorId !== user._id) {
      alert("You can only edit your own content");
      return;
    }
    setEditingContent(item);
    setFormData({
      title: item.title,
      content: item.content,
      excerpt: item.excerpt || "",
      category: item.category,
      tags: item.tags.join(", "),
      coverImage: item.coverImage || "",
      image: item.image || "",
      status: item.status,
    });
    setCoverImagePreview(item.coverImage || "");
    setImagePreview(item.image || "");
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    const item = content.find((c) => c._id === id);
    // Only allow deleting own content
    if (item && item.authorId !== user._id) {
      alert("You can only delete your own content");
      return;
    }

    if (!confirm("Are you sure you want to delete this content?")) return;
    try {
      await api.deleteContent(id);
      fetchContent();
    } catch (error) {
      console.error("Error deleting content:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      excerpt: "",
      category: "",
      tags: "",
      coverImage: "",
      image: "",
      status: "draft",
    });
    setCoverImagePreview("");
    setImagePreview("");
  };

  const openCreateDialog = () => {
    setEditingContent(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setFormData({ ...formData, coverImage: base64 });
        setCoverImagePreview(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeCoverImage = () => {
    setFormData({ ...formData, coverImage: "" });
    setCoverImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setFormData({ ...formData, image: base64 });
        setImagePreview(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData({ ...formData, image: "" });
    setImagePreview("");
    if (imageFileInputRef.current) {
      imageFileInputRef.current.value = "";
    }
  };

  // Filter content to only show own content
  const ownContent = content.filter((item) => item.authorId === user._id);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Content</h2>
        <div className="flex gap-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Content</SelectItem>
              <SelectItem value="draft">Drafts</SelectItem>
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={openCreateDialog}>
            <Plus className="w-4 h-4 mr-2" />
            Create Content
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : ownContent.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No content found. Create your first content!
        </div>
      ) : (
        <div className="grid gap-4">
          {ownContent.map((item) => (
            <div
              key={item._id}
              className="border rounded-lg p-4 space-y-2 bg-white"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{item.title}</h3>
                  <p className="text-sm text-gray-500">
                    By {item.authorName} •{" "}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      item.status === "published" ? "default" : "secondary"
                    }
                  >
                    {item.status}
                  </Badge>
                  <Badge variant="outline">{item.category}</Badge>
                  <span className="text-sm text-gray-500">
                    {item.views} views
                  </span>
                </div>
              </div>
              {item.excerpt && <p className="text-gray-600">{item.excerpt}</p>}
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(item)}
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(item._id)}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
                {item.status === "draft" && (
                  <Button
                    size="sm"
                    onClick={async () => {
                      await api.updateContent(item._id, {
                        status: "published",
                      });
                      fetchContent();
                    }}
                  >
                    Publish
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95%] max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingContent ? "Edit Content" : "Create Content"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Cover Image */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Cover Image
              </label>
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                {coverImagePreview ? (
                  <div className="relative">
                    <img
                      src={coverImagePreview}
                      alt="Cover preview"
                      className="max-h-48 mx-auto rounded-lg object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 w-7 h-7"
                      onClick={removeCoverImage}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    className="cursor-pointer py-4"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Image className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload cover image
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Max 5MB, PNG/JPG/WEBP
                    </p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Enter content title"
                required
              />
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-sm font-medium mb-1">Excerpt</label>
              <Textarea
                value={formData.excerpt}
                onChange={(e) =>
                  setFormData({ ...formData, excerpt: e.target.value })
                }
                placeholder="Brief description (shown in previews)"
                rows={3}
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium mb-1">Content</label>
              <Textarea
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
                placeholder="Write your content here..."
                required
                rows={10}
              />
            </div>

            {/* Image Attachment */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Image Attachment
              </label>
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Attachment preview"
                      className="max-h-40 mx-auto rounded-lg object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 w-7 h-7"
                      onClick={removeImage}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    className="cursor-pointer py-4"
                    onClick={() => imageFileInputRef.current?.click()}
                  >
                    <Image className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Click to attach an image
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Max 5MB, PNG/JPG/WEBP
                    </p>
                  </div>
                )}
                <input
                  ref={imageFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileSelect}
                  className="hidden"
                />
              </div>
            </div>

            {/* Category and Tags */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Category
                </label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Blog">Blog</SelectItem>
                    <SelectItem value="Guide">Guide</SelectItem>
                    <SelectItem value="News">News</SelectItem>
                    <SelectItem value="Tips">Tips</SelectItem>
                    <SelectItem value="Resources">Resources</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tags</label>
                <Input
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData({ ...formData, tags: e.target.value })
                  }
                  placeholder="tag1, tag2"
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <Select
                value={formData.status}
                onValueChange={(value: "draft" | "published") =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingContent ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
