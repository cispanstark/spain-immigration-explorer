import es from "./es.json";
import en from "./en.json";
import type { Locale } from "@/lib/types";

const messages = { es, en } as const;

export function getMessages(locale: Locale) {
  return messages[locale];
}

type Messages = typeof es;

// Dot-notation key type for nested messages
type DotPrefix<T extends string> = T extends "" ? "" : `.${T}`;
type DotNestedKeys<T> = (
  T extends object
    ? { [K in Exclude<keyof T, symbol>]: `${K}${DotPrefix<DotNestedKeys<T[K]>>}` }[Exclude<keyof T, symbol>]
    : ""
) extends infer D
  ? Extract<D, string>
  : never;

export type MessageKey = DotNestedKeys<Messages>;

export function t(locale: Locale, key: MessageKey): string {
  const msgs = messages[locale];
  const keys = key.split(".");
  let result: unknown = msgs;
  for (const k of keys) {
    if (result && typeof result === "object" && k in result) {
      result = (result as Record<string, unknown>)[k];
    } else {
      return key;
    }
  }
  return typeof result === "string" ? result : key;
}
