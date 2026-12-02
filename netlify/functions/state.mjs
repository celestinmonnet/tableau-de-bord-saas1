import { connectLambda, getStore } from "@netlify/blobs";

const STORE = "saas1-dashboard";
const KEY = "state";

function expectedCode() {
  return process.env.DASHBOARD_CODE || "";
}

function readCode(event) {
  const h = event.headers || {};
  return (
    h["x-dashboard-code"] ||
    h["X-Dashboard-Code"] ||
    h["x-Dashboard-Code"] ||
    ""
  );
}

export async function handler(event, context) {
  connectLambda(event);

  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };

  const expected = expectedCode();
  if (!expected || readCode(event) !== expected) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ error: "code_invalide" }),
    };
  }

  const store = getStore({ name: STORE, consistency: "strong" });
  const method = event.httpMethod || "GET";

  try {
    if (method === "GET") {
      const raw = await store.get(KEY, { type: "text" });
      if (!raw) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ empty: true, data: null }),
        };
      }
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ empty: false, data: JSON.parse(raw) }),
      };
    }

    if (method === "PUT") {
      let body;
      try {
        body = JSON.parse(event.body || "{}");
      } catch {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "json_invalide" }),
        };
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "payload_invalide" }),
        };
      }
      body._savedAt = Date.now();
      await store.set(KEY, JSON.stringify(body));
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ ok: true, savedAt: body._savedAt }),
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "methode" }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "serveur",
        detail: String(err && err.message ? err.message : err),
      }),
    };
  }
}
