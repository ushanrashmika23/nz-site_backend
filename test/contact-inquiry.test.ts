import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import bcrypt from "bcryptjs";
import { ALL_PERMISSIONS } from "../src/config/permissions";
import { app } from "../src/app";
import { disconnectPrisma, prisma } from "../src/config/prisma";

interface InquiryRecord {
  id: string;
  clientName: string;
  clientEmail: string;
  projectType: string;
  details: string;
  isReplied: boolean;
  repliedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

let server: ReturnType<typeof app.listen>;
let baseUrl: string;
let createdId: string;
let testAdminId: string;
let authToken: string;

before(async () => {
  const suffix = Date.now();
  const password = "TestPassword123!";
  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await prisma.user.create({
    data: {
      username: `inquiry_test_${suffix}`,
      email: `inquiry_test_${suffix}@example.com`,
      passwordHash,
      role: "SUPER_ADMIN",
      permissions: JSON.stringify(ALL_PERMISSIONS),
    },
  });
  testAdminId = admin.id;

  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: admin.username,
      password,
    }),
  });
  const loginData = (await loginRes.json()) as { token: string };
  authToken = loginData.token;
});

after(async () => {
  if (createdId) {
    await prisma.contactInquiry.deleteMany({ where: { id: createdId } });
  }
  if (testAdminId) {
    await prisma.user.deleteMany({ where: { id: testAdminId } });
  }
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  await disconnectPrisma();
});

describe("ContactInquiry CRUD endpoints (/api/v1/inquiries)", () => {
  it("POST /api/v1/inquiries returns 400 on invalid payload", async () => {
    const res = await fetch(`${baseUrl}/api/v1/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientName: "", clientEmail: "bad-email" }),
    });
    assert.equal(res.status, 400);
    const data = (await res.json()) as { error: string };
    assert.equal(data.error, "Validation failed");
  });

  it("POST /api/v1/inquiries creates a new inquiry", async () => {
    const payload = {
      clientName: "Alice Perera",
      clientEmail: "alice@example.com",
      projectType: "Web Application",
      details: "Need a Next.js + Node.js marketing and inquiry platform.",
    };

    const res = await fetch(`${baseUrl}/api/v1/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    assert.equal(res.status, 201);
    const data = (await res.json()) as { inquiry: InquiryRecord };
    assert.ok(data.inquiry.id);
    assert.equal(data.inquiry.clientName, payload.clientName);
    assert.equal(data.inquiry.clientEmail, payload.clientEmail);
    assert.equal(data.inquiry.projectType, payload.projectType);
    assert.equal(data.inquiry.details, payload.details);
    assert.equal(data.inquiry.isReplied, false);
    assert.equal(data.inquiry.repliedAt, null);
    createdId = data.inquiry.id;
  });

  it("GET /api/v1/inquiries lists inquiries and supports ?isReplied filter", async () => {
    const allRes = await fetch(`${baseUrl}/api/v1/inquiries`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(allRes.status, 200);
    const allData = (await allRes.json()) as { inquiries: InquiryRecord[] };
    assert.ok(allData.inquiries.some((item) => item.id === createdId));

    const unrepliedRes = await fetch(
      `${baseUrl}/api/v1/inquiries?isReplied=false`,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    assert.equal(unrepliedRes.status, 200);
    const unrepliedData = (await unrepliedRes.json()) as {
      inquiries: InquiryRecord[];
    };
    assert.ok(unrepliedData.inquiries.some((item) => item.id === createdId));
  });

  it("GET /api/v1/inquiries/:id returns the inquiry and 404 for unknown ID", async () => {
    const res = await fetch(`${baseUrl}/api/v1/inquiries/${createdId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(res.status, 200);
    const data = (await res.json()) as { inquiry: InquiryRecord };
    assert.equal(data.inquiry.id, createdId);

    const notFoundRes = await fetch(
      `${baseUrl}/api/v1/inquiries/nonexistent-id`,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    assert.equal(notFoundRes.status, 404);
  });

  it("PATCH /api/v1/inquiries/:id updates fields and auto-sets repliedAt", async () => {
    const res = await fetch(`${baseUrl}/api/v1/inquiries/${createdId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        isReplied: true,
        details: "Updated scope: includes Cloudflare R2 media uploads.",
      }),
    });

    assert.equal(res.status, 200);
    const data = (await res.json()) as { inquiry: InquiryRecord };
    assert.equal(data.inquiry.isReplied, true);
    assert.ok(data.inquiry.repliedAt !== null);
    assert.equal(
      data.inquiry.details,
      "Updated scope: includes Cloudflare R2 media uploads."
    );
  });

  it("DELETE /api/v1/inquiries/:id deletes the inquiry", async () => {
    const delRes = await fetch(`${baseUrl}/api/v1/inquiries/${createdId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(delRes.status, 200);
    const delData = (await delRes.json()) as { deleted: boolean; id: string };
    assert.equal(delData.deleted, true);
    assert.equal(delData.id, createdId);

    const checkRes = await fetch(`${baseUrl}/api/v1/inquiries/${createdId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(checkRes.status, 404);
    createdId = "";
  });
});
