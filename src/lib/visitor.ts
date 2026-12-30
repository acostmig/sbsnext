const KEY = "sbsnext-visitor";

/**
 * A random id for this browser, so we can link its chats to each other and to a
 * contact request. Created on first use, never just by visiting. Undefined when
 * the browser blocks storage. Explained on the privacy page.
 */
export function visitorId(): string | undefined {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved;
    // Not randomUUID: browsers only offer that over https.
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    const id = Array.from(bytes, (b) => (b % 36).toString(36)).join("");
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    return undefined;
  }
}
