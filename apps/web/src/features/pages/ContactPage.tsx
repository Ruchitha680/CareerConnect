import { useState, type FormEvent } from "react";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";

export function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Message should be at least 10 characters.");
      return;
    }
    setError("");
    setSubmitted(true);
  }

  return (
    <div className="space-y-10">
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Contact
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Get in touch</h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
          Have a question or feedback? Send us a message.
        </p>
      </section>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <Card title="Email">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              support@careerconnect.local
            </p>
          </Card>
          <Card title="Office">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Bengaluru, India · Remote-friendly
            </p>
          </Card>
          <Card title="Response time">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              We usually respond within 1-2 business days.
            </p>
          </Card>
        </div>
        <Card title="Send a message" description="We'd love to hear from you.">
          {submitted ? (
            <Alert tone="success" title="Message sent">
              Thanks for reaching out. This demo form confirms your message was captured.
            </Alert>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error ? (
                <Alert tone="error" title="Check your message">
                  {error}
                </Alert>
              ) : null}
              <Field
                id="contactName"
                label="Name"
                value={name}
                onChange={setName}
                autoComplete="name"
                required
              />
              <Field
                id="contactEmail"
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                autoComplete="email"
                required
              />
              <div className="space-y-1">
                <label
                  htmlFor="contactMessage"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-100"
                >
                  Message
                </label>
                <textarea
                  id="contactMessage"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-brand-950"
                  placeholder="How can we help?"
                />
              </div>
              <Button type="submit">Send message</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
