
const encoder = new TextEncoder();

async function sign(secret, value) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(value)
  );

  return btoa(
    String.fromCharCode(...new Uint8Array(signature))
  );
}

async function verify(secret, value, signature) {
  if (!signature) return false;

  const expected = await sign(secret, value);

  if (signature.length !== expected.length) return false;

  let difference = 0;

  for (let i = 0; i < signature.length; i++) {
    difference |= signature.charCodeAt(i) ^ expected.charCodeAt(i);
  }

  return difference === 0;
}

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);

  // Handle password submission
  if (url.pathname === "/__unlock" && request.method === "POST") {
    if (!env.ANNIVERSARY_PASSWORD || !env.COOKIE_SECRET) {
      return new Response("Site not configured", { status: 503 });
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return new Response("Bad request", { status: 400 });
    }

    if (body?.password !== env.ANNIVERSARY_PASSWORD) {
      return new Response("Unauthorized", {
        status: 401,
        headers: { "Cache-Control": "no-store" }
      });
    }

    const expires = String(
      Math.floor(Date.now() / 1000) + 2592000
    );

    const signature = await sign(env.COOKIE_SECRET, expires);

    return new Response("OK", {
      status: 200,
      headers: {
        "Set-Cookie": `universe_access=${expires}.${signature}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`,
        "Cache-Control": "no-store"
      }
    });
  }

  // Check authentication cookie
  const cookies = request.headers.get("Cookie") || "";

  const cookie = cookies
    .split(";")
    .map(item => item.trim())
    .find(item => item.startsWith("universe_access="));

  let authenticated = false;

  if (cookie && env.COOKIE_SECRET) {
    const token = cookie.substring("universe_access=".length);
    const [expires, signature] = token.split(".");

    if (
      expires &&
      /^\d+$/.test(expires) &&
      Number(expires) > Math.floor(Date.now() / 1000) &&
      await verify(env.COOKIE_SECRET, expires, signature)
    ) {
      authenticated = true;
    }
  }

  // Send authenticated visitors to the actual website
  if (url.pathname === "/" && authenticated) {
    return Response.redirect(
      new URL("/home.html", request.url),
      302
    );
  }

  // Unauthenticated visitors can access only the login page
  if (url.pathname === "/" && !authenticated) {
    return next();
  }

  // Allow all other files only after authentication
  if (authenticated) {
    return next();
  }

  return new Response("Authentication required", {
    status: 401,
    headers: { "Cache-Control": "no-store" }
  });
}

