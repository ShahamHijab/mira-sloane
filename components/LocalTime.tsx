"use client";

import { useEffect, useState } from "react";
import { about } from "@/data/profile";

/** Filled in after load, because the server cannot know the visitor's moment. */
export default function LocalTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () =>
      setTime(new Date(Date.now() + about.utcOffset * 3_600_000).toISOString().slice(11, 16));
    update();
    const timer = window.setInterval(update, 10_000);
    return () => window.clearInterval(timer);
  }, []);

  return time ? <span className="clock">{time} there now</span> : null;
}
