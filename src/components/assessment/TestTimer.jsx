import React, { useEffect, useRef, useState } from "react";
import { Clock, AlertTriangle } from "lucide-react";

export default function TestTimer({ expiresAt, onTimeExpired }) {
  const [timeLeft, setTimeLeft] = useState(null);
  const onTimeExpiredRef = useRef(onTimeExpired);
  const hasExpiredRef = useRef(false);

  useEffect(() => {
    onTimeExpiredRef.current = onTimeExpired;
  }, [onTimeExpired]);

  useEffect(() => {
    hasExpiredRef.current = false;
    let intervalId = null;

    const calculateTime = () => {
      const now = new Date().getTime();
      const end = new Date(expiresAt).getTime();
      const diff = Math.max(0, Math.floor((end - now) / 1000));

      setTimeLeft(diff);

      if (diff <= 0) {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
        if (!hasExpiredRef.current) {
          hasExpiredRef.current = true;
          onTimeExpiredRef.current?.();
        }
      }
    };

    calculateTime();
    if (!hasExpiredRef.current) {
      intervalId = setInterval(calculateTime, 1000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [expiresAt]);

  if (timeLeft === null) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isCritical = timeLeft < 300; // less than 5 mins

  return (
    <div
      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-mono font-bold transition-colors ${
        isCritical ? "bg-red-50 text-red-700 border-red-300 animate-pulse" : "bg-indigo-50 text-indigo-800 border-indigo-200"
      }`}
    >
      {isCritical ? (
        <AlertTriangle className="w-4 h-4 text-red-600" />
      ) : (
        <Clock className="w-4 h-4 text-indigo-600" />
      )}
      <span>
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </span>
    </div>
  );
}
