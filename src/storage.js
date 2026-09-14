const STORAGE_KEY = "w-up-conditioning-progress-v1";

const emptyState = () => ({ completedIds: [], lastSequence: 1, lastMode: "conditioning", lastSequenceByMode: {}, updatedAt: null });

export function loadProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!stored || !Array.isArray(stored.completedIds)) return emptyState();
    return {
      completedIds: [...new Set(stored.completedIds.filter((id) => typeof id === "string"))],
      lastSequence: Number.isInteger(stored.lastSequence) ? stored.lastSequence : 1,
      lastMode: typeof stored.lastMode === "string" ? stored.lastMode : "conditioning",
      lastSequenceByMode: stored.lastSequenceByMode && typeof stored.lastSequenceByMode === "object"
        ? stored.lastSequenceByMode
        : {},
      updatedAt: stored.updatedAt ?? null,
    };
  } catch {
    return emptyState();
  }
}

export function saveProgress(progress) {
  const persisted = { ...progress, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // ストレージが無効でも、現在のセッション内ではアプリを使い続けられる。
  }
  return persisted;
}

export { STORAGE_KEY };
