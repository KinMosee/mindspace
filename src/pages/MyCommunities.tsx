import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ArrowLeft, Users, Plus, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import api, { Community } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export default function MyCommunities() {
  const navigate = useNavigate();
  const { user, token, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [myCommunities, setMyCommunities] = useState<Community[]>([]);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !token) {
      navigate("/auth");
    } else if (token) {
      fetchMyCommunities();
    }
  }, [token, authLoading, navigate]);

  const fetchMyCommunities = async () => {
    try {
      // Fetch all communities and filter by membership
      const communitiesRes = await api.getCommunities();
      setMyCommunities(communitiesRes);

      // Check membership for each community
      const joined = new Set<string>();
      for (const community of communitiesRes) {
        try {
          const membershipRes = await api.checkMembership(community._id);
          if (membershipRes.isMember) {
            joined.add(community._id);
          }
        } catch (error) {
          // Not a member
        }
      }
      setJoinedIds(joined);
    } catch (error) {
      console.error("Error fetching communities:", error);
      toast.error("Failed to load communities");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (communityId: string) => {
    try {
      await api.joinCommunity(communityId);
      setJoinedIds(new Set([...joinedIds, communityId]));
      toast.success("Joined community successfully");
    } catch (error) {
      toast.error("Failed to join community");
    }
  };

  const handleLeave = async (communityId: string) => {
    try {
      await api.leaveCommunity(communityId);
      const newJoined = new Set(joinedIds);
      newJoined.delete(communityId);
      setJoinedIds(newJoined);
      toast.success("Left community successfully");
    } catch (error) {
      toast.error("Failed to leave community");
    }
  };

  const myJoinedCommunities = myCommunities.filter((c) => joinedIds.has(c._id));
  const otherCommunities = myCommunities.filter((c) => !joinedIds.has(c._id));

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Heart className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading your communities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between px-4 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
          </div>
          <Link to="/community">
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Explore More
            </Button>
          </Link>
        </div>
      </header>

      <main className="p-4 lg:p-8">
        {/* My Communities */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">
            My Communities ({myJoinedCommunities.length})
          </h2>
          {myJoinedCommunities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myJoinedCommunities.map((community) => (
                <Link
                  key={community._id}
                  to={`/community/${community._id}`}
                  className="bg-card rounded-2xl border border-border shadow-card p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.preventDefault();
                        handleLeave(community._id);
                      }}
                    >
                      Leave
                    </Button>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {community.name}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {community.description || "Join the discussion"}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="w-3 h-3" />
                    {community.memberCount || 0} members
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-border p-8 text-center">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">
                You haven't joined any communities yet
              </p>
              <Link to="/community">
                <Button variant="default">
                  <Plus className="w-4 h-4 mr-2" />
                  Explore Communities
                </Button>
              </Link>
            </div>
          )}
        </motion.section>

        {/* Suggested Communities */}
        {otherCommunities.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Suggested Communities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {otherCommunities.map((community) => (
                <div
                  key={community._id}
                  className="bg-card rounded-2xl border border-border shadow-card p-6"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <Users className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleJoin(community._id)}
                    >
                      Join
                    </Button>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {community.name}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {community.description || "Join the discussion"}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="w-3 h-3" />
                    {community.memberCount || 0} members
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
}
