import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Zap, BookOpen, Trophy, Target, Calendar } from "lucide-react";
import { formatDuration } from "@/lib/timeUtils";

interface User {
  id: string;
  username: string;
  level: number;
  totalMinutes: number;
  currentStreak: number;
  maxStreak: number;
}

interface StudySession {
  id: string;
  timerType: string;
  durationMinutes: number;
  subject: string | null;
  completedAt: string | null;
  startedAt: string;
}

export default function ProfilePage() {
  const { data: currentUser, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/users/current"],
  });

  const { data: sessions } = useQuery<StudySession[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: leaderboard } = useQuery({
    queryKey: ["/api/leaderboard/weekly"],
  });

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-navy to-accent-blue text-white p-6">
          <div className="animate-pulse">
            <div className="h-16 w-16 bg-white/20 rounded-full mb-4"></div>
            <div className="h-8 bg-white/20 rounded mb-2"></div>
            <div className="h-4 bg-white/20 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) return null;

  const recentSessions = sessions?.slice(0, 5) || [];
  const currentUserRank = Array.isArray(leaderboard) ? leaderboard.find((entry: any) => entry.user.username === "current_user")?.rank || 0 : 0;

  const stats = {
    totalHours: Math.floor(currentUser.totalMinutes / 60),
    totalSessions: sessions?.length || 0,
    avgSession: sessions?.length ? Math.round(currentUser.totalMinutes / sessions.length) : 0,
    favoriteTimer: "Pomodoro" // Could be calculated from actual data
  };

  const getTimerColor = (timerType: string) => {
    switch (timerType) {
      case "pomodoro": return "text-red-600";
      case "countdown": return "text-green-600";
      case "stopwatch": return "text-blue-600";
      default: return "text-gray-600";
    }
  };

  const getTimerIcon = (timerType: string) => {
    switch (timerType) {
      case "pomodoro": return "🍅";
      case "countdown": return "⏱️";
      case "stopwatch": return "⏱️";
      default: return "📚";
    }
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays === 0) {
      if (diffHours === 0) return "Just now";
      return `${diffHours}h ago`;
    } else if (diffDays === 1) {
      return "Yesterday";
    } else {
      return `${diffDays} days ago`;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-navy to-accent-blue text-white p-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center text-2xl font-bold border-4 border-white/30">
            {currentUser.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">Your Profile</h1>
            <p className="text-pastel-blue">Level {currentUser.level} Study Master</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-accent-blue to-blue-600 text-white p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold" data-testid="stat-total-hours">{stats.totalHours}</div>
            <div className="text-sm opacity-75">Total Hours</div>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold" data-testid="stat-streak">{currentUser.currentStreak}</div>
            <div className="text-sm opacity-75">Day Streak</div>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-4">
            <div className="flex items-center space-x-2 mb-2">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold" data-testid="stat-sessions">{stats.totalSessions}</div>
            <div className="text-sm opacity-75">Sessions</div>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold" data-testid="stat-rank">#{currentUserRank}</div>
            <div className="text-sm opacity-75">Weekly Rank</div>
          </Card>
        </div>

        {/* Study Patterns */}
        <Card className="p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Study Patterns
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Average session</span>
              <span className="font-semibold" data-testid="stat-avg-session">{formatDuration(stats.avgSession)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Most productive time</span>
              <span className="font-semibold">2:00 PM - 4:00 PM</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Favorite timer</span>
              <span className="font-semibold">{stats.favoriteTimer}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Best streak</span>
              <span className="font-semibold" data-testid="stat-max-streak">{currentUser.maxStreak} days</span>
            </div>
          </div>
        </Card>

        {/* Recent Sessions */}
        <Card className="p-4 mb-20">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Recent Sessions
          </h3>
          
          {recentSessions.length > 0 ? (
            <div className="space-y-3">
              {recentSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0" data-testid={`session-${session.id}`}>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-accent-blue rounded-full flex items-center justify-center text-sm">
                      {getTimerIcon(session.timerType)}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {session.subject || `${session.timerType.charAt(0).toUpperCase() + session.timerType.slice(1)} Study`}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatRelativeTime(session.completedAt || session.startedAt)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900" data-testid={`session-duration-${session.id}`}>
                      {session.durationMinutes} min
                    </div>
                    <div className={`text-sm capitalize ${getTimerColor(session.timerType)}`}>
                      {session.timerType}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h4 className="font-semibold text-gray-900 mb-2">No sessions yet</h4>
              <p className="text-gray-500 text-sm">
                Start your first study session to see your progress here!
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
