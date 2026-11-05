import { env } from "../../config/env.js";
import { EmailDeliveryError } from "../../shared/errors/app-error.js";
import { parseMailFrom } from "./mail-from.js";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const RESERVED_RECIPIENT = /@(?:example\.(?:com|org|net)|example\.test)$/i;

const devCodes = new Map<string, string>();

export function rememberDevEmailCode(email: string, code: string): void {
  if (env.NODE_ENV === "production") return;
  devCodes.set(email.toLowerCase(), code);
}

export function readDevEmailCode(email: string): string | undefined {
  if (env.NODE_ENV === "production") return undefined;
  return devCodes.get(email.toLowerCase());
}

function shouldCallBrevo(to: string): boolean {
  if (env.NODE_ENV === "test" || env.EMAIL_DELIVERY === "log") return false;
  if (RESERVED_RECIPIENT.test(to)) return false;
  if (!env.SMTP_KEY.trim() || !env.MAIL_FROM.trim()) {
    if (env.NODE_ENV === "production") {
      throw EmailDeliveryError.unavailable("SMTP_KEY or MAIL_FROM is empty");
    }
    return false;
  }
  return true;
}

async function postBrevo(payload: Record<string, unknown>): Promise<void> {
  let sender: { name: string; email: string };
  try {
    sender = parseMailFrom(env.MAIL_FROM);
  } catch {
    throw EmailDeliveryError.unavailable("MAIL_FROM could not be read");
  }

  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": env.SMTP_KEY,
    },
    body: JSON.stringify({ sender, ...payload }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    const blockedIp = response.status === 401 && detail.includes("unrecognised IP");
    const logDetail = blockedIp
      ? `Mail provider rejected the sender IP (HTTP ${response.status})`
      : `Mail provider request failed (HTTP ${response.status})`;
    console.error(logDetail, detail.slice(0, 500));
    throw EmailDeliveryError.unavailable(logDetail);
  }
}

export async function sendVerificationEmail(to: string, code: string): Promise<void> {
  rememberDevEmailCode(to, code);
  if (!shouldCallBrevo(to)) return;

  await postBrevo({
    to: [{ email: to }],
    subject: "Your CivBlogs verification code",
    textContent: [
      `Your CivBlogs verification code is ${code}.`,
      "",
      "It expires in 10 minutes. If you did not try to create an account, you can ignore this message.",
      "",
      "This inbox is not monitored.",
    ].join("\n"),
  });
}

function oneLine(value: string, max: number): string {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, max);
}

export async function sendFeedbackEmail(input: {
  to: string;
  replyTo: string | null;
  replyName: string;
  kindLabel: string;
  pageLabel: string;
  message: string;
}): Promise<void> {
  const replyName = oneLine(input.replyName, 80) || "CivBlogs reader";
  const subject = `CivBlogs note from ${replyName}`;
  const fromLine = input.replyTo
    ? `From: ${replyName} <${input.replyTo}>`
    : `From: ${replyName} (no email on the account)`;
  const text = [
    `About: ${input.kindLabel}`,
    `Where: ${input.pageLabel}`,
    fromLine,
    "",
    input.message,
  ]
    .filter((line) => line !== "")
    .join("\n");

  if (!shouldCallBrevo(input.to)) {
    if (env.NODE_ENV !== "production") {
      console.info("Feedback email skipped", { to: input.to, subject });
    }
    return;
  }

  await postBrevo({
    to: [{ email: input.to }],
    ...(input.replyTo ? { replyTo: { email: input.replyTo, name: replyName } } : {}),
    subject,
    textContent: text,
  });
}
