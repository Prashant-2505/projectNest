/**
 * Ensure external URLs open safely with a protocol prefix.
 */
export function safeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Format ISO date strings or date values gracefully.
 */
export function formatDate(dateString, fallback = "Not set") {
  if (!dateString) return fallback;
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return String(dateString);
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Determine canonical task status from legacy task model fields.
 */
export function getTaskStatus(task) {
  const finished = typeof task?.finishedDate === "string" ? task.finishedDate.trim() : "";
  const complete = typeof task?.complete === "string" ? task.complete.trim() : "";

  if (complete) return "completed";
  if (finished) return "review";
  return "in_progress";
}

/**
 * Check whether a task deadline is in the past and task isn't completed.
 */
export function isTaskOverdue(task) {
  if (!task?.deadLine || getTaskStatus(task) === "completed") return false;
  const due = new Date(task.deadLine);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

/**
 * Extract 1-2 character initials from a name or email.
 */
export function getInitials(name, email) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Deterministic soft background palette for user avatars without images.
 */
const AVATAR_TONES = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-teal-100 text-teal-700",
  "bg-orange-100 text-orange-700",
  "bg-slate-200 text-slate-700",
];

export function getAvatarTone(seed = "") {
  let hash = 0;
  const str = String(seed);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

/**
 * Copy text to clipboard with graceful fallback.
 */
export async function copyToClipboard(text) {
  if (!text) return false;
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Check if an avatar URL is the legacy default placeholder.
 */
export function isDefaultAvatar(pic) {
  if (!pic) return true;
  return pic.includes("anonymous-avatar-icon");
}

/**
 * Compute task stats from an array of tasks.
 */
export function getTaskStats(tasks = []) {
  const list = Array.isArray(tasks) ? tasks : [];
  let completed = 0;
  let review = 0;
  let inProgress = 0;

  for (const t of list) {
    const status = getTaskStatus(t);
    if (status === "completed") completed += 1;
    else if (status === "review") review += 1;
    else inProgress += 1;
  }

  const total = list.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, completed, review, inProgress, progress };
}
