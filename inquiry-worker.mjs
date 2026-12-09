const ROUTE = "/api/bobonics-inquiry";
const MAX_BODY = 20_480;
const ACTION = "bobonics_inquiry";
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const SENDER = Object.freeze({ email:"sales@bobonics.com", name:"BOBONICS Website Inquiries" });
const ADDRESS = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;
const CONTROLS = /[\x00-\x1f\x7f]/;
const FIELDS = new Set(["kind","name","email","business","phone","message","website","cf-turnstile-response"]);
const FALLBACK = "Email sales@bobonics.com for help.";

class Problem extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function render(request, status, kind, message) {
  const ok = status >= 200 && status < 300;
  const headers = {
    "Cache-Control":"no-store",
    "X-Robots-Tag":"noindex, nofollow",
    "X-Content-Type-Options":"nosniff",
    "Referrer-Policy":"no-referrer",
    "Content-Security-Policy":"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    "Vary":"Accept",
    ...(status === 405 ? {Allow:"POST"} : {}),
  };
  if (/(?:^|,)\s*application\/json(?:\s*[,;]|\s*$)/i.test(request.headers.get("Accept") || "")) {
    return Response.json(ok ? {ok:true} : {ok:false,error:message}, {status,headers});
  }
  const title = ok ? "Your inquiry was sent" : "Your inquiry was not sent";
  const path = kind === "quote" ? "/starter-website" : "/contact";
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | BOBONICS</title><main><h1>${title}</h1><p>${ok ? "Thanks for contacting BOBONICS." : message}</p><p><a href="${path}">Return to ${kind === "quote" ? "Starter Website" : "Contact Us"}</a></p><p><a href="mailto:sales@bobonics.com">Email BOBONICS Sales</a></p></main></html>`, {
    status, headers:{...headers,"Content-Type":"text/html; charset=utf-8"},
  });
}
async function formData(request) {
  const type = request.headers.get("Content-Type")?.split(";")[0]?.trim()?.toLowerCase();
  if (type !== "application/json" && type !== "application/x-www-form-urlencoded") {
    throw new Problem(415, "Unsupported submission format. Please use the website form.");
  }
  const tooLarge = () => new Problem(413, "This submission is too large. Please shorten your message.");
  const indicated = request.headers.get("Content-Length");
  if (indicated && Number(indicated) > MAX_BODY) throw tooLarge();
  if (!request.body) throw new Problem(400, "Please complete the form before sending.");
  const reader = request.body.getReader();
  let total = 0;
  const chunks = [];
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    total += part.value.byteLength;
    if (total > MAX_BODY) {
      void reader.cancel().catch(() => {});
      throw tooLarge();
    }
    chunks.push(part.value);
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const malformed = () => new Problem(400, "Could not read the submission. Please try again.");
  let entries;
  try {
    const value = new TextDecoder("utf-8", {fatal:true}).decode(body);
    if (type === "application/json") {
      const parsed = JSON.parse(value);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw malformed();
      entries = Object.entries(parsed);
    } else entries = new URLSearchParams(value);
  } catch { throw malformed(); }
  const fields = Object.create(null);
  for (const [key,value] of entries) {
    if (!FIELDS.has(key) || typeof value !== "string" || Object.hasOwn(fields,key)) throw malformed();
    fields[key] = value.trim();
  }
  return fields;
}
function plainLine(s, max) {
  return !!s && s.length <= max && !CONTROLS.test(s);
}
function emailAddress(s) {
  const local = s.split("@")[0];
  return plainLine(s,254) && ADDRESS.test(s) && local.length <= 64 &&
    !local.startsWith(".") && !local.endsWith(".") && !local.includes("..");
}
async function verify({token, secret, host, fetcher}) {
  if (!token || token.length > 2048 || CONTROLS.test(token)) return false;
  const res = await fetcher(SITEVERIFY, {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({secret,response:token}),
    signal:AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error("Turnstile unavailable");
  const v = await res.json();
  return v.success === true && v.hostname === host && v.action === ACTION;
}
// Fetch injection is only for local tests; the production export uses built-in fetch.
export function createWorker({fetcher = globalThis.fetch} = {}) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      if (url.pathname !== ROUTE) return env.ASSETS.fetch(request);
      let kind = "contact";
      const response = (status, message) => render(request,status,kind,message);
      if (request.method !== "POST") return response(405,"Use the BOBONICS contact or quote form.");
      const origins = (env.INQUIRY_ALLOWED_ORIGINS || "https://bobonics.com,https://www.bobonics.com").split(",").map(x=>x.trim());
      if (!origins.includes(url.origin) || request.headers.get("Origin") !== url.origin) {
        return response(403,"Please submit the form from the BOBONICS website.");
      }
      try {
        const fields = await formData(request);
        if (!["contact","quote"].includes(fields.kind)) throw new Problem(400,"Choose a valid inquiry form.");
        kind = fields.kind;
        if (fields.website) return response(200); // Silently discard the honeypot submission.
        if (!plainLine(fields.name,100)) throw new Problem(400,"Enter your name (up to 100 characters).");
        if (!emailAddress(fields.email || "")) throw new Problem(400,"Enter a valid email address.");
        if (fields.business && !plainLine(fields.business,150)) throw new Problem(400,"Check your business name (up to 150 characters).");
        if (fields.phone && !plainLine(fields.phone,40)) throw new Problem(400,"Check your phone number (up to 40 characters).");
        if (!fields.message || fields.message.length > 3000 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(fields.message)) {
          throw new Problem(400,"Enter a message (up to 3,000 characters).");
        }
        if (!env.TURNSTILE_SECRET || !env.BOBONICS_INQUIRY_EMAIL?.send || !emailAddress(env.INQUIRY_TO || "")) {
          return response(503,`The form is temporarily unavailable. ${FALLBACK}`);
        }
        const ip = request.headers.get("CF-Connecting-IP");
        if (env.INQUIRY_RATE_LIMITER && ip) {
          const {success} = await env.INQUIRY_RATE_LIMITER.limit({key:ip});
          if (!success) return response(429,"Too many attempts. Please wait a minute and try again.");
        }
        if (!await verify({token:fields["cf-turnstile-response"],secret:env.TURNSTILE_SECRET,host:url.hostname,fetcher})) {
          return response(403,"Please complete the verification and try again.");
        }
        const topic = kind === "quote" ? "$99 Starter Website quote request" : "General inquiry";
        const text = [
          "New BOBONICS website inquiry",
          `Type: ${topic}`,
          `Name: ${fields.name}`,
          `Email: ${fields.email}`,
          `Business: ${fields.business || "Not provided"}`,
          `Phone: ${fields.phone || "Not provided"}`,
          "",
          "Message:",
          fields.message,
        ].join("\n");
        await env.BOBONICS_INQUIRY_EMAIL.send({
          from:{...SENDER},
          to:env.INQUIRY_TO,
          replyTo:fields.email,
          subject:`BOBONICS | ${topic}`,
          text,
        });
        return response(200);
      } catch (e) {
        if (e instanceof Problem) return response(e.status,e.message);
        // Intentionally no payload, address, token or raw provider error logging.
        return response(503,`We couldn't send your inquiry right now. ${FALLBACK}`);
      }
    },
  };
}
export default createWorker();
