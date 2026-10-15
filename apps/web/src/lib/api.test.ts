import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from "@civblogs/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch } from "./api";

describe("apiFetch", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    document.cookie = `${CSRF_COOKIE_NAME}=csrf-test-token; path=/`;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.cookie = `${CSRF_COOKIE_NAME}=; Max-Age=0; path=/`;
  });

  it("uses credentials include and CSRF header on POST", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    await apiFetch("/api/articles", { method: "POST", body: "{}" });

    expect(fetchMock).toHaveBeenCalledOnce();
    const [, init] = fetchMock.mock.calls[0]!;
    const headers = init?.headers as Headers;
    expect(init?.credentials).toBe("include");
    expect(headers.get(CSRF_HEADER_NAME)).toBe("csrf-test-token");
    expect(init?.cache).toBe("no-store");
  });

  it("throws ApiError with code on failed response", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ error: { message: "Nope", code: "UNAUTHORIZED" } }),
        { status: 401 },
      ),
    );

    await expect(apiFetch("/api/auth/me")).rejects.toMatchObject({
      status: 401,
      code: "UNAUTHORIZED",
    } satisfies Partial<ApiError>);
  });

  it("returns undefined for 204", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    const result = await apiFetch("/api/auth/logout", { method: "POST" });
    expect(result).toBeUndefined();
  });
});
