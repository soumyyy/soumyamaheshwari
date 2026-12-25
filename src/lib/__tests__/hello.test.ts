import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/hello/route";

let visitor = 0;
const send = (body: unknown, headers: Record<string, string> = {}) => POST(new Request("https://site.test/api/hello", {
    method: "POST",
    headers: { host: "site.test", origin: "https://site.test", "x-forwarded-for": `10.0.0.${++visitor}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
}));

describe("POST /api/hello", () => {
    const mail = vi.fn();
    beforeEach(() => {
        mail.mockReset().mockImplementation(async () => new Response("{}"));
        vi.stubGlobal("fetch", mail);
        vi.stubEnv("RESEND_API_KEY", "test-key");
        vi.spyOn(console, "error").mockImplementation(() => {});
    });
    afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

    it("sends the message with the visitor as the reply address", async () => {
        expect((await send({ message: " hello ", email: "a@b.co" })).status).toBe(200);
        const sent = JSON.parse(mail.mock.calls[0][1].body);
        expect(sent.reply_to).toBe("a@b.co");
        expect(sent.text).toContain("hello");
    });

    it("puts the chosen topic in the subject on one line", async () => {
        await send({ message: "hello", topic: "a project,\nan agent" });
        const sent = JSON.parse(mail.mock.calls[0][1].body);
        expect(sent.subject).toBe("Website: a project, an agent");
        expect(sent.text).toContain("About: a project, an agent");
    });

    it("shows a visitor's markup as plain text", async () => {
        await send({ message: '<img src=x onerror="alert(1)"> & more' });
        const { html } = JSON.parse(mail.mock.calls[0][1].body);
        expect(html).not.toContain("<img");
        expect(html).toContain("&#60;img");
    });

    it("does not need an email address", async () => {
        expect((await send({ message: "hello" })).status).toBe(200);
        expect(JSON.parse(mail.mock.calls[0][1].body)).not.toHaveProperty("reply_to");
    });

    it("refuses bad input and other sites without sending", async () => {
        expect((await send("nope")).status).toBe(400);
        expect((await send("null")).status).toBe(400);
        expect((await send({ message: "  " })).status).toBe(400);
        expect((await send({ message: "x".repeat(4001) })).status).toBe(400);
        expect((await send({ message: "hi", email: "a@b.co\nbcc: c@d.co" })).status).toBe(400);
        expect((await send({ message: "hi" }, { origin: "https://other.test" })).status).toBe(403);
        expect((await send({ message: "hi", website: "spam" })).status).toBe(200);
        expect(mail).not.toHaveBeenCalled();
    });

    it("reports failure instead of pretending it was sent", async () => {
        mail.mockResolvedValueOnce(new Response("no", { status: 403 }));
        expect((await send({ message: "hi" })).status).toBe(502);
        vi.stubEnv("RESEND_API_KEY", "");
        expect((await send({ message: "hi" })).status).toBe(503);
    });

    it("slows down one visitor sending repeatedly", async () => {
        const same = { "x-forwarded-for": "10.9.9.9" };
        for (let i = 0; i < 5; i++) expect((await send({ message: "hi" }, same)).status).toBe(200);
        expect((await send({ message: "hi" }, same)).status).toBe(429);
    });
});
