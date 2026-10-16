export const CALLOUT_KINDS = ["note", "code", "example"] as const;

export type CalloutKind = (typeof CALLOUT_KINDS)[number];

export function normalizeCalloutKind(value: unknown): CalloutKind {
  return CALLOUT_KINDS.includes(value as CalloutKind) ? (value as CalloutKind) : "note";
}
