import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import TimerComponent from "@/components/Timer";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Clock, Plus, Timer } from "lucide-react";

interface StudySession {
  id: string;
  timerType: string;
  durationMinutes: number;
  isActive: boolean;
  startedAt: string;
  isPaused?: boolean;
  pausedAt?: string | null;
}

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

const TIMER_TYPES = [
  {
    type: "stopwatch",
    title: "Stopwatch",
    description: "Open-ended study session",
    icon: Timer,
    color: "bg-accent-blue"
  },
  {
    type: "countdown",
    title: "Countdown Timer", 
    description: "Set a specific study duration",
    icon: Clock,
    color: "bg-green-500"
  },
  {
    type: "pomodoro",
    title: "Pomodoro",
    description: "25min work + 5min break cycles",
    icon: Timer,
    color: "bg-red-500"
  }
];

export default function StudySessionPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedTimer, setSelectedTimer] = useState<string>("pomodoro");
  const [customMinutes, setCustomMinutes] = useState<number>(25);
  const [todos, setTodos] = useState<TodoItem[]>([
    { id: "1", text: "Review calculus derivatives", completed: false },
    { id: "2", text: "Read Chapter 12 - Economics", completed: true },
    { id: "3", text: "Practice Spanish vocabulary", completed: false }
  ]);
  const [newTodo, setNewTodo] = useState("");

  const { data: activeSession, refetch: refetchActiveSession } = useQuery<StudySession>({
    queryKey: ["/api/sessions/active"],
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't cache the result (cacheTime is deprecated, use gcTime)
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  const startSessionMutation = useMutation({
    mutationFn: (data: { timerType: string; durationMinutes: number }) =>
      apiRequest("POST", "/api/sessions", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      toast({ title: "Study session started!", description: "Focus time begins now." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start session", variant: "destructive" });
    },
  });

  const pauseSessionMutation = useMutation({
    mutationFn: (sessionId: string) =>
      apiRequest("POST", `/api/sessions/${sessionId}/pause`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      toast({ title: "Session paused", description: "Take a break!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to pause session", variant: "destructive" });
    },
  });

  const resumeSessionMutation = useMutation({
    mutationFn: (sessionId: string) =>
      apiRequest("POST", `/api/sessions/${sessionId}/resume`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      toast({ title: "Session resumed", description: "Back to studying!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to resume session", variant: "destructive" });
    },
  });

  const completeSessionMutation = useMutation({
    mutationFn: (sessionId: string) =>
      apiRequest("POST", `/api/sessions/${sessionId}/complete`, {}),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/active"] });
      // The API returns the session object directly
      const sessionId = data?.id || activeSession?.id;
      if (sessionId) {
        setLocation(`/session-end/${sessionId}`);
      } else {
        toast({ title: "Session completed", description: "Redirecting to study..." });
        // Force immediate refetch to ensure UI updates
        refetchActiveSession();
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete session", variant: "destructive" });
    },
  });

  const handleStartSession = () => {
    const durationMinutes = selectedTimer === "pomodoro" ? 25 : 
                           selectedTimer === "countdown" ? customMinutes : 0;
    
    startSessionMutation.mutate({
      timerType: selectedTimer,
      durationMinutes
    });
  };

  const handlePauseResume = () => {
    if (activeSession) {
      if (activeSession.isPaused) {
        resumeSessionMutation.mutate(activeSession.id);
      } else {
        pauseSessionMutation.mutate(activeSession.id);
      }
    }
  };

  const handleCompleteSession = () => {
    if (activeSession) {
      completeSessionMutation.mutate(activeSession.id);
    }
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const addTodo = () => {
    if (newTodo.trim()) {
      setTodos([...todos, {
        id: Date.now().toString(),
        text: newTodo.trim(),
        completed: false
      }]);
      setNewTodo("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addTodo();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-navy to-accent-blue text-white p-6">
        <h1 className="text-2xl font-bold mb-2">Study Session</h1>
        <p className="text-pastel-blue text-sm">Choose your focus method</p>
      </div>

      <div className="p-6 space-y-6">
        {!activeSession || !activeSession.isActive ? (
          <>
            {/* Timer Type Selection */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Select Timer Type</h3>
              <div className="grid grid-cols-1 gap-4">
                {TIMER_TYPES.map((timer) => {
                  const IconComponent = timer.icon;
                  return (
                    <Card
                      key={timer.type}
                      className={`p-4 cursor-pointer transition-colors ${
                        selectedTimer === timer.type
                          ? "border-2 border-accent-blue"
                          : "border-2 border-gray-200 hover:border-accent-blue"
                      }`}
                      onClick={() => setSelectedTimer(timer.type)}
                      data-testid={`timer-option-${timer.type}`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 ${timer.color} rounded-full flex items-center justify-center`}>
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{timer.title}</h4>
                          <p className="text-sm text-gray-500">{timer.description}</p>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>

              {/* Custom Duration Input for Countdown Timer */}
              {selectedTimer === "countdown" && (
                <Card className="p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Set Duration</h4>
                  <div className="flex items-center gap-4">
                    <Input
                      type="number"
                      min="1"
                      max="300"
                      value={customMinutes}
                      onChange={(e) => setCustomMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-20 text-center"
                      data-testid="input-countdown-minutes"
                    />
                    <span className="text-gray-600">minutes</span>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCustomMinutes(15)}
                        className={customMinutes === 15 ? "bg-accent-blue text-white" : ""}
                        data-testid="button-15min"
                      >
                        15min
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCustomMinutes(30)}
                        className={customMinutes === 30 ? "bg-accent-blue text-white" : ""}
                        data-testid="button-30min"
                      >
                        30min
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCustomMinutes(60)}
                        className={customMinutes === 60 ? "bg-accent-blue text-white" : ""}
                        data-testid="button-60min"
                      >
                        60min
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              <Button
                onClick={handleStartSession}
                disabled={startSessionMutation.isPending}
                className="w-full bg-gradient-to-r from-navy to-accent-blue"
                data-testid="button-start-session"
              >
                {startSessionMutation.isPending ? "Starting..." : "Start Session"}
              </Button>
            </div>
          </>
        ) : (
          /* Active Timer Display */
          <Card className="bg-gradient-to-br from-navy to-accent-blue rounded-2xl p-8 text-center text-white">
            <div className="mb-4">
              <div className="text-sm opacity-75 mb-2 capitalize">
                {activeSession.timerType} Session
              </div>
              <TimerComponent 
                startTime={new Date(activeSession.startedAt)}
                duration={activeSession.durationMinutes}
                timerType={activeSession.timerType as "stopwatch" | "countdown" | "pomodoro"}
                isPaused={activeSession.isPaused}
                pausedAt={activeSession.pausedAt ? new Date(activeSession.pausedAt) : null}
                isCompleted={!activeSession.isActive}
                completedAt={activeSession.completedAt ? new Date(activeSession.completedAt) : null}
              />
              <div className="text-sm opacity-75 mt-2">
                {activeSession.isPaused ? "Paused" : "Focus Time"}
              </div>
            </div>
            
            <div className="flex justify-center space-x-4 mt-6">
              <Button
                variant="secondary"
                size="lg"
                className="bg-white/20 hover:bg-white/30 rounded-full"
                onClick={handlePauseResume}
                disabled={pauseSessionMutation.isPending || resumeSessionMutation.isPending}
                data-testid="button-pause-resume-timer"
              >
                <span className="sr-only">{activeSession.isPaused ? 'Resume' : 'Pause'}</span>
                {activeSession.isPaused ? '▶️' : '⏸️'}
              </Button>
              <Button
                variant="destructive"
                size="lg"
                className="bg-red-500 hover:bg-red-600 rounded-full"
                onClick={handleCompleteSession}
                disabled={completeSessionMutation.isPending}
                data-testid="button-end-session"
              >
                <span className="sr-only">End Session</span>
                End Session
              </Button>
            </div>
          </Card>
        )}

        {/* Study Notes Section */}
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Today's Study Plan</h3>
          <div className="space-y-3">
            {todos.map((todo) => (
              <div key={todo.id} className="flex items-center space-x-3" data-testid={`todo-item-${todo.id}`}>
                <Checkbox
                  checked={todo.completed}
                  onCheckedChange={() => toggleTodo(todo.id)}
                  className="w-4 h-4"
                  data-testid={`checkbox-${todo.id}`}
                />
                <span className={`text-gray-700 ${todo.completed ? 'line-through opacity-60' : ''}`}>
                  {todo.text}
                </span>
              </div>
            ))}
          </div>
          
          <div className="mt-4 flex space-x-2">
            <Input
              type="text"
              placeholder="Add new task..."
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
              data-testid="input-new-todo"
            />
            <Button
              onClick={addTodo}
              size="sm"
              variant="outline"
              className="px-3"
              data-testid="button-add-todo"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
