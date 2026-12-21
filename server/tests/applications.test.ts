import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../src/app.js";
import User from "../src/models/user.model.js";

describe("Application API", () => {
  let recruiterToken: string;
  let candidateToken: string;
  let jobId: string;

  beforeEach(async () => {
    // Create recruiter
    await User.create({
      name: "Test Recruiter",
      email: "recruiter@example.com",
      password: await bcrypt.hash("Test@12345", 12),
      role: "recruiter",
    });

    const recruiterLogin = await request(app)
      .post("/api/auth/login")
      .send({
        email: "recruiter@example.com",
        password: "Test@12345",
      });

    expect(recruiterLogin.status).toBe(200);

    recruiterToken = recruiterLogin.body.data.token;

    // Register candidate
    const registered = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Candidate",
        email: "candidate@example.com",
        password: "Test@12345",
      });

    expect(registered.status).toBe(201);

    const candidateLogin = await request(app)
      .post("/api/auth/login")
      .send({
        email: "candidate@example.com",
        password: "Test@12345",
      });

    expect(candidateLogin.status).toBe(200);

    candidateToken = candidateLogin.body.data.token;

    // Create job
    const job = await request(app)
      .post("/api/jobs")
      .set("Authorization", `Bearer ${recruiterToken}`)
      .send({
        title: "Backend Developer",
        description: "Looking for an experienced Node.js developer.",
        company: "HireFlow",
        location: "Gurugram",
        employmentType: "full-time",
        skills: ["Node.js", "MongoDB"],
      });

    expect(job.status).toBe(201);

    jobId = job.body.data._id;
  });

  it("should allow a candidate to apply for a job", async () => {
    const response = await request(app)
      .post(`/api/applications/jobs/${jobId}`)
      .set("Authorization", `Bearer ${candidateToken}`)
      .send({
        resume: "https://example.com/resume.pdf",
        coverLetter: "I am interested in this position.",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("applied");
  });

  it("should reject duplicate applications", async () => {
    const first = await request(app)
      .post(`/api/applications/jobs/${jobId}`)
      .set("Authorization", `Bearer ${candidateToken}`)
      .send({});

    expect(first.status).toBe(201);

    const response = await request(app)
      .post(`/api/applications/jobs/${jobId}`)
      .set("Authorization", `Bearer ${candidateToken}`)
      .send({});

    expect(response.status).toBe(409);
  });

  it("should prevent recruiters from applying", async () => {
    const response = await request(app)
      .post(`/api/applications/jobs/${jobId}`)
      .set("Authorization", `Bearer ${recruiterToken}`)
      .send({});

    expect(response.status).toBe(403);
  });

  it("should reject unauthenticated applications", async () => {
    const response = await request(app)
      .post(`/api/applications/jobs/${jobId}`)
      .send({});

    expect(response.status).toBe(401);
  });

  it("should return the candidate's applications", async () => {
    const applied = await request(app)
      .post(`/api/applications/jobs/${jobId}`)
      .set("Authorization", `Bearer ${candidateToken}`)
      .send({});

    expect(applied.status).toBe(201);

    const response = await request(app)
      .get("/api/applications/my")
      .set("Authorization", `Bearer ${candidateToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });

  it("should allow a recruiter to view job applicants", async () => {
  const applied = await request(app)
    .post(`/api/applications/jobs/${jobId}`)
    .set("Authorization", `Bearer ${candidateToken}`)
    .send({});

  expect(applied.status).toBe(201);

  const response = await request(app)
    .get(`/api/applications/jobs/${jobId}/applicants`)
    .set("Authorization", `Bearer ${recruiterToken}`);

  expect(response.status).toBe(200);
  expect(response.body.data).toHaveLength(1);
  expect(response.body.data[0].candidate.email).toBe(
    "candidate@example.com"
  );
});

it("should allow a recruiter to update application status", async () => {
  const applied = await request(app)
    .post(`/api/applications/jobs/${jobId}`)
    .set("Authorization", `Bearer ${candidateToken}`)
    .send({});

  expect(applied.status).toBe(201);

  const applicationId = applied.body.data._id;

  const response = await request(app)
    .patch(
      `/api/applications/jobs/${jobId}/applications/${applicationId}/status`
    )
    .set("Authorization", `Bearer ${recruiterToken}`)
    .send({ status: "shortlisted" });

  expect(response.status).toBe(200);
  expect(response.body.data.status).toBe("shortlisted");
});

it("should prevent candidates from viewing job applicants", async () => {
  const response = await request(app)
    .get(`/api/applications/jobs/${jobId}/applicants`)
    .set("Authorization", `Bearer ${candidateToken}`);

  expect(response.status).toBe(403);
});

it("should prevent candidates from updating application status", async () => {
  const applied = await request(app)
    .post(`/api/applications/jobs/${jobId}`)
    .set("Authorization", `Bearer ${candidateToken}`)
    .send({});

  expect(applied.status).toBe(201);

  const applicationId = applied.body.data._id;

  const response = await request(app)
    .patch(
      `/api/applications/jobs/${jobId}/applications/${applicationId}/status`
    )
    .set("Authorization", `Bearer ${candidateToken}`)
    .send({ status: "hired" });

  expect(response.status).toBe(403);
  });
});