import { useEffect, useRef, useState } from "react";

interface RestTimerProps {
  seconds: number;
  onComplete: () => void;
  onSkip: () => void;
}

export default function RestTimer({ seconds, onComplete, onSkip }: RestTimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Reset when seconds prop changes (new rest period)
  useEffect(() => {
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onCompleteRef.current();
      return;
    }
    const id = setInterval(() => setRemaining((prev) => prev - 1), 1000);
    return () => clearInterval(id);
  }, [remaining]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, (seconds - remaining) / seconds);
  const strokeDashoffset = circumference * (1 - progress);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const timeStr = `${mins}:${secs.toString().padStart(2, "0")}`;

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-white rounded-2xl shadow-sm">
      <p className="text-sm font-medium text-[#6B7280]">Rest time</p>

      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="8"
          />
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke="#7C3AED"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: "stroke-dashoffset 0.9s linear" }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-[#1E1B4B]">
          {timeStr}
        </span>
      </div>

      <button
        onClick={onSkip}
        className="w-full min-h-[48px] rounded-xl bg-[#7C3AED] text-white font-semibold text-base active:opacity-80"
      >
        Skip
      </button>
    </div>
  );
}
