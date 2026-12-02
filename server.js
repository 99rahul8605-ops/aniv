const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const PASSWORD = process.env.ANNIVERSARY_PASSWORD;
const SECRET = process.env.COOKIE_SECRET;
const COOKIE = "universe_access";
const MAX_AGE = 30 * 24 * 60 * 60;

if (!PASSWORD || !SECRET || PASSWORD === "ChangeYourPasswordHere") {
    throw new Error("Set a real ANNIVERSARY_PASSWORD and COOKIE_SECRET in .env");
}

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "10kb" }));

function sign(value) {
    return crypto.createHmac("sha256", SECRET)
        .update(value).digest("base64url");
}

function authorized(req) {
    const cookies = (req.headers.cookie || "").split(";").map(x => x.trim());
    const item = cookies.find(x => x.startsWith(COOKIE + "="));
    if (!item) return false;

    const parts = item.substring(COOKIE.length + 1).split(".");
    if (parts.length !== 2) return false;

    const [expires, signature] = parts;
    if (!/^\d+$/.test(expires) || Number(expires) <= Date.now() / 1000) return false;

    const expected = Buffer.from(sign(expires));
    const actual = Buffer.from(signature);

    return actual.length === expected.length &&
        crypto.timingSafeEqual(actual, expected);
}

const attempts = new Map();

app.post("/__unlock", (req, res) => {
    const ip = req.ip;
    const now = Date.now();
    let entry = attempts.get(ip);

    if (!entry || now - entry.start > 15 * 60 * 1000) {
        entry = { count: 0, start: now };
    }

    if (entry.count >= 10) {
        return res.status(429).send("Too many attempts. Try again later.");
    }

    const supplied = String(req.body?.password || "");
    const a = Buffer.from(supplied);
    const b = Buffer.from(PASSWORD);

    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        entry.count++;
        attempts.set(ip, entry);
        return res.status(401).send("Incorrect password");
    }

    attempts.delete(ip);

    const expires = String(Math.floor(now / 1000) + MAX_AGE);
    const token = expires + "." + sign(expires);

    res.setHeader("Set-Cookie",
        `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE}`
    );
    res.setHeader("Cache-Control", "no-store");
    res.sendStatus(200);
});

const loginPage = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Our Little Universe</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff3f5;color:#503b43;font-family:Georgia,serif;padding:20px}.card{width:min(100%,420px);padding:42px 28px;background:#fff;border-radius:24px;text-align:center;box-shadow:0 15px 55px #8b52621a}.sparkle{font-size:32px;color:#d47b91}.eyebrow{letter-spacing:3px;font-size:11px}h1{font-size:36px;margin:15px 0}p{line-height:1.7;color:#806b73}input,button{width:100%;padding:14px;border-radius:12px;font-size:15px}input{border:1px solid #e8cbd4;margin:10px 0 14px}button{border:0;background:#b86c83;color:white;cursor:pointer}label{display:block;text-align:left;font-size:13px}small{display:block;margin-top:22px;color:#a18b92}.error{color:#c03955}
</style>
</head>
<body>
<div class="card">
<div class="sparkle">✦</div>
<p class="eyebrow">A LITTLE PLACE FOR US</p>
<h1>Our Little Universe</h1>
<p>Some memories deserve their own little corner of the world.</p>
<form id="login">
<label for="password">Our secret password</label>
<input id="password" type="password" placeholder="Enter password" required autofocus>
<button id="submit" type="submit">Open our universe</button>
<p id="error" class="error"></p>
</form>
<small>Made with love, just for you.</small>
</div>
<script>
document.getElementById("login").addEventListener("submit",async e=>{
e.preventDefault();
const btn=document.getElementById("submit");
const error=document.getElementById("error");
btn.disabled=true;btn.textContent="Opening...";
error.textContent="";
try{
const r=await fetch("/__unlock",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:document.getElementById("password").value})});
if(r.ok) location.href="/";
else error.textContent=r.status===429?"Too many attempts. Try later.":"That password did not work. Try again.";
}catch(e){error.textContent="Could not connect. Try again."}
btn.disabled=false;btn.textContent="Open our universe";
});
</script>
</body>
</html>`;

app.get("/", (req, res) => {
    res.setHeader("Cache-Control", "no-store");

    if (!authorized(req)) {
        return res.type("html").send(loginPage);
    }

    let html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

    html = html.replace("</body>", `
<script>
document.addEventListener("DOMContentLoaded",()=>{
document.getElementById("gate").hidden=true;
document.getElementById("content").hidden=false;
document.getElementById("site").classList.remove("locked");
});
</script>
</body>`);

    res.type("html").send(html);
});

app.use((req, res, next) => {
    if (!authorized(req)) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(401).send("Please login to access this content.");
    }
    next();
});

app.use(express.static(__dirname, {
    dotfiles: "deny",
    index: false,
    etag: true
}));

app.use((req, res) => res.sendStatus(404));

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Our Little Universe running on 0.0.0.0:${PORT}`);
});
