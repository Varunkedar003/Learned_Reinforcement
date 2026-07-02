import { supabase } from "../supabaseClient";
import { useEffect, useState } from "react";

// ---------- TYPES ----------
export type GameSelection = {
  subject: string;
  topic: string;
  subtopic: string;
  level: "easy" | "intermediate" | "hard";
};

export type ProgressData = {
  topicsCompleted: number;
  gamesPlayed: number;
  rewards: number;
  punishments: number;
  badges: string[];
  xp: number;
  lastPlayedAt?: string;
  completedSubtopics: string[];
};

// ---------- CONSTANTS ----------
const KEY = "lr_progress";

const defaultProgress: ProgressData = {
  topicsCompleted: 0,
  gamesPlayed: 0,
  rewards: 0,
  punishments: 0,
  badges: [],
  xp: 0,
  completedSubtopics: [],
};

// ---------- LOCAL STORAGE HELPERS ----------
export function getProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaultProgress };
    return { ...defaultProgress, ...JSON.parse(raw) } as ProgressData;
  } catch {
    return { ...defaultProgress };
  }
}

async function setProgress(p: ProgressData, userId?: string) {
  // Always store locally for offline mode
  localStorage.setItem(KEY, JSON.stringify(p));
  if (!userId) {
    const { data } = await supabase.auth.getUser();
    userId = data.user?.id;
  }

  // If user is logged in, sync to Supabase
  console.log(userId)
  if (userId) {
    const { error } = await supabase.from("progress").upsert({
      user_id: userId,
      topics_completed: p.topicsCompleted,
      games_played: p.gamesPlayed,
      rewards: p.rewards,
      punishments: p.punishments,
      badges: p.badges,
      xp: p.xp,
      last_played_at: p.lastPlayedAt,
      completed_subtopics: p.completedSubtopics,
      updated_at: new Date().toISOString(),
    });

    if (error) console.error("Error saving progress to Supabase:", error);
  }
}

// ---------- RECORD FUNCTIONS ----------
export async function recordGameStart(sel: GameSelection, userId?: string) {
  const p = getProgress();
  p.gamesPlayed += 1;
  p.xp += 5; // small XP for starting
  p.lastPlayedAt = new Date().toISOString();

  if (!p.badges.includes("Getting Started")) p.badges.push("Getting Started");
  await setProgress(p, userId);
}

export async function recordGameComplete(
  sel: GameSelection,
  correct: number,
  total: number,
  userId?: string
) {
  const p = getProgress();
  const subKey = `${sel.subject}:${sel.topic}:${sel.subtopic}`;
  const newCompletion = !p.completedSubtopics.includes(subKey) && correct / total >= 0.6;

  if (newCompletion) {
    p.completedSubtopics.push(subKey);
    p.topicsCompleted += 1;
    p.xp += 20;
  } else {
    p.xp += 10;
  }

  // rewards / punishments
  if (correct / total >= 0.8) {
    p.rewards += 1;
    if (!p.badges.includes("Quick Learner")) p.badges.push("Quick Learner");
  } else if (correct / total < 0.4) {
    p.punishments += 1;
  }

  // milestone badges
  if (p.gamesPlayed >= 5 && !p.badges.includes("Game Explorer")) p.badges.push("Game Explorer");
  if (p.topicsCompleted >= 3 && !p.badges.includes("Topic Tamer")) p.badges.push("Topic Tamer");

  await setProgress(p, userId);
}

export function resetProgress() {
  localStorage.removeItem(KEY);
}

// ---------- SUPABASE SYNC ----------
export async function fetchProgressFromSupabase(userId: string): Promise<ProgressData> {
  const { data, error } = await supabase
    .from("progress")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    console.warn("No progress found or error:", error);
    return { ...defaultProgress };
  }

  const p: ProgressData = {
    topicsCompleted: data.topics_completed ?? 0,
    gamesPlayed: data.games_played ?? 0,
    rewards: data.rewards ?? 0,
    punishments: data.punishments ?? 0,
    badges: data.badges ?? [],
    xp: data.xp ?? 0,
    lastPlayedAt: data.last_played_at ?? undefined,
    completedSubtopics: data.completed_subtopics ?? [],
  };

  localStorage.setItem(KEY, JSON.stringify(p));
  return p;
}

// ---------- REACTIVE HOOK ----------
export function useProgress() {
  const [state, setState] = useState<ProgressData>(getProgress());

  useEffect(() => {
    const interval = setInterval(() => setState(getProgress()), 800);
    return () => clearInterval(interval);
  }, []);

  return state;
}
