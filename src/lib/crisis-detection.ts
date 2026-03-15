// Crisis keywords that trigger the support banner
const CRISIS_KEYWORDS = [
  "suicide",
  "want to die",
  "ending my life",
  "self harm",
  "self-harm",
  "kill myself",
  "don't want to live",
  "no reason to live",
  "better off dead",
  "can't go on",
  "end it all",
  "taking my life",
  "hurting myself",
];

export function detectCrisisContent(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((keyword) => lower.includes(keyword));
}

export const CRISIS_RESOURCES = {
  banner:
    "If you are in immediate danger or thinking about harming yourself, please reach out to a trained counselor.",
  lines: [
    { name: "South Africa Crisis Line", number: "0800 567 567" },
    { name: "SADAG", number: "0800 21 22 23" },
    { name: "Suicide Prevention Lifeline (US)", number: "988" },
    { name: "Crisis Text Line", number: "Text HOME to 741741" },
  ],
};
