/** Small shared helpers: CSV download + card validation (demo checkout). */

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const escape = (v: string | number) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map((r) => r.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 800);
}

export function formatCardNumber(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function luhnValid(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 15 || digits.length > 16) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

export function formatExpiry(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/** Returns an error message, or null when the expiry is a real future month. */
export function expiryError(raw: string): string | null {
  const m = raw.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!m) return "Expiry must look like MM/YY.";
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return "That month doesn't exist — check the expiry.";
  const now = new Date();
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  if (endOfMonth < now) return "That card has already expired.";
  return null;
}

export function cardError(card: string, expiry: string, cvc: string): string | null {
  if (!luhnValid(card)) return "That card number doesn't check out — try 4242 4242 4242 4242.";
  const exp = expiryError(expiry);
  if (exp) return exp;
  if (!/^\d{3,4}$/.test(cvc.trim())) return "CVC is the 3 digits on the back.";
  return null;
}
