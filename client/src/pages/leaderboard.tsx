import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Trophy, Award, Zap, Bell, Check, X } from "lucide-react";
import { formatDuration } from "@/lib/timeUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface LeaderboardEntry {
  id: string;
  userId: string;
  weeklyMinutes: number;
  rank: number;
  user: {
    id: string;
    username: string;
    profileImageUrl: string | null;
    currentStreak: number;
  };
}

interface FriendRequest {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: string;
  createdAt: string;
  requester: {
    id: string;
    username: string;
    profileImageUrl: string | null;
  };
}



export default function LeaderboardPage() {
  const [showNotifications, setShowNotifications] = useState(false);
  const { toast } = useToast();
  
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard/weekly"],
  });

  const { data: currentUser } = useQuery({
    queryKey: ["/api/users/current"],
  });

  const { data: friendRequests } = useQuery<FriendRequest[]>({
    queryKey: ["/api/friends/requests"],
  });

  const acceptRequestMutation = useMutation({
    mutationFn: (requestId: string) =>
      apiRequest("POST", `/api/friends/${requestId}/accept`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      toast({ title: "Friend request accepted!", description: "You're now friends!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to accept friend request", variant: "destructive" });
    },
  });

  const declineRequestMutation = useMutation({
    mutationFn: (requestId: string) =>
      apiRequest("POST", `/api/friends/${requestId}/decline`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      toast({ title: "Friend request declined", description: "Request has been removed" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to decline friend request", variant: "destructive" });
    },
  });

  if (leaderboardLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-navy to-accent-blue text-white p-6 pb-8">
          <div className="animate-pulse">
            <div className="h-8 bg-white/20 rounded mb-2"></div>
            <div className="h-4 bg-white/20 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  const currentUserRank = leaderboard?.find(entry => entry.user.username === "current_user");


  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Trophy className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-orange-400" />;
      default:
        return <span className="text-gray-600 font-bold text-sm">{rank}</span>;
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-200";
      case 2:
        return "bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-200";
      case 3:
        return "bg-gradient-to-r from-orange-50 to-orange-100 border-2 border-orange-200";
      default:
        return "bg-white border border-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-navy to-accent-blue text-white p-6 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Weekly Leaderboard</h1>
          
          {/* Notification Bell */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNotifications(!showNotifications)}
              className="text-white hover:bg-white/10 relative"
              data-testid="button-notifications"
            >
              <Bell className="w-5 h-5" />
              {friendRequests && friendRequests.length > 0 && (
                <Badge 
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center p-0"
                  data-testid="notification-badge"
                >
                  {friendRequests.length}
                </Badge>
              )}
            </Button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50">
                <div className="p-4 border-b">
                  <h3 className="font-semibold text-gray-900">Friend Requests</h3>
                </div>
                
                <div className="max-h-64 overflow-y-auto">
                  {friendRequests && friendRequests.length > 0 ? (
                    friendRequests.map((request) => (
                      <div key={request.id} className="p-4 border-b last:border-b-0" data-testid={`friend-request-${request.requester.username}`}>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-accent-blue rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                              {request.requester.username[0].toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-900">
                              <span className="font-semibold">{request.requester.username}</span> wants to be friends
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button
                            size="sm"
                            onClick={() => acceptRequestMutation.mutate(request.id)}
                            disabled={acceptRequestMutation.isPending}
                            className="bg-green-500 hover:bg-green-600 text-white"
                            data-testid={`button-accept-${request.requester.username}`}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => declineRequestMutation.mutate(request.id)}
                            disabled={declineRequestMutation.isPending}
                            data-testid={`button-decline-${request.requester.username}`}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Decline
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-gray-500" data-testid="no-requests">
                      <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p>No friend requests</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="text-pastel-blue text-sm">
          Week of {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, {new Date().getFullYear()}
        </div>
      </div>

      {/* Current User Stats Banner */}
      {currentUserRank && (
        <div className="bg-white mx-4 -mt-4 rounded-xl shadow-lg p-4 mb-6 border border-pastel-blue">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-accent-blue to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                {currentUserRank.user.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-gray-900">You</div>
                <div className="text-sm text-gray-500">Rank #{currentUserRank.rank}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-navy" data-testid="user-weekly-minutes">
                {currentUserRank.weeklyMinutes}
              </div>
              <div className="text-sm text-gray-500">minutes</div>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard List */}
      <div className="px-4 space-y-3">
        {leaderboard?.slice(0, 10).map((entry) => (
          <Card key={entry.id} className={`p-4 ${getRankStyle(entry.rank)}`} data-testid={`leaderboard-entry-${entry.rank}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center">
                  {entry.rank <= 3 ? (
                    <div className={`w-8 h-8 ${entry.rank === 1 ? 'bg-yellow-400' : entry.rank === 2 ? 'bg-gray-400' : 'bg-orange-400'} rounded-full flex items-center justify-center`}>
                      <span className="text-white font-bold text-sm">{entry.rank}</span>
                    </div>
                  ) : (
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-gray-600 font-bold text-sm">{entry.rank}</span>
                    </div>
                  )}
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-accent-blue to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  {entry.user.username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className={`font-semibold ${entry.user.username === 'current_user' ? 'text-navy' : 'text-gray-900'}`}>
                    {entry.user.username === 'current_user' ? 'You' : entry.user.username.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </div>
                  <div className={`text-sm ${entry.user.username === 'current_user' ? 'text-accent-blue' : 'text-gray-500'}`}>
                    {entry.user.username === 'current_user' ? (
                      <><Zap className="w-3 h-3 inline mr-1" />Active now</>
                    ) : entry.user.currentStreak > 5 ? (
                      <>🔥 {entry.user.currentStreak} day streak</>
                    ) : (
                      `📚 Focus mode`
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-xl font-bold ${
                  entry.rank === 1 ? 'text-yellow-600' : 
                  entry.rank === 2 ? 'text-gray-600' : 
                  entry.rank === 3 ? 'text-orange-600' : 
                  'text-gray-700'
                }`} data-testid={`user-minutes-${entry.rank}`}>
                  {formatDuration(entry.weeklyMinutes)}
                </div>
                <div className="text-sm text-gray-500">this week</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mb-20"></div>
    </div>
  );
}
