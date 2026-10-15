import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../../src/app.js";

const runIntegration =
  Boolean(process.env.DATABASE_URL ?? process.env.POSTGRES_URI) &&
  process.env.SKIP_INTEGRATION !== "1";

describe.skipIf(!runIntegration)("API integration — auth & articles", () => {
  let app: FastifyInstance;
  const unique = Date.now();
  const email = `vitest-${unique}@example.com`;
  const password = "testpass123";
  let sessionToken: string;
  let articleId: string;
  let articleSlug: string;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  async function issueCode(targetEmail: string): Promise<string> {
    const send = await app.inject({
      method: "POST",
      url: "/api/auth/email-verifications",
      payload: { email: targetEmail },
    });
    expect(send.statusCode).toBe(200);
    const preview = await app.inject({
      method: "GET",
      url: `/api/auth/email-verifications/preview?email=${encodeURIComponent(targetEmail)}`,
    });
    expect(preview.statusCode).toBe(200);
    return (preview.json() as { code: string }).code;
  }

  it("POST /api/auth/register rejects a missing code", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email,
        password,
        displayName: `Vitest User ${unique}`,
      },
    });
    expect(res.statusCode).toBe(400);
  });

  it("POST /api/auth/register rejects a wrong code", async () => {
    const target = `wrong-${unique}@example.com`;
    const code = await issueCode(target);
    const wrong = code === "000000" ? "111111" : "000000";
    const res = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: target,
        password,
        displayName: `Wrong Code ${unique}`,
        code: wrong,
      },
    });
    expect(res.statusCode).toBe(400);
    expect((res.json() as { error: { code: string } }).error.code).toBe("INVALID_CODE");
  });

  it("POST /api/auth/register returns sessionToken after the email code", async () => {
    const code = await issueCode(email);
    const res = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email,
        password,
        displayName: `Vitest User ${unique}`,
        code,
      },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json() as { user: { id: string }; sessionToken: string };
    expect(body.sessionToken).toBeTruthy();
    expect(body.user.id).toBeTruthy();
    sessionToken = body.sessionToken;

    const reused = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: `other-${unique}@example.com`,
        password,
        displayName: `Other ${unique}`,
        code,
      },
    });
    expect(reused.statusCode).toBe(400);

    const taken = await app.inject({
      method: "POST",
      url: "/api/auth/email-verifications",
      payload: { email },
    });
    expect(taken.statusCode).toBe(409);
  });

  it("POST /api/auth/email-verifications enforces the resend cooldown", async () => {
    const target = `cooldown-${unique}@example.com`;
    await issueCode(target);
    const again = await app.inject({
      method: "POST",
      url: "/api/auth/email-verifications",
      payload: { email: target },
    });
    expect(again.statusCode).toBe(429);
    expect((again.json() as { error: { code: string } }).error.code).toBe("CODE_RECENTLY_SENT");
  });

  it("GET /api/auth/me requires Bearer token", async () => {
    const unauthorized = await app.inject({
      method: "GET",
      url: "/api/auth/me",
    });
    expect(unauthorized.statusCode).toBe(401);

    const authorized = await app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: { authorization: `Bearer ${sessionToken}` },
    });
    expect(authorized.statusCode).toBe(200);
    const me = authorized.json() as { user: { email: string } };
    expect(me.user.email).toBe(email);
  });

  it("POST /api/articles returns 401 without auth", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/articles",
      payload: {
        title: "Should Fail",
        content: { type: "doc", content: [{ type: "paragraph" }] },
        domains: ["structural"],
        status: "draft",
      },
    });
    expect(res.statusCode).toBe(401);
  });

  it("POST /api/articles creates draft with Location header", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/articles",
      headers: { authorization: `Bearer ${sessionToken}` },
      payload: {
        title: `Integration Draft ${unique}`,
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Draft body" }],
            },
          ],
        },
        domains: ["structural"],
        status: "draft",
      },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json() as { article: { id: string; slug: string; status: string } };
    expect(body.article.status).toBe("draft");
    expect(res.headers.location).toBe(`/api/articles/${body.article.id}`);
    articleId = body.article.id;
    articleSlug = body.article.slug;
  });

  it("GET /api/articles?authorId=me lists draft for author", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/articles?authorId=me&status=draft",
      headers: { authorization: `Bearer ${sessionToken}` },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { items: { id: string }[] };
    expect(body.items.some((a) => a.id === articleId)).toBe(true);
  });

  it("GET /api/articles/by-slug/:slug hides draft from anonymous", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/api/articles/by-slug/${articleSlug}`,
    });
    expect(res.statusCode).toBe(404);
  });

  it("GET /api/articles/by-slug/:slug allows owner to read draft", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/api/articles/by-slug/${articleSlug}`,
      headers: { authorization: `Bearer ${sessionToken}` },
    });
    expect(res.statusCode).toBe(200);
  });

  it("PATCH /api/articles/:articleId updates draft", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/api/articles/${articleId}`,
      headers: { authorization: `Bearer ${sessionToken}` },
      payload: {
        title: `Updated Draft ${unique}`,
        status: "draft",
      },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { article: { title: string } };
    expect(body.article.title).toBe(`Updated Draft ${unique}`);
  });

  it("POST /api/articles/:articleId/likes allows one like per user", async () => {
    const publish = await app.inject({
      method: "PATCH",
      url: `/api/articles/${articleId}`,
      headers: { authorization: `Bearer ${sessionToken}` },
      payload: { status: "published" },
    });
    expect(publish.statusCode).toBe(200);

    const like1 = await app.inject({
      method: "POST",
      url: `/api/articles/${articleId}/likes`,
      headers: { authorization: `Bearer ${sessionToken}` },
    });
    expect(like1.statusCode).toBe(200);
    const first = like1.json() as { created: boolean; likeCount: number };
    expect(first.created).toBe(true);

    const like2 = await app.inject({
      method: "POST",
      url: `/api/articles/${articleId}/likes`,
      headers: { authorization: `Bearer ${sessionToken}` },
    });
    expect(like2.statusCode).toBe(200);
    const second = like2.json() as { created: boolean; likeCount: number };
    expect(second.created).toBe(false);
    expect(second.likeCount).toBe(first.likeCount);
  });

  it("POST /api/auth/logout invalidates session", async () => {
    const logout = await app.inject({
      method: "POST",
      url: "/api/auth/logout",
      headers: { authorization: `Bearer ${sessionToken}` },
    });
    expect(logout.statusCode).toBe(204);

    const me = await app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: { authorization: `Bearer ${sessionToken}` },
    });
    expect(me.statusCode).toBe(401);
  });
});
