export type BookingDetailsInput = {
  customerName: string;
  phone: string;
  instagramHandle: string;
  email: string;
  dateOfBirth: string;
  clientAddress: string;
  notes: string;
};

export type BookingFieldName = keyof BookingDetailsInput;

export type BookingFieldErrors = Partial<Record<BookingFieldName, string>>;

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

const SQL_INJECTION_PATTERNS: RegExp[] = [
  /(--|\/\*|\*\/|#\s)/,
  /['"`]\s*(or|and)\s+['"\d]/i,
  /\b(union\s+all\s+select|union\s+select|select\s+.+\s+from|insert\s+into|update\s+.+\s+set|delete\s+from|drop\s+(table|database|schema)|alter\s+table|truncate\s+table|exec(\s|\()+|waitfor\s+delay|xp_cmdshell)\b/i,
  /;\s*(select|insert|update|delete|drop|alter|create|truncate|exec|declare)\b/i,
  /\b(1\s*=\s*1|0\s*=\s*0)\b/,
];

const HTML_SCRIPT_PATTERNS: RegExp[] = [
  /<\s*\/?\s*(script|iframe|object|embed|svg|img|style|link|meta|form)\b/i,
  /\bon(error|load|click|mouseover|focus|input)\s*=/i,
  /javascript\s*:/i,
];

const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ\s.'-]+$/;
const TWO_LETTERS_RE = /[A-Za-zÀ-ÖØ-öø-ÿ].*[A-Za-zÀ-ÖØ-öø-ÿ]/;
const PHONE_CHARS_RE = /^\+?[\d\s()-]{10,18}$/;
const PH_MOBILE_RE = /^(09\d{9}|639\d{9})$/;
const IG_HANDLE_RE = /^@?[A-Za-z0-9._]{1,30}$/;
const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

export function hasSuspiciousInjection(value: string): boolean {
  if (!value) return false;
  if (CONTROL_CHARS_RE.test(value)) return true;
  if (SQL_INJECTION_PATTERNS.some((re) => re.test(value))) return true;
  if (HTML_SCRIPT_PATTERNS.some((re) => re.test(value))) return true;
  return false;
}

export function validateBookingField(
  field: BookingFieldName,
  rawValue: string,
): string | null {
  const value = rawValue.trim();

  if (hasSuspiciousInjection(value)) {
    return "Invalid characters or unsafe input detected.";
  }

  switch (field) {
    case "customerName": {
      if (!value) {
        return "Please enter your full name.";
      }
      if (value.length < 2 || value.length > 80) {
        return "Full name must be between 2 and 80 characters.";
      }
      if (/^[=+\-@]/.test(value)) {
        return "Full name cannot start with symbols.";
      }
      if (!NAME_RE.test(value) || !TWO_LETTERS_RE.test(value)) {
        return "Please enter a valid name using letters only.";
      }
      return null;
    }

    case "phone": {
      if (!value) {
        return "Please enter your mobile number.";
      }
      if (!PHONE_CHARS_RE.test(value)) {
        return "Please enter a valid mobile number (e.g. 0917 123 4567).";
      }
      const digitsOnly = value.replace(/\D/g, "");
      if (
        !PH_MOBILE_RE.test(digitsOnly) &&
        (digitsOnly.length < 10 || digitsOnly.length > 15)
      ) {
        return "Please enter a valid 11-digit mobile number (e.g. 0917 123 4567).";
      }
      return null;
    }

    case "instagramHandle": {
      if (!value) return null;
      if (!IG_HANDLE_RE.test(value)) {
        return "Instagram username may only use letters, numbers, periods, and underscores.";
      }
      const bare = value.replace(/^@/, "");
      if (bare.startsWith(".") || bare.endsWith(".") || bare.includes("..")) {
        return "Please enter a valid Instagram username.";
      }
      return null;
    }

    case "email": {
      if (!value) return null;
      if (value.length > 120 || !EMAIL_RE.test(value)) {
        return "Please enter a valid email address.";
      }
      return null;
    }

    case "dateOfBirth": {
      if (!value) {
        return "Please enter your date of birth.";
      }
      if (value.length > 30) {
        return "Date of birth must be 30 characters or fewer.";
      }
      if (/^[=+\-@]/.test(value)) {
        return "Invalid date of birth format.";
      }
      return null;
    }

    case "clientAddress": {
      if (!value) {
        return "Please enter your address.";
      }
      if (value.length < 3 || value.length > 200) {
        return "Address must be between 3 and 200 characters.";
      }
      if (/^[=+\-@]/.test(value)) {
        return "Address cannot start with symbols.";
      }
      return null;
    }

    case "notes": {
      if (!value) return null;
      if (value.length > 500) {
        return "Notes must be 500 characters or fewer.";
      }
      if (/^[=+]/.test(value)) {
        return "Notes cannot start with = or +.";
      }
      return null;
    }
  }
}

export function validateBookingDetails(input: BookingDetailsInput): {
  valid: boolean;
  errors: BookingFieldErrors;
  firstError: string | null;
} {
  const errors: BookingFieldErrors = {};
  const fields: BookingFieldName[] = [
    "customerName",
    "phone",
    "instagramHandle",
    "email",
    "dateOfBirth",
    "clientAddress",
    "notes",
  ];

  let firstError: string | null = null;
  for (const field of fields) {
    const err = validateBookingField(field, input[field]);
    if (err) {
      errors[field] = err;
      if (!firstError) {
        firstError = err;
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    firstError,
  };
}
