import type { ExtractedEvent, GeneratedQuest } from "./types";

const QUEST_HOOKS = [
  "Skip the usual library scroll—your campus sidequest just dropped.",
  "Main-character energy detected on the campus calendar.",
  "A tiny detour from your syllabus, officially worth the walk.",
  "Sidequest unlocked: zero prerequisites, maximum campus lore.",
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickDifficulty(text: string): GeneratedQuest["difficulty"] {
  const lower = text.toLowerCase();
  if (/(workshop|hackathon|build|climb|run|tournament|pitch)/.test(lower)) {
    return "Bold";
  }
  if (/(walk|tour|talk|lecture|film|screening|viewing)/.test(lower)) {
    return "Breezy";
  }
  return "Chill";
}

function buildActionPrompt(event: ExtractedEvent): string {
  const titleLower = event.title.toLowerCase();
  const where = event.location ? `at ${event.location}` : "at the venue";

  if (/(telescope|observatory|star|planet|sky|astro)/.test(titleLower)) {
    return `Show up ${where}, spot one crater or constellation through the lens, and trade one fun space fact with a stranger.`;
  }
  if (/(zine|print|art|craft|sketch|studio|gallery|museum)/.test(titleLower)) {
    return `Drop by ${where}, make or inspect one piece of student work, and pocket a photo or sketch as your quest artifact.`;
  }
  if (/(walk|garden|tour|botanical|trail|campus)/.test(titleLower)) {
    return `Meet ${where}, notice three things on campus you usually walk past on autopilot, and finish the loop.`;
  }
  if (/(music|concert|jazz|open mic|band|choir|recital)/.test(titleLower)) {
    return `Pull up ${where} for at least two songs, cheer for a student performer, and log your attendance on-chain.`;
  }
  if (/(talk|lecture|panel|seminar|colloquium|symposium|workshop)/.test(titleLower)) {
    return `Sit in ${where} for 20 minutes, jot down one surprising takeaway, and ask—or mentally queue—one sharp question.`;
  }
  if (/(food|taco|pizza|coffee|tea|snack|picnic|social|mixer)/.test(titleLower)) {
    return `Swing by ${where}, grab a snack, and introduce yourself to one person outside your major.`;
  }

  return `Check in ${where}, spend 15+ minutes taking in "${event.title}", and seal the memory on Solana devnet.`;
}

export function generateSidequestFromEvent(event: ExtractedEvent): GeneratedQuest {
  const seed = hashString(`${event.title}|${event.date ?? ""}|${event.location ?? ""}`);
  const shortId = seed.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  const hook = QUEST_HOOKS[seed % QUEST_HOOKS.length];

  const cleanTitle = event.title.replace(/\s+/g, " ").trim();
  const questTitle =
    cleanTitle.length > 64 ? `${cleanTitle.slice(0, 61)}...` : cleanTitle;

  return {
    questId: `CSQ-${shortId}`,
    questTitle: `Sidequest: ${questTitle}`,
    questHook: hook,
    questAction: buildActionPrompt(event),
    estimatedTime: "15–30 min",
    difficulty: pickDifficulty(`${event.title} ${event.description}`),
  };
}
