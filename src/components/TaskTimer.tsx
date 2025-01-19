import { useState, useEffect } from 'react';
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Play, Pause, RotateCcw } from "lucide-react";

interface TaskTimerProps {
  taskId: number;
  onTimeUpdate?: (seconds: number) => void;
}

export default function TaskTimer({ taskId, onTimeUpdate }: TaskTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [savedTime, setSavedTime] = useState(0);

  useEffect(() => {
    // Load saved time for this task
    const loadSavedTime = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/tasks/${taskId}/time`);
        if (response.ok) {
          const data = await response.json();
          setSeconds(data.seconds || 0);
          setSavedTime(data.seconds || 0);
        }
      } catch (error) {
        console.error('Error loading task time:', error);
      }
    };
    loadSavedTime();
  }, [taskId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds(prevSeconds => {
          const newSeconds = prevSeconds + 1;
          // Save time to backend every minute
          if (newSeconds % 60 === 0) {
            fetch(`${import.meta.env.VITE_API_URL}/tasks/${taskId}/time`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ seconds: newSeconds }),
            }).catch(error => console.error('Error saving task time:', error));
          }
          onTimeUpdate?.(newSeconds);
          return newSeconds;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
      // Save time when stopping
      if (!isRunning && seconds > savedTime) {
        setSavedTime(seconds);
        fetch(`${import.meta.env.VITE_API_URL}/tasks/${taskId}/time`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ seconds }),
        }).catch(error => console.error('Error saving task time:', error));
      }
    };
  }, [isRunning, onTimeUpdate, taskId, seconds, savedTime]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = async () => {
    setIsRunning(false);
    setSeconds(savedTime);
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/tasks/${taskId}/time`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ seconds: savedTime }),
      });
      onTimeUpdate?.(savedTime);
    } catch (error) {
      console.error('Error resetting task time:', error);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainingSeconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-center">
          <div className="text-2xl font-mono mb-4">{formatTime(seconds)}</div>
          <div className="flex justify-center gap-2">
            <Button
              variant={isRunning ? "destructive" : "default"}
              onClick={toggleTimer}
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="outline" onClick={resetTimer}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
