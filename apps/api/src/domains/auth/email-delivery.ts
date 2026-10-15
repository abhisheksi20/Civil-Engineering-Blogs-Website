import { env } from "../../config/env.js";
import { AppError } from "../../shared/errors/app-error.js";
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
      throw new AppError(503, "Email delivery is not configured", "EMAIL_NOT_CONFIGURED");
    }
    return false;
  }
  return true;
}

export async function sendVerificationEmail(to: string, code: string): Promise<void> {
  rememberDevEmailCode(to, code);
  if (!shouldCallBrevo(to)) return;

  let sender: { name: string; email: string };
  try {
    sender = parseMailFrom(env.MAIL_FROM);
  } catch {
    throw new AppError(503, "Email delivery is not configured", "EMAIL_NOT_CONFIGURED");
  }

  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": env.SMTP_KEY,
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject: "Your CivBlogs verification code",
      textContent: [
        `Your CivBlogs verification code is ${code}.`,
        "",
        "It expires in 10 minutes. If you did not try to create an account, you can ignore this message.",
        "",
        "This inbox is not monitored.",
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("Brevo email failed", response.status, detail.slice(0, 500));
    const blockedIp = response.status === 401 && detail.includes("unrecognised IP");
    throw new AppError(
      502,
      blockedIp
        ? "Brevo blocked this server's IP address. In Brevo, open Security, then Authorized IPs, allow the current IP, and try again."
        : "Could not send the verification email. Try again in a moment.",
      "EMAIL_DELIVERY_FAILED",
    );
  }
}
