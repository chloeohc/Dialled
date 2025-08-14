import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Crown, Trophy, Award, Target, Zap } from "lucide-react";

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

interface Challenge {
  id: string;
  title: string;
  description: string;
  progress: number;
  total: number;
  color: string;
}

export default function LeaderboardPage() {
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard/weekly"],
  });

  const { data: currentUser } = useQuery({
    queryKey: ["/api/users/current"],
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
  const challenges: Challenge[] = [
    {
      id: "1",
      title: "Study Streak Master",
      description: "Study 5 days in a row",
      progress: 4,
      total: 5,
      color: "green"
    },
    {
      id: "2", 
      title: "Deep Focus",
      description: "Complete 3 hour-long sessions",
      progress: 1,
      total: 3,
      color: "purple"
    }
  ];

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
          <div className="bg-white/20 rounded-full p-2">
            <Trophy className="w-6 h-6 text-yellow-300" />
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
                  {entry.weeklyMinutes.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">minutes</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Weekly Goals Section */}
      <div className="px-4 mt-8 mb-20">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">This Week's Challenges</h3>
        <div className="space-y-3">
          {challenges.map((challenge) => (
            <Card key={challenge.id} className={`p-4 ${
              challenge.color === 'green' 
                ? 'bg-gradient-to-r from-green-50 to-green-100 border border-green-200' 
                : 'bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200'
            }`} data-testid={`challenge-${challenge.id}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {challenge.color === 'green' ? (
                    <Target className="w-5 h-5 text-green-600" />
                  ) : (
                    <Zap className="w-5 h-5 text-purple-600" />
                  )}
                  <div>
                    <div className={`font-medium ${challenge.color === 'green' ? 'text-green-800' : 'text-purple-800'}`}>
                      {challenge.title}
                    </div>
                    <div className={`text-sm ${challenge.color === 'green' ? 'text-green-600' : 'text-purple-600'}`}>
                      {challenge.description}
                    </div>
                  </div>
                </div>
                <div className={`${challenge.color === 'green' ? 'bg-green-500' : 'bg-purple-500'} text-white px-3 py-1 rounded-full text-sm font-medium`} data-testid={`challenge-progress-${challenge.id}`}>
                  {challenge.progress}/{challenge.total}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
