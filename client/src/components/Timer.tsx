import { useState, useEffect } from "react";

interface TimerProps {
  startTime: Date;
  duration: number; // in minutes, 0 for stopwatch
  timerType: "stopwatch" | "countdown" | "pomodoro";
  isPaused?: boolean;
  pausedAt?: Date | null;
}

export default function Timer({ startTime, duration, timerType, isPaused = false, pausedAt }: TimerProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const updateTimer = () => {
      if (isPaused && pausedAt) {
        // If paused, calculate elapsed time up to pause point
        const elapsed = Math.floor((pausedAt.getTime() - startTime.getTime()) / 1000);
        setElapsedSeconds(elapsed);
      } else if (!isPaused) {
        // If not paused, calculate current elapsed time
        const now = new Date();
        let elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        
        // If we have a pause history, subtract the paused duration
        if (pausedAt) {
          // This would need more complex pause tracking for multiple pauses
          // For now, we'll handle single pause/resume
        }
        
        setElapsedSeconds(elapsed);
      }
    };

    // Update immediately
    updateTimer();

    // Only set interval if not paused
    if (!isPaused) {
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [startTime, isPaused, pausedAt]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDisplayTime = () => {
    if (timerType === "stopwatch") {
      return formatTime(elapsedSeconds);
    }
    
    const targetSeconds = duration * 60;
    
    if (timerType === "countdown") {
      const remaining = Math.max(0, targetSeconds - elapsedSeconds);
      return formatTime(remaining);
    }
    
    if (timerType === "pomodoro") {
      // Pomodoro cycles: 25min work, 5min break
      const cycleLength = 30 * 60; // 30 minutes total per cycle
      const workLength = 25 * 60; // 25 minutes work
      
      const cyclePosition = elapsedSeconds % cycleLength;
      
      if (cyclePosition < workLength) {
        // Work period
        const remaining = workLength - cyclePosition;
        return formatTime(remaining);
      } else {
        // Break period
        const breakLength = 5 * 60;
        const breakPosition = cyclePosition - workLength;
        const remaining = breakLength - breakPosition;
        return formatTime(remaining);
      }
    }
    
    return formatTime(elapsedSeconds);
  };

  const getPhaseText = () => {
    if (timerType === "pomodoro") {
      const cycleLength = 30 * 60;
      const workLength = 25 * 60;
      const cyclePosition = elapsedSeconds % cycleLength;
      
      return cyclePosition < workLength ? "Focus Time" : "Break Time";
    }
    
    return timerType === "countdown" ? "Time Remaining" : "Elapsed Time";
  };

  return (
    <div className="text-center">
      <div className="text-6xl font-mono font-bold" data-testid="timer-display">
        {getDisplayTime()}
      </div>
      <div className="text-sm opacity-75 mt-2" data-testid="timer-phase">
        {getPhaseText()}
      </div>
    </div>
  );
}