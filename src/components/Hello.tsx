"use client";

import Image from "next/image";
import { type CSSProperties, type FormEvent, type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Shape, type Strand, mountStrand } from "@/lib/strand";
import styles from "./Hello.module.css";

type Topic = { ask: string; shape: Shape; kinds: Record<string, Shape>; more: string };

const TOPICS: Record<string, Topic> = {
    "a project": {
        ask: "what would you like to build?", shape: "cube",
        kinds: { "an ios app": "phone", "an agent": "loop", "a website": "window" },
        more: "tell me a little about it.",
    },
    "a role": {
        ask: "what kind of role is it?", shape: "briefcase",
        kinds: { "full time": "clock", freelance: "laptop" },
        more: "tell me about the company and the work.",
    },
    "your work": {
        ask: "which one?", shape: "planet",
        kinds: { eclipse: "crescent", SHIT: "tick", kin: "camera", vital: "pulse" },
        more: "what would you like to know?",
    },
};

type Step = "topic" | "kind" | "message" | "email" | "sent";
type Answers = { topic: string; kind: string; message: string; email: string };

const NOTHING: Answers = { topic: "", kind: "", message: "", email: "" };
const PROBLEM: Record<string, string> = {
    limit: "that’s a few messages in a row. please try again in ten minutes.",
    email: "that email address doesn’t look right.",
    failed: "that didn’t send. please try again, or use the address below.",
};

const asks = (step: Step, topic?: Topic) => ({
    topic: "what would you like to talk about?", kind: topic?.ask, message: topic?.more,
    email: "where should i reply?", sent: "thank you. it’s on its way to me.",
}[step] ?? "");

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* A conversation between Eclipse, which asks, and a small planet, which is
   whoever is visiting. The strand between them draws what is being talked
   about. Any question can be answered by picking or by typing, and typing skips
   straight to the end. */
export default function Hello({ email: address }: { email: string }) {
    const [path, setPath] = useState<Step[]>(["topic"]);
    const [answers, setAnswers] = useState(NOTHING);
    const [picked, setPicked] = useState("");
    const [hovered, setHovered] = useState("");
    const [typed, setTyped] = useState(false);
    const [asking, setAsking] = useState(false);
    const [sending, setSending] = useState(false);
    const [problem, setProblem] = useState("");

    const form = useRef<HTMLFormElement>(null);
    const question = useRef<HTMLHeadingElement>(null);
    const line = useRef<SVGSVGElement>(null);
    const head = useRef<HTMLDivElement>(null);
    const planet = useRef<HTMLSpanElement>(null);
    const strand = useRef<Strand | null>(null);
    const thread = useRef<HTMLDivElement>(null);
    const threadTop = useRef(0);
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const started = useRef(false);

    const step = path[path.length - 1];
    const topic = TOPICS[answers.topic];
    const choices: Record<string, Shape> | null = step === "kind" ? topic.kinds
        : step === "topic" ? Object.fromEntries(Object.entries(TOPICS).map(([name, entry]) => [name, entry.shape]))
        : null;

    const resting: Shape = {
        topic: "spiral" as const, kind: topic?.shape ?? "spiral", message: topic?.kinds[answers.kind] ?? "bubble",
        email: "envelope" as const, sent: "plane" as const,
    }[step];
    const shape = choices?.[picked || hovered] ?? (typed && step !== "email" ? "bubble" : resting);

    useEffect(() => {
        strand.current = mountStrand(line.current!, "spiral");
        const pending = timers.current;
        return () => {
            strand.current?.dispose();
            pending.forEach(clearTimeout);
        };
    }, []);

    useEffect(() => { strand.current?.draw(shape); }, [shape]);

    // New messages push the conversation up, as in any messaging app. On wide
    // screens the thread holds one question and its height is of no interest.
    useLayoutEffect(() => {
        // Its top moves up as messages arrive, and down when the choices leave.
        const top = thread.current!.offsetTop;
        const change = threadTop.current - top;
        threadTop.current = top;
        if (!started.current || !change || calm() || !matchMedia("(width < 860px)").matches) return;
        thread.current!.animate(
            [{ transform: `translateY(${change}px)` }, { transform: "none" }],
            { duration: 620, easing: "cubic-bezier(.22, 1, .36, 1)", composite: "add" },
        );
    }, [path, picked, asking]);

    // The plane forms, falls in, and comes back as a tick.
    useEffect(() => {
        if (step !== "sent") return;
        const fall = setTimeout(() => strand.current?.swallow(head.current!.getBoundingClientRect()), 800);
        const settle = setTimeout(() => strand.current?.draw("tick"), 2500);
        return () => {
            clearTimeout(fall);
            clearTimeout(settle);
        };
    }, [step]);

    // Follow the conversation with focus, but do not raise a phone's keyboard
    // over answers that can be tapped.
    useEffect(() => {
        if (!started.current || asking) return;
        const field = form.current?.querySelector<HTMLElement>("[data-field]");
        const tappable = form.current?.querySelector("[data-choice]") && matchMedia("(pointer: coarse)").matches;
        (field && !tappable ? field : question.current)?.focus({ preventScroll: true });
        // Keep the answers above the bottom of the screen, or the keyboard.
        const screen = window.visualViewport;
        const bottom = form.current!.querySelector("[data-answers]")!.getBoundingClientRect().bottom;
        const hidden = bottom + 16 - (screen ? screen.offsetTop + screen.height : window.innerHeight);
        if (hidden > 0) window.scrollBy({ top: hidden, behavior: calm() ? "auto" : "smooth" });
    }, [step, asking]);

    const later = (run: () => void, wait: number) => {
        timers.current.push(setTimeout(run, calm() ? 0 : wait));
    };

    /** Move to another question. Eclipse takes a moment to think. */
    function show(next: Step[], change: Partial<Answers> = {}) {
        started.current = true;
        setProblem("");
        setPicked("");
        setHovered("");
        setTyped(false);
        setAnswers({ ...answers, ...change });
        setPath(next);
        setAsking(true);
        later(() => setAsking(false), next[next.length - 1] === "sent" ? 1900 : 560);
    }

    function pick(choice: string) {
        if (picked) return;
        started.current = true;
        setPicked(choice);
        later(() => show([...path, step === "topic" ? "kind" : "message"],
            step === "topic" ? { topic: choice } : { kind: choice }), 720);
    }

    /** Return to an earlier point, keeping anything already written. */
    function returnTo(point: number) {
        if (asking || picked || sending) return;
        if (point === 0) show(["topic"], { topic: "", kind: "" });
        else show(path.slice(0, path.indexOf("email")));
    }

    /** One question back, from the answer itself. */
    function undo() {
        if (asking || picked || sending) return;
        const previous = path[path.length - 2];
        show(path.slice(0, -1), previous === "topic" ? { topic: "", kind: "" } : previous === "kind" ? { kind: "" } : {});
    }

    async function send(email: string, website: string) {
        if (sending) return;
        setSending(true);
        setProblem("");
        let error = "failed";
        try {
            const response = await fetch("/api/hello", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    topic: [answers.topic, answers.kind].filter(Boolean).join(", "),
                    message: answers.message, email, website,
                }),
            });
            if (response.ok) error = "";
            else error = (await response.json().catch(() => ({}))).error;
        } catch { /* reported below */ }
        setSending(false);
        if (error === "") show([...path, "sent"], { email });
        else setProblem(PROBLEM[error] ?? PROBLEM.failed);
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (picked || asking) return;
        const fields = new FormData(event.currentTarget);
        const answer = String(fields.get("answer") ?? "").trim();
        if (step === "email") {
            // The other button on this step sends without an address.
            const skip = (event.nativeEvent as SubmitEvent).submitter?.hasAttribute("data-skip");
            if (skip || answer) void send(skip ? "" : answer, String(fields.get("website") ?? ""));
        } else if (answer) show([...path, "email"], { message: answer });
    }

    function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
        if (matchMedia("(pointer: coarse)").matches) return;
        event.preventDefault();
        form.current?.requestSubmit();
    }

    // Every key is felt by the strand, the planet and the sun on the horizon.
    function onInput(event: FormEvent<HTMLFormElement>) {
        const field = event.target as HTMLInputElement | HTMLTextAreaElement;
        if (!field.hasAttribute("data-field")) return;
        setTyped(field.value.trim() !== "");
        if (calm()) return;
        strand.current?.kick();
        planet.current?.animate([{ scale: 1.22 }, { scale: 1 }], { duration: 320, easing: "ease-out" });
        event.currentTarget.closest("footer")?.querySelector("[data-sun]")?.animate(
            [{ filter: "brightness(1.45)" }, { filter: "brightness(1)" }],
            { duration: 480, easing: "ease-out", composite: "add" },
        );
    }

    const ask = asks(step, topic);
    // Everything said before the current question. Only phones show it.
    const history = path.slice(0, -1).flatMap((past, index) => {
        const typedHere = path[index + 1] === "email";
        const answer = past === "email" ? answers.email || "no email" : typedHere ? answers.message
            : past === "topic" ? answers.topic : answers.kind;
        return [
            { id: `${past}-q`, mine: false, text: asks(past, topic) },
            { id: `${past}-a`, mine: true, text: answer },
        ];
    });
    const at = { topic: 0, kind: 0, message: 1, email: 2, sent: 3 }[step];
    const points = [
        { label: "about", answer: answers.kind || answers.topic },
        { label: "your note", answer: at > 1 ? answers.message : "" },
        { label: "your email", answer: "" },
    ];
    const order = (index: number) => ({ "--i": index }) as CSSProperties;

    return (
        <form className={styles.hello} ref={form} onSubmit={submit} onInput={onInput}
            data-progress={step === "sent" ? "sent" : path.length}>
            <ol className={styles.points} style={{ "--at": Math.min(at, 2) } as CSSProperties}>
                {points.map(({ label, answer }, index) => (
                    <li key={label} data-state={index < at ? "done" : index === at ? "now" : "ahead"}
                        aria-current={index === at ? "step" : undefined}>
                        <span className={styles.label}>{label}</span>
                        {answer && (step === "sent" ? <span className={styles.given}>{answer}</span> : (
                            <button type="button" className={styles.given} key={answer}
                                aria-label={`change ${label}: ${answer}`} onClick={() => returnTo(index)}>{answer}</button>
                        ))}
                    </li>
                ))}
            </ol>

            <div className={styles.talk}>
                <div className={styles.window}><div className={styles.thread} ref={thread}>
                {history.map(({ id, mine, text }, index) => (
                    <div key={id} className={mine ? styles.pastAnswer : styles.pastQuestion}
                        aria-hidden={index < history.length - 1 || undefined}>
                        {index === history.length - 1 && step !== "sent" && (
                            <button type="button" onClick={undo} aria-label={`edit your answer: ${text}`}>edit</button>
                        )}
                        <span>{text}</span>
                    </div>
                ))}
                <div className={styles.me}>
                    <div className={styles.head} ref={head} aria-hidden="true">
                        <Image src="/projects/eclipse/logo.jpg" alt="" width={704} height={880} sizes="120px" />
                    </div>
                    <div className={styles.said} data-asking={asking || undefined} key={`${step}${asking}`}>
                        {asking ? (
                            <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
                        ) : (
                            <h3 ref={question} tabIndex={-1} id="hello-question">
                                {ask.split(" ").map((word, index) => (
                                    <span key={index}><span className={styles.word} style={order(index)}>{word}</span>{" "}</span>
                                ))}
                            </h3>
                        )}
                    </div>
                </div>

                {picked && <p aria-hidden="true" className={styles.pastAnswer} data-new><span>{picked}</span></p>}
                </div></div>

                <svg ref={line} className={styles.strand} viewBox="0 0 240 200" fill="none" aria-hidden="true">
                    <path className={styles.haze} />
                    <path className={styles.core} />
                </svg>

                <div className={styles.you}>
                    <div className={styles.answers} data-answers key={step} data-picked={!!picked || undefined}
                        role="group" aria-label="your answer">
                        {!asking && choices && Object.keys(choices).map((choice, index) => (
                            <button key={choice} type="button" data-choice data-chosen={picked === choice || undefined}
                                className={styles.answer} style={order(index)} aria-disabled={!!picked}
                                onClick={() => pick(choice)}
                                onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(choice); }}
                                onPointerLeave={() => setHovered("")}
                                onFocus={() => setHovered(choice)} onBlur={() => setHovered("")}>{choice}</button>
                        ))}
                        {step !== "sent" && (
                            <div className={styles.field} data-waiting={asking || undefined} style={order(choices ? Object.keys(choices).length : 0)}>
                                {step === "email" ? (
                                    <input data-field name="answer" type="email" autoComplete="email" maxLength={254}
                                        placeholder="you@example.com" aria-labelledby="hello-question" />
                                ) : (
                                    <textarea data-field name="answer" rows={1} maxLength={4000}
                                        defaultValue={answers.message} readOnly={!!picked || asking}
                                        placeholder={choices ? "or type anything" : "type here"}
                                        aria-labelledby="hello-question" onKeyDown={onKeyDown} />
                                )}
                                <button type="submit" disabled={sending} aria-label={step === "email" ? "send" : "continue"}>
                                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                        <path d="M10 17V3M4 9l6-6 6 6" stroke="currentColor" strokeWidth="1.7" />
                                    </svg>
                                </button>
                            </div>
                        )}
                        {!asking && step === "email" && (
                            <button type="submit" formNoValidate data-skip className={styles.quiet} style={order(1)}
                                disabled={sending}>{sending ? "sending" : "send without an email"}</button>
                        )}
                        {!asking && step === "sent" && (
                            <button type="button" className={styles.quiet} style={order(3)}
                                onClick={() => show(["topic"], NOTHING)}>say something else</button>
                        )}
                    </div>
                    <span className={styles.planet} ref={planet} aria-hidden="true" />
                </div>
            </div>

            <p role="status" className={styles.problem}>{problem}</p>
            <div className={styles.trap} aria-hidden="true">
                <input name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <p className={styles.direct}>or write to me at <a href={`mailto:${address}`}>{address}</a></p>
        </form>
    );
}
