"use client";

import { useRef, useState } from "react";
import styles from "./Hello.module.css";

type Path = {
    answer: string; reply: string; options: string[]; prompt: string; subject: string;
};

const PATHS: Record<string, Path> = {
    build: {
        answer: "a project",
        reply: "what would you like to build?",
        options: ["an ios app", "an agent", "a website", "something else"],
        prompt: "tell me a little about it, and who it’s for.",
        subject: "project",
    },
    hire: {
        answer: "a role",
        reply: "what kind of role is it?",
        options: ["full time", "freelance", "something else"],
        prompt: "tell me about the company and the work.",
        subject: "role",
    },
    talk: {
        answer: "something else",
        reply: "what is it about?",
        options: ["eclipse", "another project", "a general question"],
        prompt: "what would you like to say?",
        subject: "hello",
    },
};

export default function Hello({ email }: { email: string }) {
    const [path, setPath] = useState<string | null>(null);
    const [option, setOption] = useState<string | null>(null);
    const [message, setMessage] = useState("");
    const [copied, setCopied] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const chosen = path ? PATHS[path] : null;

    // The button that was pressed goes away, so move focus to the next step.
    const next = (change: () => void) => {
        change();
        requestAnimationFrame(() => box.current
            ?.querySelector<HTMLElement>("[data-step]:last-of-type")?.focus({ preventScroll: true }));
    };

    const href = chosen && option
        ? `mailto:${email}?subject=${encodeURIComponent(`${chosen.subject}: ${option}`)}&body=${encodeURIComponent(message)}`
        : "";

    async function copy() {
        try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch { /* the address is on screen to select by hand */ }
    }

    return (
        <div className={styles.hello} ref={box}>
            <div className={styles.step} data-step tabIndex={-1}>
                <p>what would you like to talk about?</p>
                {chosen ? (
                    <button type="button" className={styles.answer} aria-label={`${chosen.answer}. change this answer`}
                        onClick={() => next(() => { setPath(null); setOption(null); })}>{chosen.answer}</button>
                ) : (
                    <div className={styles.options}>
                        {Object.entries(PATHS).map(([id, entry]) => (
                            <button key={id} type="button" onClick={() => next(() => setPath(id))}>{entry.answer}</button>
                        ))}
                    </div>
                )}
            </div>

            {chosen && (
                <div className={styles.step} data-step tabIndex={-1} key={path}>
                    <p>{chosen.reply}</p>
                    {option ? (
                        <button type="button" className={styles.answer} aria-label={`${option}. change this answer`}
                            onClick={() => next(() => setOption(null))}>{option}</button>
                    ) : (
                        <div className={styles.options}>
                            {chosen.options.map((entry) => (
                                <button key={entry} type="button" onClick={() => next(() => setOption(entry))}>{entry}</button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {chosen && option && (
                <div className={styles.step} data-step tabIndex={-1}>
                    <label htmlFor="hello-message">{chosen.prompt}</label>
                    <textarea id="hello-message" rows={4} maxLength={1500} value={message}
                        onChange={(event) => setMessage(event.target.value)} />
                    <a href={href} className={styles.send}>continue in your mail app <span aria-hidden="true">↗</span></a>
                </div>
            )}

            <p className={styles.direct}>
                <a href={`mailto:${email}`}>{email}</a>
                <button type="button" onClick={copy} aria-label="copy email address">
                    <span aria-live="polite">{copied ? "copied" : "copy"}</span>
                </button>
            </p>
        </div>
    );
}
