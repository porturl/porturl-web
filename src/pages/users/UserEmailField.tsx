import { Controller, type Control } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { TextField } from "@mui/material";
import type { UserFormValues } from "./types";

const MAX_EMAIL_BYTES = 254;
const MAX_LOCAL_PART_BYTES = 64;
const UNICODE_WHITESPACE = /\s/;
const utf8Encoder = new TextEncoder();

const utf8ByteLength = (value: string): number =>
  utf8Encoder.encode(value).length;

const isControlChar = (code: number): boolean => code < 0x20 || code === 0x7f;

const isValidLocalPart = (local: string): boolean => {
  if (local.startsWith('"')) {
    if (local.length < 3 || !local.endsWith('"')) {
      return false;
    }
    for (let i = 1; i < local.length - 1; i++) {
      const code = local.charCodeAt(i);
      if (isControlChar(code)) {
        return false;
      }
      if (local[i] === "\\") {
        if (i + 1 >= local.length - 1) {
          return false;
        }
        i += 1;
        if (isControlChar(local.charCodeAt(i))) {
          return false;
        }
      } else if (local[i] === '"') {
        return false;
      }
    }
    return true;
  }
  if (local.startsWith(".") || local.endsWith(".")) {
    return false;
  }
  let previousDot = false;
  for (let i = 0; i < local.length; i++) {
    const ch = local[i];
    const code = local.charCodeAt(i);
    if (
      code <= 0x20 ||
      code === 0x7f ||
      UNICODE_WHITESPACE.test(ch) ||
      ch === "@" ||
      ch === '"'
    ) {
      return false;
    }
    if (ch === ".") {
      if (previousDot) {
        return false;
      }
      previousDot = true;
    } else {
      previousDot = false;
    }
  }
  return true;
};

const isValidDomain = (domain: string): boolean => {
  if (domain.startsWith(".") || domain.endsWith(".")) {
    return false;
  }
  let hasDot = false;
  let previousDot = false;
  for (let i = 0; i < domain.length; i++) {
    const ch = domain[i];
    const code = domain.charCodeAt(i);
    if (
      code <= 0x20 ||
      code === 0x7f ||
      UNICODE_WHITESPACE.test(ch) ||
      ch === "@"
    ) {
      return false;
    }
    if (ch === ".") {
      if (previousDot) {
        return false;
      }
      hasDot = true;
      previousDot = true;
    } else {
      previousDot = false;
    }
  }
  return hasDot;
};

const isValidEmail = (email: string): boolean => {
  if (utf8ByteLength(email) > MAX_EMAIL_BYTES) {
    return false;
  }
  const atIndex = email.lastIndexOf("@");
  if (atIndex <= 0 || atIndex === email.length - 1) {
    return false;
  }
  const local = email.slice(0, atIndex);
  if (utf8ByteLength(local) > MAX_LOCAL_PART_BYTES) {
    return false;
  }
  return isValidLocalPart(local) && isValidDomain(email.slice(atIndex + 1));
};

interface UserEmailFieldProps {
  control: Control<UserFormValues>;
  helperHint?: string;
}

export const UserEmailField = ({
  control,
  helperHint,
}: UserEmailFieldProps) => {
  const { t } = useTranslation();

  return (
    <Controller
      name="email"
      control={control}
      rules={{
        validate: (value) => {
          const trimmed = value.trim();
          if (!trimmed) {
            return t("validation.required");
          }
          if (!isValidEmail(trimmed)) {
            return t("validation.email");
          }
          return true;
        },
      }}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          required
          fullWidth
          type="email"
          label={t("resources.users.fields.email")}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? helperHint}
          slotProps={{
            htmlInput: {
              autoComplete: "email",
              autoCorrect: "off",
              autoCapitalize: "none",
              spellCheck: false,
              enterKeyHint: "done",
            },
          }}
        />
      )}
    />
  );
};
