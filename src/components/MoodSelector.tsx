"use client";

import { MOOD_TAGS } from "@/lib/constants";

interface MoodSelectorProps {
  selected: string;
  onSelect: (value: string) => void;
}

export default function MoodSelector({ selected, onSelect }: MoodSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-3">
        How are you feeling right now?
      </label>
      <div className="flex flex-wrap gap-2">
        {MOOD_TAGS.map((mood) => (
          <button
            key={mood.value}
            type="button"
            onClick={() => onSelect(mood.value)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
              selected === mood.value
                ? `${mood.color} border-current shadow-sm scale-105`
                : "border-border text-foreground/60 hover:border-primary/30 hover:text-foreground"
            }`}
          >
            <span>{mood.emoji}</span>
            <span>{mood.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
