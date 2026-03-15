"use client";

import { CRISIS_RESOURCES } from "@/lib/crisis-detection";

interface CrisisModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CrisisModal({ isOpen, onClose }: CrisisModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card-bg rounded-2xl shadow-2xl p-6 sm:p-8 animate-fade-in border border-border">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
            <span className="text-3xl">💙</span>
          </div>
          <h2 className="font-display text-2xl font-bold mb-2">
            We&apos;re Here For You
          </h2>
          <p className="text-foreground/70 text-sm leading-relaxed">
            {CRISIS_RESOURCES.banner}
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {CRISIS_RESOURCES.lines.map((line, i) => (
            <a
              key={i}
              href={`tel:${line.number.replace(/\s/g, "")}`}
              className="flex items-center justify-between p-4 rounded-xl bg-primary/5 hover:bg-primary/10 border border-primary/10 transition-all group"
            >
              <div>
                <p className="font-semibold text-sm">{line.name}</p>
                <p className="text-primary font-bold text-lg">{line.number}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                📞
              </div>
            </a>
          ))}
        </div>

        <p className="text-center text-xs text-muted mb-4">
          Available 24/7 · Confidential · Free
        </p>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-dark transition-colors"
        >
          I Understand
        </button>
      </div>
    </div>
  );
}
