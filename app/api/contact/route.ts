import { briefOptions, profile } from "@/data/profile";
import { composeBrief, limits, type Brief } from "@/lib/brief";

/**
 * Sends the "Start a project" message through Resend. This runs on the server,
 * so the API key is never sent to visitors. Setup steps are in README.md.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

// A light brake on repeat senders. Each server instance keeps its own count,
// so add a firewall rate limit if the site ever attracts real abuse.
const recent = new Map<string, number[]>();

function tooMany(visitor: string) {
  const now = Date.now();
  const times = (recent.get(visitor) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  if (recent.size > 5000) recent.clear();
  recent.set(visitor, [...times, now]);
  return false;
}

const reply = (status: number, error?: string) =>
  Response.json(error ? { ok: false, error } : { ok: true }, { status });

/** One line of text: no line breaks or other control characters. */
const line = (value: unknown) =>
  typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim() : "";

function isSameSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameSite(request)) return reply(403, "forbidden");
  if (!request.headers.get("content-type")?.includes("application/json")) return reply(415, "invalid");

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 10_000) return reply(413, "invalid");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return reply(400, "invalid");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(400, "invalid");
  }

  // Hidden field that people never see. Bots tend to fill it in.
  if (body.website) return reply(200);

  const brief: Brief = {
    name: line(body.name),
    email: line(body.email),
    need: line(body.need),
    timing: line(body.timing),
    note: typeof body.note === "string" ? body.note.trim() : "",
  };

  const valid =
    brief.name.length > 0 &&
    brief.name.length <= limits.name &&
    brief.email.length <= limits.email &&
    /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(brief.email) &&
    brief.note.length <= limits.note &&
    briefOptions.needs.includes(brief.need) &&
    briefOptions.timing.includes(brief.timing);
  if (!valid) return reply(400, "invalid");

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) return reply(503, "not-configured");

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(visitor)) return reply(429, "too-many");

  const { subject, message } = composeBrief(brief, profile.firstName);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [to],
        // Pressing "reply" in the inbox answers the visitor.
        reply_to: brief.email,
        subject,
        text: message,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error("Resend rejected the message", response.status, await response.text());
      return reply(502, "send-failed");
    }
  } catch (error) {
    console.error("Could not reach Resend", error);
    return reply(502, "send-failed");
  }

  return reply(200);
}
