import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../src/app.js";
import User from "../src/models/user.model.js";

const recruiter = {
  name: "Test Recruiter",
  email: "recruiter@example.com",
  password: "Test@12345",
};

const testJob = {
  title: "Backend Developer",
  description: "Looking for an experienced Node.js developer.",
  company: "HireFlow",
  location: "Gurugram",
  employmentType: "full-time",
  salary: "10-15 LPA",
  skills: ["Node.js", "Express", "MongoDB"],
};

describe("Job API", () => {
  let recruiterToken: string;

  beforeEach(async () => {
    await User.create({
      ...recruiter,
      password: await bcrypt.hash(recruiter.password, 12),
      role: "recruiter",
    });

    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: recruiter.email,
        password: recruiter.password,
      });

    expect(login.status).toBe(200);

    recruiterToken = login.body.data.token;
  });

  it("should allow a recruiter to create a job", async () => {
    const response = await request(app)
      .post("/api/jobs")
      .set("Authorization", `Bearer ${recruiterToken}`)
      .send(testJob);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.title).toBe(testJob.title);
    expect(response.body.data.status).toBe("open");
  });

  it("should reject job creation without authentication", async () => {
    const response = await request(app)
      .post("/api/jobs")
      .send(testJob);

    expect(response.status).toBe(401);
  });

  it("should reject invalid job data", async () => {
    const response = await request(app)
      .post("/api/jobs")
      .set("Authorization", `Bearer ${recruiterToken}`)
      .send({
        ...testJob,
        employmentType: "invalid-type",
      });

    expect(response.status).toBe(400);
  });

  it("should return publicly available jobs", async () => {
    const created = await request(app)
      .post("/api/jobs")
      .set("Authorization", `Bearer ${recruiterToken}`)
      .send(testJob);

    expect(created.status).toBe(201);

    const response = await request(app)
      .get("/api/jobs");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.totalJobs).toBe(1);
  });

  it("should return a job by its ID", async () => {
    const created = await request(app)
      .post("/api/jobs")
      .set("Authorization", `Bearer ${recruiterToken}`)
      .send(testJob);

    expect(created.status).toBe(201);

    const response = await request(app)
      .get(`/api/jobs/${created.body.data._id}`);

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe(testJob.title);
  });

  it("should reject job creation by a candidate", async () => {
    const candidate = {
      name: "Test Candidate",
      email: "candidate@example.com",
      password: "Test@12345",
    };

    const registered = await request(app)
      .post("/api/auth/register")
      .send(candidate);

    expect(registered.status).toBe(201);

    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: candidate.email,
        password: candidate.password,
      });

    expect(login.status).toBe(200);

    const response = await request(app)
      .post("/api/jobs")
      .set("Authorization", `Bearer ${login.body.data.token}`)
      .send(testJob);

    expect(response.status).toBe(403);
  });

  it("should allow a recruiter to update their own job", async () => {
  const created = await request(app)
    .post("/api/jobs")
    .set("Authorization", `Bearer ${recruiterToken}`)
    .send(testJob);

  expect(created.status).toBe(201);

  const response = await request(app)
    .put(`/api/jobs/${created.body.data._id}`)
    .set("Authorization", `Bearer ${recruiterToken}`)
    .send({
      title: "Senior Backend Developer",
    });

  expect(response.status).toBe(200);
  expect(response.body.data.title).toBe(
    "Senior Backend Developer"
  );
});

it("should hide closed jobs from public listings", async () => {
  const created = await request(app)
    .post("/api/jobs")
    .set("Authorization", `Bearer ${recruiterToken}`)
    .send(testJob);

  expect(created.status).toBe(201);

  const closed = await request(app)
    .put(`/api/jobs/${created.body.data._id}`)
    .set("Authorization", `Bearer ${recruiterToken}`)
    .send({ status: "closed" });

  expect(closed.status).toBe(200);
  expect(closed.body.data.status).toBe("closed");

  const response = await request(app)
    .get("/api/jobs");

  expect(response.status).toBe(200);
  expect(response.body.data).toHaveLength(0);
});

it("should prevent recruiters from updating another recruiter's job", async () => {
  const created = await request(app)
    .post("/api/jobs")
    .set("Authorization", `Bearer ${recruiterToken}`)
    .send(testJob);

  expect(created.status).toBe(201);

  const secondRecruiter = {
    name: "Second Recruiter",
    email: "recruiter2@example.com",
    password: "Test@12345",
  };

  await User.create({
    ...secondRecruiter,
    password: await bcrypt.hash(secondRecruiter.password, 12),
    role: "recruiter",
  });

  const login = await request(app)
    .post("/api/auth/login")
    .send({
      email: secondRecruiter.email,
      password: secondRecruiter.password,
    });

  expect(login.status).toBe(200);

  const response = await request(app)
    .put(`/api/jobs/${created.body.data._id}`)
    .set("Authorization", `Bearer ${login.body.data.token}`)
    .send({ title: "Unauthorized Update" });

  expect(response.status).toBe(404);

  const original = await request(app)
    .get(`/api/jobs/${created.body.data._id}`);

  expect(original.status).toBe(200);
  expect(original.body.data.title).toBe(testJob.title);
  });
});