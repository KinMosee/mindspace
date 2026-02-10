import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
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
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  FileText,
  Search,
  Image,
  X,
} from "lucide-react";

interface ContentTabProps {
  blogCategories: string[];
}

export default function ContentTab({ blogCategories = [] }: ContentTabProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [content, setContent] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<Content | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    category: "",
    tags: "",
    coverImage: "",
    attachedImages: [] as string[],
    status: "draft" as "draft" | "published",
  });
  const [coverImagePreview, setCoverImagePreview] = useState<string>("");
  const [attachedImagesPreviews, setAttachedImagesPreviews] = useState<
    string[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachedImagesInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchContent();
  }, [filter, searchQuery]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const params: { status?: string; search?: string } = {};
      if (filter === "draft" || filter === "published") {
        params.status = filter;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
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
    try {
      const data = {
        ...formData,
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
    setEditingContent(item);
    setFormData({
      title: item.title,
      content: item.content,
      excerpt: item.excerpt || "",
      category: item.category,
      tags: item.tags.join(", "),
      coverImage: item.coverImage || "",
      attachedImages: item.attachedImages || [],
      status: item.status,
    });
    setCoverImagePreview(item.coverImage || "");
    setAttachedImagesPreviews(item.attachedImages || []);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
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
      attachedImages: [],
      status: "draft",
    });
    setCoverImagePreview("");
    setAttachedImagesPreviews([]);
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

  const handleAttachedImagesSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files;
    if (files) {
      const remainingSlots = 5 - formData.attachedImages.length;
      const filesToProcess = Math.min(files.length, remainingSlots);

      for (let i = 0; i < filesToProcess; i++) {
        const file = files[i];
        if (file.size > 5 * 1024 * 1024) {
          alert(`File "${file.name}" size must be less than 5MB`);
          continue;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          setFormData((prev) => ({
            ...prev,
            attachedImages: [...prev.attachedImages, base64],
          }));
          setAttachedImagesPreviews((prev) => [...prev, base64]);
        };
        reader.readAsDataURL(file);
      }
    }
    if (attachedImagesInputRef.current) {
      attachedImagesInputRef.current.value = "";
    }
  };

  const removeAttachedImage = (index: number) => {
    const newImages = formData.attachedImages.filter((_, i) => i !== index);
    const newPreviews = attachedImagesPreviews.filter((_, i) => i !== index);
    setFormData({ ...formData, attachedImages: newImages });
    setAttachedImagesPreviews(newPreviews);
  };

  const handleViewContent = (item: Content) => {
    navigate(`/content/${item._id}`);
  };

  const filteredContent = content;

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
        <p className="text-muted-foreground mt-4">Loading content...</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold text-foreground">Content</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[140px] sm:w-[150px]">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Content</SelectItem>
                <SelectItem value="draft">Drafts</SelectItem>
                <SelectItem value="published">Published</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={openCreateDialog} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Create
            </Button>
          </div>
        </div>
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search content by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Content List */}
      <div className="p-4">
        {filteredContent.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No content found. Create your first content!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredContent.map((item) => (
              <div
                key={item._id}
                className="flex flex-col sm:flex-row justify-between items-start gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors border border-border/50 cursor-pointer"
                onClick={() => handleViewContent(item)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-medium text-foreground truncate">
                      {item.title}
                    </h3>
                    <Badge
                      variant={
                        item.status === "published" ? "default" : "secondary"
                      }
                      className="text-xs shrink-0"
                    >
                      {item.status}
                    </Badge>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {item.category}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                    {item.excerpt || item.content?.slice(0, 100)}...
                  </p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {item.views} views
                    </span>
                    <span>By {item.authorName || "Admin"}</span>
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div
                  className="flex items-center gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(item)}
                    className="shrink-0"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(item._id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  {item.status === "draft" && (
                    <Button
                      size="sm"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await api.updateContent(item._id, {
                          status: "published",
                        });
                        fetchContent();
                      }}
                      className="shrink-0"
                    >
                      Publish
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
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

            {/* Attached Images */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Attached Images (Max 5)
              </label>
              <div className="border-2 border-dashed border-border rounded-lg p-4">
                {attachedImagesPreviews.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {attachedImagesPreviews.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img}
                          alt={`Attached ${index + 1}`}
                          className="h-20 w-full rounded-lg object-cover"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-1 right-1 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeAttachedImage(index)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : null}
                {formData.attachedImages.length < 5 ? (
                  <div
                    className="cursor-pointer py-3 text-center"
                    onClick={() => attachedImagesInputRef.current?.click()}
                  >
                    <Image className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Click to add images
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Max 5MB each, PNG/JPG/WEBP
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">
                    Maximum 5 images reached
                  </p>
                )}
                <input
                  ref={attachedImagesInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAttachedImagesSelect}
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
                    {blogCategories.length > 0 ? (
                      blogCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))
                    ) : (
                      <>
                        <SelectItem value="Blog">Blog</SelectItem>
                        <SelectItem value="Guide">Guide</SelectItem>
                        <SelectItem value="News">News</SelectItem>
                        <SelectItem value="Tips">Tips</SelectItem>
                        <SelectItem value="Resources">Resources</SelectItem>
                      </>
                    )}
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
