"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Flame, Target } from "@/components/ui/google-icon";
import { toast } from "sonner";

interface FocusSprintProps {
  onSessionComplete?: () => void;
}

export function FocusSprint({ onSessionComplete }: FocusSprintProps) {
  const [selectedDuration, setSelectedDuration] = useState<number>(25 * 60); // 25 mins
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [focusGoal, setFocusGoal] = useState<string>("");
  const [completedSessions, setCompletedSessions] = useState<number>(0);
  const [soundPlaying, setSoundPlaying] = useState<boolean>(false);

  // Web Audio Context for ambient brown/pink focus noise
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // Timer tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      setIsRunning(false);
      setCompletedSessions((prev) => prev + 1);
      stopAmbientSound();
      toast.success("Deep work sprint complete! Great focus session.");
      if (onSessionComplete) onSessionComplete();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, onSessionComplete]);

  // Audio synthesizer for soothing deep work noise (Brownian noise)
  const toggleAmbientSound = () => {
    if (soundPlaying) {
      stopAmbientSound();
    } else {
      startAmbientSound();
    }
  };

  const startAmbientSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;

      // Brown noise formula for relaxing deep focus
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 1.5; // Gain
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.08, ctx.currentTime); // Gentle soothing volume

      whiteNoise.connect(gainNode);
      gainNode.connect(ctx.destination);
      whiteNoise.start();

      noiseNodeRef.current = whiteNoise;
      setSoundPlaying(true);
    } catch (err) {
      console.warn("Web Audio not supported or blocked by browser:", err);
    }
  };

  const stopAmbientSound = () => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as AudioBufferSourceNode).stop();
      } catch {
        // ignore
      }
      noiseNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
    }
    setSoundPlaying(false);
  };

  const handlePresetChange = (seconds: number) => {
    setIsRunning(false);
    setSelectedDuration(seconds);
    setTimeLeft(seconds);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(selectedDuration);
    stopAmbientSound();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercent = Math.round(((selectedDuration - timeLeft) / selectedDuration) * 100);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xl transition-all hover:border-foreground/20">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary border border-border text-foreground">
            <Flame className={`h-4 w-4 ${isRunning ? "text-amber-500 animate-pulse" : "text-muted-foreground"}`} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground tracking-wide uppercase">
              Deep Work Engine
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {isRunning ? "Flow state in session" : "Ready for next sprint"}
            </p>
          </div>
        </div>

        {/* Ambient sound & sessions */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleAmbientSound}
            title={soundPlaying ? "Mute Ambient Audio" : "Play Ambient Background Audio"}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
              soundPlaying
                ? "border-border bg-primary text-primary-foreground"
                : "border-border bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {soundPlaying ? <Volume2 className="h-3 w-3 text-emerald-400" /> : <VolumeX className="h-3 w-3" />}
            <span className="hidden sm:inline">Ambient Audio</span>
          </button>

          <span className="font-mono text-[11px] text-muted-foreground border border-border bg-secondary px-2 py-0.5 rounded">
            {completedSessions} {completedSessions === 1 ? "sprint" : "sprints"}
          </span>
        </div>
      </div>

      {/* Main Countdown Display */}
      <div className="py-6 flex flex-col items-center justify-center">
        {/* Presets */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-secondary border border-border mb-4">
          <button
            onClick={() => handlePresetChange(25 * 60)}
            className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
              selectedDuration === 25 * 60
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            25m Sprint
          </button>
          <button
            onClick={() => handlePresetChange(50 * 60)}
            className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
              selectedDuration === 50 * 60
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            50m Deep Flow
          </button>
          <button
            onClick={() => handlePresetChange(5 * 60)}
            className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
              selectedDuration === 5 * 60
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            5m Recharge
          </button>
        </div>

        {/* Big Digital Clock */}
        <div className="relative my-2 font-mono text-5xl sm:text-6xl font-black tracking-tight text-foreground select-none">
          {formatTime(timeLeft)}
        </div>

        {/* Progress bar */}
        <div className="w-full max-w-xs h-1.5 bg-secondary rounded-full overflow-hidden border border-border mt-2 mb-4">
          <div
            className="h-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Focus Target Input */}
        <div className="w-full max-w-sm mb-4">
          <div className="relative">
            <input
              type="text"
              value={focusGoal}
              onChange={(e) => setFocusGoal(e.target.value)}
              placeholder="What are you focusing on this sprint?"
              className="w-full bg-background border border-input rounded-lg px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-all text-center"
            />
            {focusGoal && (
              <span className="absolute right-2.5 top-2 text-[10px] text-muted-foreground flex items-center gap-1">
                <Target className="h-3 w-3 text-muted-foreground" />
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer ${
              isRunning
                ? "bg-secondary text-foreground hover:bg-muted border border-border"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>Start Sprint</span>
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            title="Reset Timer"
            className="p-2.5 rounded-xl border border-border bg-secondary text-muted-foreground hover:text-foreground transition-all cursor-pointer active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
