import { env } from "../config/env";

export interface D1QueryResult<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: Record<string, unknown>;
}

interface D1ApiResponse<T> {
  success: boolean;
  errors: Array<{ code: number; message: string }>;
  result: Array<D1QueryResult<T>>;
}

export function isD1Configured(): boolean {
  return Boolean(
    env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_API_TOKEN && env.D1_DATABASE_ID
  );
}

/**
 * Executes parameterized SQL against Cloudflare D1 via the Cloudflare REST API.
 */
export async function queryD1<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<D1QueryResult<T>> {
  if (!isD1Configured()) {
    throw new Error(
      "Missing Cloudflare D1 credentials (CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, D1_DATABASE_ID)."
    );
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/d1/database/${env.D1_DATABASE_ID}/query`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql, params }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Cloudflare D1 HTTP error (${response.status}): ${text}`);
  }

  const payload = (await response.json()) as D1ApiResponse<T>;
  if (!payload.success || !payload.result?.[0]) {
    const message = payload.errors?.[0]?.message ?? "Unknown D1 query error";
    throw new Error(`Cloudflare D1 query failed: ${message}`);
  }

  return payload.result[0];
}
