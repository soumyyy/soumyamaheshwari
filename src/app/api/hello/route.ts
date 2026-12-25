import { compose } from "@/lib/helloMail";

/* Sends a message from the footer to Soumya's inbox through Resend.

   RESEND_API_KEY  required
   HELLO_TO        where messages go, defaults to the address on the site
   HELLO_FROM      sender. The default only delivers to the Resend account's own
                   address; verify the domain there to send from it instead. */

const TO = "soumyamaheshwari1234@gmail.com";
const FROM = "soumyamaheshwari.com <onboarding@resend.dev>";
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

/* A brake on repeat sending. Each server instance keeps its own count, so this
   slows a script down rather than stopping a determined one. */
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;
const recent = new Map<string, number[]>();

function tooMany(visitor: string) {
    const now = Date.now();
    for (const [key, times] of recent) if (now - times[times.length - 1] > WINDOW) recent.delete(key);
    const times = (recent.get(visitor) ?? []).filter((time) => now - time < WINDOW);
    if (times.length >= LIMIT) return true;
    recent.set(visitor, [...times, now]);
    return false;
}

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
    const origin = request.headers.get("origin");
    if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return fail("origin", 403);

    let body: Record<string, unknown>;
    try {
        body = Object(await request.json());
    } catch {
        return fail("invalid", 400);
    }
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const topic = typeof body.topic === "string" ? body.topic.replace(/\s+/g, " ").trim().slice(0, 100) : "";
    if (!message || message.length > 4000) return fail("message", 400);
    if (email && (email.length > 254 || !EMAIL.test(email))) return fail("email", 400);
    // A field people never see. Bots fill it in; let them think it worked.
    if (body.website) return Response.json({ ok: true });

    const key = process.env.RESEND_API_KEY;
    if (!key) {
        console.error("hello: RESEND_API_KEY is not set");
        return fail("unavailable", 503);
    }
    if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return fail("limit", 429);

    try {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                from: process.env.HELLO_FROM || FROM,
                to: [process.env.HELLO_TO || TO],
                ...compose(topic, message, email),
                ...(email && { reply_to: email }),
            }),
            signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) {
            console.error("hello: resend answered", response.status, await response.text());
            return fail("unavailable", 502);
        }
    } catch (error) {
        console.error("hello: could not reach resend", error);
        return fail("unavailable", 502);
    }
    return Response.json({ ok: true });
}
