import { getStore } from "@netlify/blobs";

const STORE = "saas1-dashboard";
const KEY = "state";

function codeOk(req) {
  const expected = process.env.DASHBOARD_CODE || "";
  if (!expected) return false;
  const got =
    req.headers.get("x-dashboard-code") ||
    req.headers.get("X-Dashboard-Code") ||
    "";
  return got === expected;
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export default async (req) => {
  if (!codeOk(req)) {
    return json(401, { error: "code_invalide" });
  }

  const store = getStore(STORE);

  if (req.method === "GET") {
    const raw = await store.get(KEY, { type: "text" });
    if (!raw) {
      return json(200, { empty: true, data: null });
    }
    try {
      return json(200, { empty: false, data: JSON.parse(raw) });
    } catch {
      return json(500, { error: "donnees_corrompues" });
    }
  }

  if (req.method === "PUT") {
    let body;
    try {
      body = await req.json();
    } catch {
      return json(400, { error: "json_invalide" });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json(400, { error: "payload_invalide" });
    }
    body._savedAt = Date.now();
    await store.set(KEY, JSON.stringify(body));
    return json(200, { ok: true, savedAt: body._savedAt });
  }

  return json(405, { error: "methode" });
};

export const config = {
  path: "/api/state",
};
