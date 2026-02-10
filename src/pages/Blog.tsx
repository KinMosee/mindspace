import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Calendar, Clock, ArrowRight, Tag, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link, useNavigate } from "react-router-dom";
import api, { Content } from "@/lib/api";

export default function Blog() {
  const navigate = useNavigate();
  const [content, setContent] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchPublishedContent();
  }, [selectedCategory, searchQuery]);

  const fetchPublishedContent = async () => {
    try {
      setLoading(true);
      const params: { status: string; category?: string; search?: string } = {
        status: "published",
      };
      if (selectedCategory !== "All") {
        params.category = selectedCategory;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      const data = await api.getContent(params);
      setContent(data);

      // Extract unique categories
      const uniqueCategories = [...new Set(data.map((c) => c.category))];
      setCategories(["All", ...uniqueCategories]);
    } catch (error) {
      console.error("Error fetching content:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewContent = (item: Content) => {
    navigate(`/content/${item._id}`);
  };

  // Fallback placeholder images based on category
  const getPlaceholderImage = (category: string) => {
    const colors: Record<string, string> = {
      Blog: "from-blue-500/20 to-blue-600/20",
      Guide: "from-green-500/20 to-green-600/20",
      News: "from-red-500/20 to-red-600/20",
      Tips: "from-yellow-500/20 to-yellow-600/20",
      Resources: "from-purple-500/20 to-purple-600/20",
      Anxiety: "from-orange-500/20 to-orange-600/20",
      Mindfulness: "from-teal-500/20 to-teal-600/20",
      Relationships: "from-pink-500/20 to-pink-600/20",
      default: "from-primary/20 to-accent/20",
    };
    return colors[category] || colors.default;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto text-center"
            >
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Blog & Resources
              </h1>
              <p className="text-lg text-muted-foreground">
                Expert insights, practical advice, and helpful resources for
                your mental wellness journey.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Search */}
        <section className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {/* Blog Grid */}
        <section className="container mx-auto px-4 py-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="bg-card rounded-2xl border border-border shadow-card overflow-hidden animate-pulse"
                >
                  <div className="aspect-video bg-muted" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : content.length === 0 ? (
            <div className="text-center py-16">
              <Tag className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No content found
              </h3>
              <p className="text-muted-foreground">
                Check back later for new articles and resources.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {content.map((item, index) => (
                <motion.article
                  key={item._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleViewContent(item)}
                  className="group bg-card rounded-2xl border border-border shadow-card overflow-hidden hover:shadow-elevated transition-all duration-300 cursor-pointer"
                >
                  {/* Cover Image */}
                  <div
                    className={`aspect-video relative overflow-hidden bg-gradient-to-br ${getPlaceholderImage(
                      item.category,
                    )}`}
                  >
                    {item.coverImage ? (
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-background/50 flex items-center justify-center">
                          <Tag className="w-8 h-8 text-muted-foreground" />
                        </div>
                      </div>
                    )}
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-background/90 backdrop-blur-sm text-foreground">
                        {item.category}
                      </Badge>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h2 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </h2>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {item.excerpt || item.content?.slice(0, 100)}...
                    </p>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {item.authorName || "Admin"}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary p-0 h-auto"
                      >
                        Read More
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>

        {/* Load More Button (for future pagination) */}
        {!loading && content.length > 0 && (
          <div className="text-center mt-8">
            <Button variant="outline" size="lg" onClick={fetchPublishedContent}>
              Load More Articles
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
