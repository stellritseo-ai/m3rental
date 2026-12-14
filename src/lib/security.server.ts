import { getEnv } from "./env.server";

const DEFAULT_ALLOWED_COUNTRIES = ["US", "NP"];

// Search engines, social previews, and hosting/proxy healthchecks that must stay allowed
const ALLOWED_GOOD_BOT_RE =
  /googlebot|bingbot|duckduckbot|twitterbot|facebookexternalhit|linkedinbot|whatsapp|slackbot|discordbot|telegrambot|applebot(?!-extended)|litespeed|hostinger|healthcheck|kube-probe|elb-healthchecker|uptimerobot/i;

// Known scrapers, AI training crawlers, SEO spiders, vulnerability scanners, and automated HTTP clients
const BLOCKED_BOT_UA_RE = new RegExp(
  [
    // AI / LLM training & scraping bots
    "gptbot",
    "chatgpt-user",
    "oai-searchbot",
    "claudebot",
    "claude-web",
    "anthropic-ai",
    "ccbot",
    "google-extended",
    "amazonbot",
    "applebot-extended",
    "meta-externalagent",
    "meta-externalfetcher",
    "facebookbot",
    "diffbot",
    "omgili",
    "perplexitybot",
    "cohere-ai",
    "youbot",
    "timpibot",
    "velenpublicwebcrawler",
    "webzio-extended",
    "img2dataset",
    "bytespider",
    "bytedance",
    "deepseekbot",
    "mistralai",
    // Aggressive SEO & commercial scrapers
    "ahrefsbot",
    "semrushbot",
    "mj12bot",
    "dotbot",
    "blexbot",
    "rogerbot",
    "petalbot",
    "dataforseobot",
    "seznambot",
    "yandexbot",
    "yandex",
    "baiduspider",
    "sogou",
    "exabot",
    "megaindex",
    "barkrowler",
    "serpstatbot",
    "zoominfobot",
    "coccocbot",
    "ia_archiver",
    "archive\\.org_bot",
    "magpie-crawler",
    "360spider",
    "yisouspider",
    "shenmaspider",
    "qwantify",
    "seokicks",
    "siteauditbot",
    "screaming frog",
    // Reconnaissance & vulnerability scanners
    "censysinspect",
    "shodan",
    "internetmeasurement",
    "paloaltonetworks",
    "netcraft",
    "expanse",
    "l9explore",
    "l9scan",
    "zgrab",
    "masscan",
    "nmap",
    "nikto",
    "sqlmap",
    "nuclei",
    "wpscan",
    "dirbuster",
    "gobuster",
    "ffuf",
    "acunetix",
    "nessus",
    "openvas",
    "havij",
    "burp",
    // Automated scripts, CLI downloaders & headless browsers
    "python-requests",
    "python-urllib",
    "python-httpx",
    "aiohttp",
    "scrapy",
    "go-http-client",
    "java\\/",
    "libwww-perl",
    "lwp-trivial",
    "wget\\/",
    "curl\\/",
    "httpie",
    "node-fetch",
    "axios\\/",
    "php\\/",
    "mechanize",
    "headlesschrome",
    "phantomjs",
    "slimerjs",
    "puppeteer",
    "playwright",
    "selenium",
    "webdriver",
    "httrack",
    "winhttp",
    "apache-httpclient",
    "okhttp",
  ].join("|"),
  "i",
);

// Common bot vulnerability / CMS / secret probe paths
const BLOCKED_PATH_PREFIXES = [
  "/wp-admin",
  "/wp-login",
  "/wp-content",
  "/wp-includes",
  "/wp-json",
  "/wp-cron",
  "/xmlrpc.php",
  "/wlwmanifest.xml",
  "/.env",
  "/.git",
  "/.svn",
  "/.hg",
  "/.htaccess",
  "/.htpasswd",
  "/.aws",
  "/.ssh",
  "/.ds_store",
  "/phpmyadmin",
  "/pma",
  "/myadmin",
  "/adminer",
  "/cgi-bin",
  "/boaform",
  "/actuator",
  "/vendor/phpunit",
  "/telescope",
  "/solr/",
  "/manager/html",
  "/autodiscover",
  "/owa/",
  "/ecp/",
  "/hnap1",
  "/eval-stdin.php",
];

const BLOCKED_PATH_EXT_RE =
  /\.(php|phtml|asp|aspx|jsp|cgi|pl|sh|sql|bak|old|orig|swp|tar|gz|rar|7z|ini|conf)$/i;

// Sliding-window in-memory rate limiters (bounded map size to avoid memory growth)
interface RateBucket {
  count: number;
  resetAt: number;
}

const generalRateMap = new Map<string, RateBucket>();
const formRateMap = new Map<string, RateBucket>();
const MAX_TRACKED_IPS = 5000;

function checkRateBucket(
  store: Map<string, RateBucket>,
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = store.get(key);

  if (!existing || now >= existing.resetAt) {
    if (store.size >= MAX_TRACKED_IPS) {
      // Prune expired entries first; if still full, clear oldest
      for (const [k, v] of store.entries()) {
        if (now >= v.resetAt) store.delete(k);
      }
      if (store.size >= MAX_TRACKED_IPS) {
        const firstKey = store.keys().next().value;
        if (firstKey) store.delete(firstKey);
      }
    }
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  existing.count += 1;
  if (existing.count > maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

let cachedAllowedCountries: Set<string> | null = null;

async function getAllowedCountries(): Promise<Set<string>> {
  if (cachedAllowedCountries) return cachedAllowedCountries;
  const raw = await getEnv("ALLOWED_COUNTRIES");
  const list = (raw || DEFAULT_ALLOWED_COUNTRIES.join(","))
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter((c) => /^[A-Z]{2}$/.test(c));

  cachedAllowedCountries = new Set(list.length > 0 ? list : DEFAULT_ALLOWED_COUNTRIES);
  return cachedAllowedCountries;
}

export function getVisitorIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-vercel-forwarded-for") ||
    "unknown"
  );
}

export function getVisitorCountry(request: Request): string | null {
  const headerCountry =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    request.headers.get("geoip-country-code") ||
    request.headers.get("x-litespeed-country") ||
    request.headers.get("x-hostinger-country") ||
    request.headers.get("cloudfront-viewer-country") ||
    request.headers.get("fly-client-country") ||
    request.headers.get("x-country-code") ||
    request.headers.get("x-geo-country");

  const cfRuntimeCountry = (request as Request & { cf?: { country?: string } }).cf?.country;
  const raw = (headerCountry || cfRuntimeCountry || "").trim().toUpperCase();
  return raw || null;
}

function isLocalhostHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === "localhost" || h === "127.0.0.1" || h === "::1" || h.endsWith(".local");
}

function isLoopbackIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase();
  return (
    cleaned === "127.0.0.1" ||
    cleaned === "::1" ||
    cleaned === "::ffff:127.0.0.1" ||
    cleaned.startsWith("10.") ||
    cleaned.startsWith("192.168.")
  );
}

function prefersHtml(request: Request): boolean {
  const accept = request.headers.get("accept") || "";
  return accept.includes("text/html") && !request.url.includes("/_serverFn");
}

function renderBlockedHtml(opts: {
  code: number;
  badge: string;
  heading: string;
  message: string;
  detail?: string | undefined;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${opts.heading} | M3 Rental</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: linear-gradient(145deg, #061220 0%, #0b1c30 60%, #040d1a 100%);
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    .card {
      max-width: 480px;
      width: 100%;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 20px;
      padding: 36px 28px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    .badge {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(239, 68, 68, 0.16);
      border: 1px solid rgba(248, 113, 113, 0.35);
      color: #fca5a5;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 16px;
    }
    h1 { margin: 0 0 10px; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
    p { margin: 0; font-size: 14px; line-height: 1.6; color: #cbd5e1; }
    .detail {
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid rgba(148, 163, 184, 0.15);
      font-size: 12px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">${opts.code} • ${opts.badge}</div>
    <h1>${opts.heading}</h1>
    <p>${opts.message}</p>
    ${opts.detail ? `<div class="detail">${opts.detail}</div>` : ""}
  </div>
</body>
</html>`;
}

function buildBlockedResponse(
  request: Request,
  opts: {
    status: number;
    reason: string;
    badge: string;
    heading: string;
    message: string;
    detail?: string;
    extraHeaders?: Record<string, string>;
  },
): Response {
  const baseHeaders: Record<string, string> = {
    "cache-control": "no-store, no-cache, must-revalidate",
    "x-robots-tag": "noindex, nofollow",
    "x-blocked-reason": opts.reason,
    ...(opts.extraHeaders || {}),
  };

  if (prefersHtml(request)) {
    return new Response(
      renderBlockedHtml({
        code: opts.status,
        badge: opts.badge,
        heading: opts.heading,
        message: opts.message,
        detail: opts.detail,
      }),
      {
        status: opts.status,
        headers: {
          ...baseHeaders,
          "content-type": "text/html; charset=utf-8",
        },
      },
    );
  }

  return new Response(
    JSON.stringify({
      error: opts.message,
      reason: opts.reason,
    }),
    {
      status: opts.status,
      headers: {
        ...baseHeaders,
        "content-type": "application/json; charset=utf-8",
      },
    },
  );
}

/**
 * Main server-side firewall guard executed at the very start of src/server.ts.
 * Returns a Response (403 / 429) if the request must be blocked, or null to allow it.
 */
export async function enforceRequestSecurity(request: Request): Promise<Response | null> {
  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return null;
  }

  const pathname = url.pathname.toLowerCase();
  const visitorIp = getVisitorIp(request);
  const isLocal = isLocalhostHost(url.hostname) || isLoopbackIp(visitorIp);

  // Allow internal health-check probes from the hosting proxy (prevents false 503s)
  if (request.method === "HEAD" && (pathname === "/" || pathname === "/health" || pathname === "/api/health")) {
    return null;
  }

  // 1. Block malicious scanner & CMS probe paths immediately (zero SSR / DB overhead)
  if (
    BLOCKED_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`) || pathname.startsWith(prefix)) ||
    BLOCKED_PATH_EXT_RE.test(pathname)
  ) {
    return buildBlockedResponse(request, {
      status: 403,
      reason: "blocked-probe-path",
      badge: "Access Denied",
      heading: "Forbidden",
      message: "Automated probing of this resource is not permitted.",
    });
  }

  // 2. Country Geo-Restriction: ONLY allow USA (US) and Nepal (NP) (configurable via ALLOWED_COUNTRIES)
  const country = getVisitorCountry(request);
  const allowedCountries = await getAllowedCountries();

  if (country && !allowedCountries.has(country)) {
    return buildBlockedResponse(request, {
      status: 403,
      reason: "geo-restricted",
      badge: "Region Restricted",
      heading: "Service Unavailable in Your Region",
      message:
        "M3 Rental Houston currently serves visitors in the United States and Nepal only. Access from your region has been restricted to protect our platform from automated traffic.",
      detail: `Detected region: ${country} • Allowed regions: United States (US), Nepal (NP)`,
      extraHeaders: {
        "x-visitor-country": country,
      },
    });
  }

  // 3. Block bad bots, AI crawlers, scrapers, vulnerability scanners & headless scripts
  const userAgent = (request.headers.get("user-agent") || "").trim();

  if (!isLocal && !userAgent) {
    return buildBlockedResponse(request, {
      status: 403,
      reason: "missing-user-agent",
      badge: "Bot Protection",
      heading: "Automated Traffic Blocked",
      message: "Requests without a valid browser User-Agent are not allowed.",
    });
  }

  if (userAgent && !ALLOWED_GOOD_BOT_RE.test(userAgent) && BLOCKED_BOT_UA_RE.test(userAgent)) {
    return buildBlockedResponse(request, {
      status: 403,
      reason: "blocked-bot-ua",
      badge: "Bot Protection",
      heading: "Automated Traffic Blocked",
      message: "Automated scraping and bot traffic are blocked on this website.",
    });
  }

  // 4. Per-IP Rate Limiting (protects against floods & spam bots from allowed countries too)
  if (!isLocal) {
    const ip = getVisitorIp(request);
    if (ip !== "unknown") {
      const isMutation = request.method === "POST" || request.method === "PUT" || request.method === "DELETE";
      const rate = checkRateBucket(
        generalRateMap,
        `${ip}:${isMutation ? "w" : "r"}`,
        isMutation ? 80 : 160,
        60_000,
      );
      if (!rate.allowed) {
        return buildBlockedResponse(request, {
          status: 429,
          reason: "rate-limited",
          badge: "Too Many Requests",
          heading: "Slow Down",
          message: "Too many requests from your connection. Please wait a moment and try again.",
          extraHeaders: {
            "retry-after": String(rate.retryAfterSec),
          },
        });
      }
    }
  }

  return null;
}

/**
 * Form-specific anti-bot & rate-limit helper for server functions.
 */
export function checkFormBotSignals(input: {
  honeypot?: string | undefined;
  formLoadedAt?: number | undefined;
  identifier?: string | undefined;
}): { blocked: boolean; silent?: boolean; error?: string } {
  // Honeypot trap: real visitors never fill hidden field -> silently accept to avoid tipping off bots
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { blocked: true, silent: true };
  }

  // Superhuman submission speed (< 1.2s after form mounted)
  if (typeof input.formLoadedAt === "number" && input.formLoadedAt > 0) {
    const elapsed = Date.now() - input.formLoadedAt;
    if (elapsed >= 0 && elapsed < 1200) {
      return { blocked: true, silent: true };
    }
  }

  // Per-sender/phone/email form rate limit: max 6 submissions per 10 minutes
  if (input.identifier) {
    const key = input.identifier.trim().toLowerCase();
    if (key) {
      const rate = checkRateBucket(formRateMap, key, 6, 10 * 60_000);
      if (!rate.allowed) {
        return {
          blocked: true,
          silent: false,
          error: "You have submitted several requests recently. Please wait a few minutes or call us at (281) 933-5000.",
        };
      }
    }
  }

  return { blocked: false };
}
