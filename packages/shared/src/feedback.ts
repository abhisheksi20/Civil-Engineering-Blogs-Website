/** Inbox that receives feedback. Not stored in the app database. */
export const FEEDBACK_INBOX = "civilblogs.mail@gmail.com";

/** Maximum feedback message length, in characters, after trimming. */
export const FEEDBACK_MESSAGE_MAX_LENGTH = 2000;

/** Plain names for the screens a reader can point to. */
export const FEEDBACK_PAGE_VALUES = [
  "stories",
  "reading",
  "writing",
  "saved",
  "profile",
  "sign-in",
  "join",
  "privacy",
  "unsure",
] as const;

export type FeedbackPage = (typeof FEEDBACK_PAGE_VALUES)[number];

export const FEEDBACK_PAGE_LABELS: Record<FeedbackPage, string> = {
  stories: "The list of stories",
  reading: "Reading a story",
  writing: "Writing a story",
  saved: "Saved stories",
  profile: "My profile",
  "sign-in": "Signing in",
  join: "Creating an account",
  privacy: "Privacy",
  unsure: "I am not sure",
};

export const FEEDBACK_KIND_LABELS = {
  suggestion: "An idea",
  bug: "Something is not working",
} as const;
