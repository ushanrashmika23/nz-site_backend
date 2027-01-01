import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import bcrypt from "bcryptjs";
import { ALL_PERMISSIONS, PERMISSIONS } from "../src/config/permissions";
import { app } from "../src/app";
import { disconnectPrisma, prisma } from "../src/config/prisma";

let server: ReturnType<typeof app.listen>;
let baseUrl: string;
let superAdminId: string;
let superAdminToken: string;
let adminId: string;
let adminToken1: string;
let adminToken2: string;

const testPrefix = `test_${Date.now()}`;
const superUsername = `${testPrefix}_super`;
const superEmail = `${testPrefix}_super@example.com`;
const superPassword = "SuperPassword123!";
const adminUsername = `${testPrefix}_admin`;
const adminEmail = `${testPrefix}_admin@example.com`;
const adminPassword = "AdminPassword123!";

before(async () => {
  const passwordHash = await bcrypt.hash(superPassword, 10);
  const superAdmin = await prisma.user.create({
    data: {
      username: superUsername,
      email: superEmail,
      passwordHash,
      role: "SUPER_ADMIN",
      permissions: JSON.stringify(ALL_PERMISSIONS),
    },
  });
  superAdminId = superAdmin.id;

  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  const ids = [superAdminId, adminId].filter(Boolean);
  if (ids.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
  }
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  await disconnectPrisma();
});

describe("Auth, JWT Single-Token Login & RBAC", () => {
  it("SUPER_ADMIN can log in using username or email", async () => {
    const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: superUsername,
        password: superPassword,
      }),
    });
    assert.equal(res.status, 200);
    const data = (await res.json()) as {
      token: string;
      user: { role: string; permissions: string[] };
    };
    assert.ok(data.token);
    assert.equal(data.user.role, "SUPER_ADMIN");
    assert.deepEqual(data.user.permissions, ALL_PERMISSIONS);
    superAdminToken = data.token;
  });

  it("SUPER_ADMIN can create an ADMIN user and access all site routes", async () => {
    const createRes = await fetch(`${baseUrl}/api/v1/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${superAdminToken}`,
      },
      body: JSON.stringify({
        username: adminUsername,
        email: adminEmail,
        password: adminPassword,
        role: "ADMIN",
        permissions: [],
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      user: { id: string; role: string; permissions: string[] };
    };
    adminId = created.user.id;
    assert.equal(created.user.role, "ADMIN");
    assert.deepEqual(created.user.permissions, []);

    const inquiriesRes = await fetch(`${baseUrl}/api/v1/inquiries`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert.equal(inquiriesRes.status, 200);
  });

  it("Single-token login invalidates previous JWT when ADMIN logs in again", async () => {
    // First login using email
    const login1 = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: adminEmail,
        password: adminPassword,
      }),
    });
    assert.equal(login1.status, 200);
    const data1 = (await login1.json()) as { token: string };
    adminToken1 = data1.token;

    // Second login using username
    const login2 = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: adminUsername,
        password: adminPassword,
      }),
    });
    assert.equal(login2.status, 200);
    const data2 = (await login2.json()) as { token: string };
    adminToken2 = data2.token;

    // Old token must be rejected
    const oldMe = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken1}` },
    });
    assert.equal(oldMe.status, 401);

    // New token works
    const newMe = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken2}` },
    });
    assert.equal(newMe.status, 200);
  });

  it("ADMIN without permission gets 403; SUPER_ADMIN granting permission unlocks access", async () => {
    const deniedRes = await fetch(`${baseUrl}/api/v1/inquiries`, {
      headers: { Authorization: `Bearer ${adminToken2}` },
    });
    assert.equal(deniedRes.status, 403);

    // ADMIN cannot access user management
    const usersDenied = await fetch(`${baseUrl}/api/v1/users`, {
      headers: { Authorization: `Bearer ${adminToken2}` },
    });
    assert.equal(usersDenied.status, 403);

    // SUPER_ADMIN grants inquiries:read to ADMIN
    const grantRes = await fetch(
      `${baseUrl}/api/v1/users/${adminId}/permissions`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${superAdminToken}`,
        },
        body: JSON.stringify({
          permissions: [PERMISSIONS.INQUIRIES_READ],
        }),
      }
    );
    assert.equal(grantRes.status, 200);

    // Now ADMIN can read inquiries, but still cannot delete them
    const allowedRes = await fetch(`${baseUrl}/api/v1/inquiries`, {
      headers: { Authorization: `Bearer ${adminToken2}` },
    });
    assert.equal(allowedRes.status, 200);

    const stillDenied = await fetch(`${baseUrl}/api/v1/inquiries/fake-id`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken2}` },
    });
    assert.equal(stillDenied.status, 403);
  });

  it("Logout invalidates the active JWT", async () => {
    const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken2}` },
    });
    assert.equal(logoutRes.status, 200);

    const afterLogout = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken2}` },
    });
    assert.equal(afterLogout.status, 401);
  });
});
