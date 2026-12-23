import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import RefreshToken from "../src/models/refreshToken.model.js";

const testUser = {
  name: "Test Candidate",
  email: "candidate@example.com",
  password: "Test@12345",
};

const getRefreshCookie = (
  response: request.Response
): string => {
  const cookies = response.headers["set-cookie"];

  if (!Array.isArray(cookies)) {
    throw new Error("Refresh cookie not found");
  }

  const cookie = cookies.find((value: string) =>
    value.startsWith("refreshToken=")
  );

  if (!cookie) {
    throw new Error("Refresh cookie not found");
  }

  return cookie.split(";")[0]!;
};

const loginAndGetCookie = async (): Promise<string> => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: testUser.email,
      password: testUser.password,
    });

  expect(response.status).toBe(200);

  return getRefreshCookie(response);
};

describe("Authentication API", () => {
  describe("Registration", () => {
    it("should register a new candidate", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.role).toBe("candidate");
      expect(response.body.data).not.toHaveProperty("password");
    });

    it("should reject duplicate email", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(testUser);

      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.status).toBe(409);
    });

    it("should reject an invalid email", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          ...testUser,
          email: "invalid-email",
        });

      expect(response.status).toBe(400);
    });

    it("should reject a short password", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          ...testUser,
          password: "123",
        });

      expect(response.status).toBe(400);
    });
  });

  describe("Login", () => {
    beforeEach(async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.status).toBe(201);
    });

    it("should login with valid credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toEqual(
        expect.any(String)
      );
      expect(response.headers["set-cookie"]).toBeDefined();
    });

    it("should reject an incorrect password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: "WrongPassword123",
        });

      expect(response.status).toBe(401);
    });
  });

  describe("Protected routes", () => {
    it("should reject requests without a token", async () => {
      const response = await request(app)
        .get("/api/users/me");

      expect(response.status).toBe(401);
    });

    it("should reject an invalid token", async () => {
      const response = await request(app)
        .get("/api/users/me")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
    });
  });
});

describe("Session management", () => {
  beforeEach(async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(testUser);

    expect(response.status).toBe(201);
  });

  it("should refresh the access token", async () => {
    const agent = request.agent(app);

    const login = await agent
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(login.status).toBe(200);

    const response = await agent
      .post("/api/auth/refresh");

    expect(response.status).toBe(200);
    expect(response.body.data.token).toEqual(
      expect.any(String)
    );

    expect(response.headers["set-cookie"]).toBeDefined();
    expect(response.headers["set-cookie"]).not.toEqual(
      login.headers["set-cookie"]
    );
  });

  it("should reject refresh without a cookie", async () => {
    const response = await request(app)
      .post("/api/auth/refresh");

    expect(response.status).toBe(401);
  });

  it("should invalidate the session after logout", async () => {
    const agent = request.agent(app);

    const login = await agent
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(login.status).toBe(200);

    const logout = await agent
      .post("/api/auth/logout");

    expect(logout.status).toBe(200);

    const refresh = await agent
      .post("/api/auth/refresh");

    expect(refresh.status).toBe(401);
  });

  it("should allow authenticated users to access their profile", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(login.status).toBe(200);

    const response = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${login.body.data.token}`);

    expect(response.status).toBe(200);
  });

  it("should prevent candidates from accessing recruiter routes", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(login.status).toBe(200);

    const response = await request(app)
      .get("/api/jobs/my")
      .set("Authorization", `Bearer ${login.body.data.token}`);

    expect(response.status).toBe(403);
  });

  it("should handle concurrent refresh requests", async () => {
    const cookie = await loginAndGetCookie();

    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(app)
          .post("/api/auth/refresh")
          .set("Cookie", cookie)
      )
    );

    for (const response of responses) {
      expect(response.status).toBe(200);
    }

    const cookies = responses.map(getRefreshCookie);

    expect(new Set(cookies).size).toBe(1);
    expect(cookies[0]).not.toBe(cookie);
  });

  it("should recover using the previous refresh token", async () => {
    const originalCookie = await loginAndGetCookie();

    const first = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", originalCookie);

    expect(first.status).toBe(200);

    const second = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", originalCookie);

    expect(second.status).toBe(200);
    expect(getRefreshCookie(second)).toBe(
      getRefreshCookie(first)
    );
  });
  
  it("should not rotate again during the grace period", async () => {
    const originalCookie = await loginAndGetCookie();

    const first = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", originalCookie);

    expect(first.status).toBe(200);

    const rotatedCookie = getRefreshCookie(first);

    const second = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", rotatedCookie);

    expect(second.status).toBe(200);
    expect(getRefreshCookie(second)).toBe(rotatedCookie);
  });

  it("should reject the previous token after the grace period", async () => {
    const originalCookie = await loginAndGetCookie();

    const first = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", originalCookie);

    expect(first.status).toBe(200);

    await RefreshToken.updateMany(
      {},
      {
        rotationGraceUntil: new Date(Date.now() - 1000),
      }
    );

    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", originalCookie);

    expect(response.status).toBe(401);
  });

  it("should invalidate the session when logging out with the previous token", async () => {
    const originalCookie = await loginAndGetCookie();

    const first = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", originalCookie);

    expect(first.status).toBe(200);

    const rotatedCookie = getRefreshCookie(first);

    const logout = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", originalCookie);

    expect(logout.status).toBe(200);

    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", rotatedCookie);

    expect(response.status).toBe(401);
 });
});