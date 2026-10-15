const EMAIL = /^[^\s@]+@[^\s@]+$/;

export function parseMailFrom(value: string): { name: string; email: string } {
  const trimmed = value.trim();
  const wrapped = trimmed.match(/^(.*?)<([^>]+)>\s*$/);
  if (wrapped) {
    const email = wrapped[2].trim();
    const name = wrapped[1].trim().replace(/^["']|["']$/g, "") || "CivBlogs";
    if (!EMAIL.test(email)) {
      throw new Error("MAIL_FROM must be an email address");
    }
    return { name, email };
  }
  if (!EMAIL.test(trimmed)) {
    throw new Error("MAIL_FROM must be an email address");
  }
  return { name: "CivBlogs", email: trimmed };
}
