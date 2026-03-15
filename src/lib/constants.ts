export const ENCOURAGEMENTS = [
  "You survived 100% of your hardest days.",
  "You matter more than you think.",
  "Even small steps forward are progress.",
  "One step at a time is enough for me.",
  "You are stronger than you believe.",
  "It's okay to not be okay.",
  "Your feelings are valid.",
  "Tomorrow is a new beginning.",
  "You are not alone in this.",
  "Be gentle with yourself today.",
  "Healing is not linear, and that's okay.",
  "The world is better with you in it.",
  "There is always hope, even when you can't see it.",
  "You deserve love and compassion — especially from yourself.",
  "Take a deep breath. You are here, and that is enough.",
  "Your struggle does not define your worth.",
  "Every day you fight is a victory.",
  "It's brave to ask for help.",
  "You bring something to this world that no one else can.",
  "Rest is not giving up, it's giving yourself what you need.",
];

export function getRandomEncouragement(): string {
  return ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
}

export const MOOD_TAGS = [
  { value: "sad", label: "Sad", emoji: "😢", color: "bg-blue-100 text-blue-700" },
  { value: "anxious", label: "Anxious", emoji: "😰", color: "bg-orange-100 text-orange-700" },
  { value: "lonely", label: "Lonely", emoji: "🥺", color: "bg-purple-100 text-purple-700" },
  { value: "overwhelmed", label: "Overwhelmed", emoji: "😩", color: "bg-red-100 text-red-700" },
  { value: "hopeful", label: "Hopeful", emoji: "🌱", color: "bg-green-100 text-green-700" },
  { value: "victory", label: "Victory", emoji: "🏆", color: "bg-yellow-100 text-yellow-700" },
  { value: "need-support", label: "Need Support", emoji: "🤗", color: "bg-pink-100 text-pink-700" },
  { value: "healing", label: "Healing", emoji: "💚", color: "bg-teal-100 text-teal-700" },
  { value: "grateful", label: "Grateful", emoji: "🙏", color: "bg-amber-100 text-amber-700" },
  { value: "need-advice", label: "Need Advice", emoji: "💬", color: "bg-indigo-100 text-indigo-700" },
];

export function getMoodTag(value: string) {
  return MOOD_TAGS.find((tag) => tag.value === value);
}
