import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  Users,
  MessageCircle,
  Search,
  Plus,
  ArrowRight,
  Lock,
  Globe,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api, { Community as CommunityType } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const categories = [
  "All",
  "Mental Health",
  "Wellness",
  "Parenting",
  "Career",
  "Relationships",
];

export default function Community() {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const [communities, setCommunities] = useState<CommunityType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    fetchCommunities();
  }, []);

  const fetchCommunities = async () => {
    try {
      const data = await api.getCommunities();
      // Get member counts for each community
      const communitiesWithCounts = await Promise.all(
        data.map(async (community) => {
          try {
            const result = await api.getMemberCount(community._id);
            return { ...community, memberCount: result.count };
          } catch {
            return { ...community, memberCount: 0 };
          }
        }),
      );
      setCommunities(communitiesWithCounts);
    } catch (error) {
      console.error("Error fetching communities:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCommunity = async (communityId: string) => {
    if (!user) {
      toast.error("Please sign up to join communities");
      navigate("/auth?mode=signup");
      return;
    }

    try {
      // Check membership
      const membership = await api.checkMembership(communityId);

      if (membership.isMember) {
        // Already a member, go to chat
        navigate(`/community/${communityId}`);
        return;
      }

      // Join the community
      await api.joinCommunity(communityId);
      toast.success("Welcome to the community!");
      navigate(`/community/${communityId}`);
    } catch (error) {
      console.error("Error joining community:", error);
      toast.error("Failed to join community");
    }
  };

  const filteredCommunities = communities.filter((community) => {
    const matchesSearch =
      community.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (community.description
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ??
        false);
    const matchesCategory =
      selectedCategory === "All" || community.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
                Join Our Communities
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Connect with others who understand. Share experiences, find
                support, and grow together.
              </p>
              <div className="relative max-w-md mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search communities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 bg-background border-border"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Categories & Create */}
        <section className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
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
            {(role === "admin" || role === "therapist") && (
              <Button variant="default">
                <Plus className="w-4 h-4 mr-2" />
                Create Community
              </Button>
            )}
          </div>
        </section>

        {/* Communities Grid */}
        <section className="container mx-auto px-4 py-8">
          {loading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
              <p className="text-muted-foreground mt-4">
                Loading communities...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCommunities.map((community, index) => (
                <motion.div
                  key={community._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-2xl border border-border shadow-card p-6 hover:shadow-elevated transition-all duration-300 group"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center">
                        <Users className="w-6 h-6 text-primary-foreground" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                            {community.name}
                          </h3>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {community.category}
                        </span>
                      </div>
                    </div>
                    {community.isPublic ? (
                      <Globe className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Lock className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {community.description ||
                      "A supportive community for sharing and growing together."}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {(community as any).memberCount?.toLocaleString() ||
                        0}{" "}
                      members
                    </span>
                  </div>

                  {/* Action */}
                  <Button
                    variant="soft"
                    className="w-full"
                    onClick={() => handleJoinCommunity(community._id)}
                  >
                    {user ? (
                      <>
                        Join & Chat
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    ) : (
                      "Sign up to Join"
                    )}
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Empty State */}
        {!loading && filteredCommunities.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No communities found
            </h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or filters
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
