export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "TBD";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export function formatTimeOnly(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit"
  });
}

export function maskContact(contact: string | null | undefined): string {
  const val = (contact || "").trim();
  if (!val) return "";
  if (val.includes("@")) {
    const [local, domain] = val.split("@");
    const visible = local.slice(0, 2);
    return `${visible}•••@${domain}`;
  }
  const digits = val.replace(/\D/g, "");
  if (digits.length >= 4) {
    return `•••${digits.slice(-4)}`;
  }
  return "••••";
}

export function extractPassToken(raw: string): string {
  const trimmed = raw.trim();
  const hashIdx = trimmed.indexOf("#");
  if (hashIdx !== -1) {
    const fragment = trimmed.slice(hashIdx + 1).trim();
    if (fragment.length >= 32) return fragment;
  }
  const match = trimmed.match(/([A-Za-z0-9_-]{32,})/);
  return match ? match[1] : trimmed;
}

export function buildPassUrl(token: string, origin = window.location.origin): string {
  return `${origin.replace(/\/$/, "")}/p/#${token}`;
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function buildWhatsAppShareUrl(
  attendeeName: string,
  eventName: string,
  passUrl: string,
  tier: string
): string {
  const text = `Hi ${attendeeName}, here is your ${tier} EntryGo pass for ${eventName}:\n${passUrl}\n\nShow this QR code at the gate.`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildMailtoUrl(
  email: string,
  attendeeName: string,
  eventName: string,
  passUrl: string,
  tier: string
): string {
  const subject = `Your ${tier} Pass for ${eventName}`;
  const body = `Hi ${attendeeName},\n\nHere is your EntryGo digital pass for ${eventName}:\n${passUrl}\n\nPlease present this QR code at the gate.\n`;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
