import React, { useState, useEffect, useRef } from "react";

export default function FullscreenTimer() {
  const [timeLeft, setTimeLeft] = useState(3600); // 1 hour = 3600 seconds
  const [running, setRunning] = useState(false);
  const wakeLockRef = useRef(null);

  // Format time as HH:MM:SS
  const formatTime = (seconds) => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  // Timer logic
  useEffect(() => {
    let interval;
    if (running && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      releaseWakeLock();
    }
    return () => clearInterval(interval);
  }, [running, timeLeft]);

  // Request wake lock (keep screen on)
  const requestWakeLock = async () => {
    try {
      if ("wakeLock" in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request("screen");
        console.log("Wake lock active");
      }
    } catch (err) {
      console.error("WakeLock error:", err);
    }
  };

  // Release wake lock
  const releaseWakeLock = async () => {
    try {
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        console.log("Wake lock released");
      }
    } catch (err) {
      console.error("Release WakeLock error:", err);
    }
  };

  // Handle start
  const startTimer = () => {
    setRunning(true);
    requestWakeLock();

    // Make it fullscreen
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        backgroundColor: "black",
        color: "white",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "5rem",
      }}
    >
      <div>{formatTime(timeLeft)}</div>
      {!running && (
        <button
          onClick={startTimer}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            fontSize: "2rem",
            borderRadius: "10px",
            border: "none",
            background: "white",
            color: "black",
            cursor: "pointer",
          }}
        >
          Start 1-Hour Timer
        </button>
      )}
    </div>
  );
}
