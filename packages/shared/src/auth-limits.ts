/** RFC 5321 practical maximum; keep API and forms aligned. */
export const AUTH_EMAIL_MAX_LENGTH = 254;

export const AUTH_PASSWORD_MIN_LENGTH = 8;
export const AUTH_PASSWORD_MAX_LENGTH = 128;

export const AUTH_DISPLAY_NAME_MIN_LENGTH = 2;
export const AUTH_DISPLAY_NAME_MAX_LENGTH = 80;

/** Login name. Stored lowercase. Existing profile addresses may be longer. */
export const AUTH_USERNAME_MIN_LENGTH = 3;
export const AUTH_USERNAME_MAX_LENGTH = 32;
export const AUTH_USERNAME_STORED_MAX_LENGTH = 48;

/** Numeric email verification code. Kept for a later email step. */
export const AUTH_EMAIL_CODE_LENGTH = 6;
