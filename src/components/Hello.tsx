"use client";

import { type FormEvent, useState } from "react";
import styles from "./Hello.module.css";

type Status = "idle" | "sending" | "sent" | "limit" | "email" | "failed";

const PROBLEM: Partial<Record<Status, string>> = {
    limit: "that’s a few messages in a row. please try again in ten minutes, or email me.",
    email: "that email address doesn’t look right.",
    failed: "that didn’t send. please try again, or email me.",
};

export default function Hello({ email: address }: { email: string }) {
    const [message, setMessage] = useState("");
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<Status>("idle");
    const [copied, setCopied] = useState(false);

    async function send(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (status === "sending" || !message.trim()) return;
        const website = new FormData(event.currentTarget).get("website");
        setStatus("sending");
        try {
            const response = await fetch("/api/hello", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message, email, website }),
            });
            if (response.ok) {
                setMessage("");
                setStatus("sent");
                return;
            }
            const { error } = await response.json().catch(() => ({ error: "" }));
            setStatus(error === "limit" || error === "email" ? error : "failed");
        } catch {
            setStatus("failed");
        }
    }

    async function copy() {
        try {
            await navigator.clipboard.writeText(address);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch { /* the address is on screen to select by hand */ }
    }

    return (
        <div className={styles.hello}>
            {status !== "sent" && (
                <form onSubmit={send}>
                    <label htmlFor="hello-message">what would you like to talk about?</label>
                    <textarea id="hello-message" rows={4} maxLength={4000} required value={message}
                        onChange={(event) => setMessage(event.target.value)} />
                    <label htmlFor="hello-email" className={styles.small}>your email, if you’d like a reply</label>
                    <div className={styles.row}>
                        <input id="hello-email" type="email" autoComplete="email" maxLength={254} value={email}
                            onChange={(event) => setEmail(event.target.value)} />
                        <button type="submit" disabled={status === "sending"}>
                            {status === "sending" ? "sending" : "send"}
                        </button>
                    </div>
                    <div className={styles.trap} aria-hidden="true">
                        <input name="website" tabIndex={-1} autoComplete="off" />
                    </div>
                </form>
            )}
            <p role="status" className={status === "sent" ? styles.sent : styles.problem}>
                {status === "sent"
                    ? "thank you. your message has been sent."
                    : PROBLEM[status]}
            </p>

            <p className={styles.direct}>
                <a href={`mailto:${address}`}>{address}</a>
                <button type="button" onClick={copy} aria-label="copy email address">
                    <span aria-live="polite">{copied ? "copied" : "copy"}</span>
                </button>
            </p>
        </div>
    );
}
