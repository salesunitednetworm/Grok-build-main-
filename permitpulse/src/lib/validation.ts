const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactInput = {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
};

export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export function parseContact(body: Record<string, unknown>): ContactInput | { error: string } {
  const companyName = cleanText(body.companyName, 120);
  const contactName = cleanText(body.contactName, 120);
  const email = cleanText(body.email, 160).toLowerCase();
  const phone = cleanText(body.phone, 40);
  if (companyName.length < 2) return { error: "Enter a company name." };
  if (contactName.length < 2) return { error: "Enter a contact name." };
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." };
  if (phone.replace(/\D/g, "").length < 10) return { error: "Enter a phone number with at least 10 digits." };
  return { companyName, contactName, email, phone };
}

export function newId(): string {
  return crypto.randomUUID();
}

export function newOrderNumber(): string {
  const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = crypto.randomUUID().slice(0, 6).toUpperCase();
  return `PP-${stamp}-${suffix}`;
}
