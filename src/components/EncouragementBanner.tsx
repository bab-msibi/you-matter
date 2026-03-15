"use client";

import { useState, useEffect } from "react";
import { ENCOURAGEMENTS } from "@/lib/constants";

export default function EncouragementBanner() {
  const [quote, setQuote] = useState("");
  const [fade, setFade] = useState(true);

  useEffect(() => {
    setQuote(ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)]);
  }, []);

  const newQuote = () => {
    setFade(false);
    setTimeout(() => {
      setQuote(ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)]);
      setFade(true);
    }, 300);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/5 border border-primary/10 p-6 sm:p-8">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/5 to-transparent rounded-bl-full" />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">
          ✨ Daily Encouragement
        </p>
        <p
          className={`font-display text-xl sm:text-2xl font-semibold leading-relaxed transition-opacity duration-300 ${
            fade ? "opacity-100" : "opacity-0"
          }`}
        >
          &ldquo;{quote}&rdquo;
        </p>
        <button
          onClick={newQuote}
          className="mt-4 px-4 py-2 text-xs font-medium text-primary bg-primary/10 rounded-full hover:bg-primary/20 transition-colors"
        >
          ✦ Share Quote
        </button>
      </div>
    </div>
  );
}
