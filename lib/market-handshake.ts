import { SUPPORT_API_BASE, SUPPORT_SITE } from "./support-chat";

/**
 * Invisible attribution handshake with the DegiScaler checkout tab this widget opened. The payment URL is never modified.
 * The checkout tab asks (window.postMessage) for the signed market reference; we answer only to degiscaler.com, only to the
 * window that asked, and the reference comes from our own API for this visitor's existing conversation.
 */
const CHECKOUT_ORIGINS = new Set(["https://degiscaler.com", "https://www.degiscaler.com"]);
const TTL_MS = 10 * 60 * 1000;
let cache: { id: string; at: number; token: Promise<string | null> } | null = null;

function fetchMarketRef(conversationId: string): Promise<string | null> {
  if (cache && cache.id === conversationId && Date.now() - cache.at < TTL_MS) return cache.token;
  const token = fetch(`${SUPPORT_API_BASE}/api/chat/market-ref`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ site: SUPPORT_SITE, conversationId }),
    mode: "cors",
    credentials: "omit",
  })
    .then((response) => (response.ok ? response.json() : null))
    .then((body: { mk?: unknown } | null) => (typeof body?.mk === "string" ? body.mk : null))
    .catch(() => null);
  cache = { id: conversationId, at: Date.now(), token };
  // A failed or empty answer must never be cached: the next request asks again.
  void token.then((mk) => { if (!mk && cache && cache.token === token) cache = null; });
  return token;
}

export function installMarketHandshake(getConversationId: () => string | null): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onMessage = (event: MessageEvent) => {
    if (!CHECKOUT_ORIGINS.has(event.origin) || !event.source) return;
    const data = event.data as { type?: unknown } | null;
    if (!data || typeof data !== "object" || data.type !== "dg-market-request") return;
    const conversationId = getConversationId();
    if (!conversationId) return;
    const source = event.source as Window;
    const origin = event.origin;
    void fetchMarketRef(conversationId).then((mk) => {
      if (mk) source.postMessage({ type: "dg-market", mk }, origin);
    });
  };
  window.addEventListener("message", onMessage);
  // Warm the reference as soon as the visitor has a conversation, so the answer is instant when the checkout tab asks.
  let warmed: string | null = null;
  const warm = window.setInterval(() => {
    const id = getConversationId();
    if (!id || warmed === id) return;
    warmed = id;
    void fetchMarketRef(id).then((mk) => { if (!mk && warmed === id) warmed = null; });
  }, 3000);
  return () => {
    window.removeEventListener("message", onMessage);
    window.clearInterval(warm);
  };
}
