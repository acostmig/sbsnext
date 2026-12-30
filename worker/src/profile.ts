import type { Env } from "./env";
import { loadProfile } from "./profile-text";

type Profile = { text: string; refreshedAt: number };

const KEY = "profile";
const DAY = 24 * 60 * 60 * 1000;
/** A copy this old means refreshes keep failing, so it's worth an alert. */
const STALE_AFTER = 7 * DAY;

/** The stored copy, or null before the first refresh or if storage is down. */
async function getProfile(env: Env): Promise<Profile | null> {
  try {
    return (await env.PROFILE_CACHE?.get<Profile>(KEY, { type: "json", cacheTtl: 3600 })) ?? null;
  } catch (err) {
    console.error("profile storage unavailable", err);
    return null;
  }
}

/** Without a copy the bot still answers, from the site's own content. */
export const getProfileText = async (env: Env) => (await getProfile(env))?.text ?? "";

/** Runs daily. On failure the last good copy stays in use. */
export async function refreshProfile(env: Env): Promise<void> {
  if (!env.AI?.toMarkdown || !env.PROFILE_CACHE) throw new Error("AI or cache binding not set");
  const { AI, PROFILE_CACHE } = env;
  const text = await loadProfile(async (pdf) => {
    const result = await AI.toMarkdown?.({
      name: "resume.pdf",
      blob: new Blob([pdf], { type: "application/pdf" }),
    });
    if (!result?.data) throw new Error("could not read the resume PDF");
    return result.data;
  });
  await PROFILE_CACHE.put(KEY, JSON.stringify({ text, refreshedAt: Date.now() }));
}

/** Refreshes, and fails only when there is no copy or it has become too old. */
export async function refreshOrWarn(env: Env): Promise<void> {
  try {
    await refreshProfile(env);
  } catch (err) {
    console.error("profile refresh failed", err);
    const stored = await getProfile(env);
    if (!stored) throw err;
    const age = Date.now() - stored.refreshedAt;
    if (age > STALE_AFTER) {
      throw new Error(
        `not updated for ${Math.floor(age / DAY)} days: ${err instanceof Error ? err.message : err}`,
      );
    }
  }
}
