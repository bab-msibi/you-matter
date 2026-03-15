const PROFANITY_LIST = [
  // Add actual profanity words as needed - keeping this minimal for development
  "fuck",
  "shit",
  "ass",
  "bitch",
  "damn",
  "dick",
  "bastard",
  "crap",
  "piss",
  "slut",
  "whore",
];

export function filterProfanity(text: string): string {
  let filtered = text;
  PROFANITY_LIST.forEach((word) => {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    filtered = filtered.replace(regex, "*".repeat(word.length));
  });
  return filtered;
}

export function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return PROFANITY_LIST.some((word) => {
    const regex = new RegExp(`\\b${word}\\b`, "i");
    return regex.test(lower);
  });
}
