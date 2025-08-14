import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Search, ChevronRight, Users } from "lucide-react";

interface User {
  id: string;
  username: string;
  currentStreak: number;
  profileImageUrl: string | null;
}

interface FriendRequest {
  id: string;
  requester: User;
}

export default function FriendsPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: friends, isLoading: friendsLoading } = useQuery<User[]>({
    queryKey: ["/api/friends"],
  });

  const { data: friendRequests } = useQuery<FriendRequest[]>({
    queryKey: ["/api/friends/requests"],
  });

  const { data: allUsers } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const acceptRequestMutation = useMutation({
    mutationFn: (requestId: string) =>
      apiRequest("POST", `/api/friends/${requestId}/accept`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      toast({ title: "Friend request accepted!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to accept request", variant: "destructive" });
    },
  });

  const declineRequestMutation = useMutation({
    mutationFn: (requestId: string) =>
      apiRequest("POST", `/api/friends/${requestId}/decline`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      toast({ title: "Friend request declined" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to decline request", variant: "destructive" });
    },
  });

  const sendRequestMutation = useMutation({
    mutationFn: (addresseeId: string) =>
      apiRequest("POST", "/api/friends/request", { addresseeId }),
    onSuccess: () => {
      toast({ title: "Friend request sent!" });
      setSearchQuery("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send request", variant: "destructive" });
    },
  });

  const getStatusColor = (username: string) => {
    // Simulate different online statuses
    const statusMap: Record<string, string> = {
      "sarah_m": "green", // studying
      "alex_k": "gray",   // offline  
      "emma_r": "yellow", // on break
    };
    return statusMap[username] || "gray";
  };

  const getStatusText = (username: string) => {
    const statusMap: Record<string, string> = {
      "sarah_m": "📚 Studying now • 47 min",
      "alex_k": "Last active 2 hours ago",
      "emma_r": "🎯 On break • 3 min left",
    };
    return statusMap[username] || "Offline";
  };

  const getUserInitial = (username: string) => {
    return username.charAt(0).toUpperCase();
  };

  const filteredUsers = allUsers?.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) &&
    user.username !== "current_user" &&
    !friends?.some(friend => friend.id === user.id)
  ) || [];

  if (friendsLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-navy to-accent-blue text-white p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-white/20 rounded mb-2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-navy to-accent-blue text-white p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Friends</h1>
          <div className="bg-white/20 rounded-full p-2">
            <UserPlus className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder="Search friends or add by username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white border border-gray-300 rounded-xl"
            data-testid="input-search-friends"
          />
        </div>

        {/* Search Results */}
        {searchQuery && (
          <div className="mt-4 space-y-2">
            {filteredUsers.length > 0 ? (
              filteredUsers.slice(0, 3).map((user) => (
                <Card key={user.id} className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-accent-blue to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        {getUserInitial(user.username)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">
                          {user.username.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </div>
                        <div className="text-sm text-gray-500">
                          {user.currentStreak} day streak
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => sendRequestMutation.mutate(user.id)}
                      disabled={sendRequestMutation.isPending}
                      data-testid={`button-add-friend-${user.username}`}
                    >
                      Add
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">
                No users found matching "{searchQuery}"
              </div>
            )}
          </div>
        )}
      </div>

      {/* Friend Requests */}
      {friendRequests && friendRequests.length > 0 && (
        <div className="px-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Friend Requests</h3>
          <div className="space-y-3">
            {friendRequests.map((request) => (
              <Card key={request.id} className="p-4" data-testid={`friend-request-${request.id}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-accent-blue to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {getUserInitial(request.requester.username)}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">
                        {request.requester.username.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </div>
                      <div className="text-sm text-gray-500">Wants to be friends</div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => acceptRequestMutation.mutate(request.id)}
                      disabled={acceptRequestMutation.isPending}
                      data-testid={`button-accept-${request.id}`}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => declineRequestMutation.mutate(request.id)}
                      disabled={declineRequestMutation.isPending}
                      data-testid={`button-decline-${request.id}`}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Friends List */}
      <div className="px-4">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
          <Users className="w-5 h-5 mr-2" />
          Your Friends ({friends?.length || 0})
        </h3>
        
        {friends && friends.length > 0 ? (
          <div className="space-y-3">
            {friends.map((friend) => (
              <Card key={friend.id} className="p-4" data-testid={`friend-${friend.username}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="w-12 h-12 bg-gradient-to-br from-accent-blue to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        {getUserInitial(friend.username)}
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full ${
                        getStatusColor(friend.username) === 'green' ? 'bg-green-400' :
                        getStatusColor(friend.username) === 'yellow' ? 'bg-yellow-400' : 'bg-gray-400'
                      }`}></div>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">
                        {friend.username.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </div>
                      <div className={`text-sm ${
                        getStatusColor(friend.username) === 'green' ? 'text-green-600' :
                        getStatusColor(friend.username) === 'yellow' ? 'text-yellow-600' : 'text-gray-500'
                      }`}>
                        {getStatusText(friend.username)}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" data-testid={`button-view-profile-${friend.username}`}>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h4 className="font-semibold text-gray-900 mb-2">No friends yet</h4>
            <p className="text-gray-500 text-sm mb-4">
              Search for friends above to start building your study network!
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
