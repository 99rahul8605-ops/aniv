const encoder = new TextEncoder();
async function hmac(secret, value) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}
export async function onRequest({request, env, next}) {
  const url = new URL(request.url);
  if (url.pathname === "/__unlock" && request.method === "POST") {
    let body; try { body = await request.json(); } catch { return new Response("Bad request",{status:400}); }
    if (!env.ANNIVERSARY_PASSWORD || !env.COOKIE_SECRET) return new Response("Site not configured",{status:503});
    if (body.password !== env.ANNIVERSARY_PASSWORD) return new Response("Unauthorized",{status:401});
    const expires = Math.floor(Date.now()/1000) + 60*60*24*30;
    const value = `${expires}`;
    const sig = await hmac(env.COOKIE_SECRET,value);
    return new Response("OK",{headers:{"Set-Cookie":`universe_access=${value}.${sig}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`,"Cache-Control":"no-store"}});
  }
  if (url.pathname.startsWith("/assets/") || url.pathname === "/styles.css" || url.pathname === "/script.js" || url.pathname === "/_routes.json") return next();
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|; )universe_access=([^;]+)/);
  if (match && env.COOKIE_SECRET) {
    const [expires,sig] = match[1].split(".");
    if (expires && Number(expires) > Date.now()/1000 && sig === await hmac(env.COOKIE_SECRET,expires)) return next();
  }
  if (url.pathname === "/") return new Response(await (await env.ASSETS.fetch(new Request(new URL("/index.html",request.url)))).text(),{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
  return new Response("Please open the anniversary website and enter the password.",{status:401});
}