"use client";

import { useRef, useState } from "react";
import { emailjs, person } from "@/lib/content";

type Field = "user_name" | "subject" | "user_email" | "message";
type Values = Record<Field, string>;
const blank: Values = { user_name: "", subject: "", user_email: "", message: "" };
const order: Field[] = ["user_name", "subject", "message", "user_email"];

function check(v: Values) {
  const errors: Partial<Values> = {};
  if (!v.user_name.trim()) errors.user_name = "Add your name.";
  if (!v.subject.trim()) errors.subject = "Add a topic.";
  if (!v.message.trim()) errors.message = "Write a message.";
  if (!v.user_email.trim()) errors.user_email = "Add your email so I can reply.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.user_email.trim())) errors.user_email = "That email address looks incomplete.";
  return errors;
}

export default function ContactForm() {
  const [values, setValues] = useState(blank);
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);

  const set = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) setErrors({ ...errors, [field]: check(next)[field] });
    if (status !== "sending") setStatus("idle");
  };

  const mailto = `mailto:${person.email}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(
    `${values.message}\n\n${values.user_name}\n${values.user_email}`,
  )}`;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    // Read the fields themselves: text typed while the page was still loading
    // is on screen but never reached React's state.
    const data = new FormData(form.current!);
    const typed = Object.fromEntries(order.map((f) => [f, String(data.get(f) ?? "")])) as Values;
    setValues(typed);
    const found = check(typed);
    setErrors(found);
    const first = order.find((f) => found[f]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // Bots fill every field, including the one people cannot see.
    if (trap.current?.value) return setStatus("sent");

    setStatus("sending");
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: emailjs.service,
          template_id: emailjs.template,
          user_id: emailjs.key,
          template_params: Object.fromEntries(order.map((f) => [f, typed[f].trim()])),
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      setValues(blank);
    } catch {
      setStatus("failed");
    }
  };

  const props = (field: Field, k: string) => ({
    id: `f-${field}`,
    name: field,
    value: values[field],
    "data-k": k,
    "data-full": !!values[field],
    "aria-required": true,
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? `e-${field}` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(field, e.target.value),
  });
  const error = (field: Field) => errors[field] && <span className="err" id={`e-${field}`}>{errors[field]}</span>;

  // The action only runs if Send is pressed before the page is interactive, or
  // without JavaScript. A bare form would put the message in the address bar.
  return (
    <form ref={form} className="letter" onSubmit={send} noValidate action={`mailto:${person.email}`} method="post" encType="text/plain">
      <div className="letter-line">
        <label htmlFor="f-user_name">Hi Malik, I&apos;m</label>
        <span className="slot">
          <input type="text" autoComplete="name" maxLength={80} placeholder="your name" {...props("user_name", "name")} />
          {error("user_name")}
        </span>
      </div>
      <div className="letter-line">
        <label htmlFor="f-subject">and I&apos;d like to talk about</label>
        <span className="slot">
          <input type="text" autoComplete="off" maxLength={120} placeholder="a role, a project, a dataset" {...props("subject", "skill")} />
          {error("subject")}
        </span>
      </div>
      <div className="letter-line letter-msg">
        <label htmlFor="f-message">Here&apos;s the short version:</label>
        <span className="slot">
          <textarea rows={4} maxLength={3000} placeholder="your message" {...props("message", "num")} />
          {error("message")}
        </span>
      </div>
      <div className="letter-line">
        <label htmlFor="f-user_email">Reply to me at</label>
        <span className="slot">
          <input type="email" autoComplete="email" inputMode="email" maxLength={120} placeholder="you@company.com" {...props("user_email", "org")} />
          {error("user_email")}
        </span>
      </div>
      <input ref={trap} className="trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="letter-end">
        <button type="submit" className="btn btn-l" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send message"}
        </button>
        <p role="status">
          {status === "sent" && "Message sent. I'll reply by email."}
          {status === "failed" && (
            <>
              The message didn&apos;t send. Your text is still here: try again, or <a href={mailto}>send it from your email app</a>.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
