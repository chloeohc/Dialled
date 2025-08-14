import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/Navigation";
import LeaderboardPage from "@/pages/leaderboard";
import StudySessionPage from "@/pages/study-session";
import FriendsPage from "@/pages/friends";
import ProfilePage from "@/pages/profile";
import SessionEndPage from "@/pages/session-end";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LeaderboardPage} />
      <Route path="/leaderboard" component={LeaderboardPage} />
      <Route path="/study" component={StudySessionPage} />
      <Route path="/friends" component={FriendsPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/session-end/:sessionId" component={SessionEndPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="max-w-md mx-auto bg-white min-h-screen relative">
          <Router />
          <Navigation />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
