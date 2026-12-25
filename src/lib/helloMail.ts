const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The email a visitor's message arrives as. Mail apps ignore stylesheets, so
    everything is inline and laid out in a table. */
export function compose(topic: string, message: string, email: string, now = new Date()) {
    const when = new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
    }).format(now) + " IST";
    const rows = [
        ["About", topic || "Not chosen"],
        ["From", email || "No email given"],
        ["Sent", when],
    ];

    const cells = rows.map(([label, value]) => `<tr>
<td style="padding:7px 18px 7px 0;color:#7a7270;font-size:14px;vertical-align:top;white-space:nowrap">${label}</td>
<td style="padding:7px 0;color:#1d1716;font-size:14px;word-break:break-word">${escape(value)}</td></tr>`).join("");

    return {
        subject: `${topic ? `Website: ${topic}` : "Website message"}${email ? ` from ${email}` : ""}`,
        text: `${message}\n\n---\n${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}`,
        html: `<!doctype html><html><body style="margin:0;padding:28px 14px;background:#f5f1ee;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-top:4px solid #c4573c;border-radius:6px"><tr><td style="padding:30px 32px">
<p style="margin:0 0 20px;font-family:Georgia,serif;font-size:23px;color:#1d1716">New message from your website</p>
<p style="margin:0 0 26px;font-size:16px;line-height:1.6;color:#1d1716;white-space:pre-wrap;word-break:break-word">${escape(message)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e8e0dc;padding-top:12px">${cells}</table>
${email ? '<p style="margin:18px 0 0;font-size:13px;color:#7a7270">Reply to this email to answer them directly.</p>' : ""}
</td></tr></table></body></html>`,
    };
}
