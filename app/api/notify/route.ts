import { NextResponse } from "next/server";
import { Resend } from "resend";

// "Tell me when it's ready" on the V2 page. Sends the address to the same inboxes as the
// contact form; the subject line makes the whole list one search. Nothing is stored here.

const EMAIL_RE = /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]+$/;
const FROM = "Caddie Companion <caddie@cloverfield.studio>";
const TO = ["info@caddiecompanion.com", "william@cloverfield.studio"];

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  // A field people never see. Bots fill it in; let them think it worked.
  if (String(body?.company ?? "").trim()) return NextResponse.json({ ok: true });

  const email = String(body?.email ?? "").trim();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[notify] RESEND_API_KEY is not set; cannot send email.");
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  try {
    const { error } = await new Resend(key).emails.send({
      from: FROM,
      to: TO,
      replyTo: email,
      subject: `V2 waitlist: ${email}`,
      text: `${email} asked for one email when V2 is ready. They have not pre-ordered.`,
    });
    if (error) throw error;
  } catch (err) {
    console.error("[notify] could not send", err);
    return NextResponse.json({ error: "send_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
