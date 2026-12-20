/**
 * Anti-abuse guards for free credits & freemium teaser checks:
 * 1. Disposable / temporary email domain blocklist
 * 2. Email canonicalization (blocks Gmail dot & +alias farming)
 * 3. Client IP extraction for 24h registration rate-limiting
 */

const DISPOSABLE_DOMAINS = new Set([
  // Major temp-mail services
  "10minutemail.com",
  "10minutemail.net",
  "10minutemail.org",
  "10minemail.com",
  "1secmail.com",
  "1secmail.org",
  "1secmail.net",
  "20minutemail.com",
  "20minutemail.it",
  "33mail.com",
  "anonbox.net",
  "bccto.me",
  "binkmail.com",
  "blogwoman.com",
  "bobmail.info",
  "burnermail.io",
  "crazymailing.com",
  "deadaddress.com",
  "despam.it",
  "disposableemailaddresses.com",
  "dispostable.com",
  "dodgeit.com",
  "dodgit.com",
  "dropmail.me",
  "dumpmail.de",
  "emailondeck.com",
  "emailfake.com",
  "emkei.cz",
  "fakeinbox.com",
  "fakemail.net",
  "fakemailgenerator.com",
  "fastacura.com",
  "filzmail.com",
  "getairmail.com",
  "getnada.com",
  "gishpuppy.com",
  "guerrillamail.biz",
  "guerrillamail.com",
  "guerrillamail.de",
  "guerrillamail.info",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamailblock.com",
  "harakirimail.com",
  "incognitomail.com",
  "incognitomail.org",
  "inboxalias.com",
  "inboxbear.com",
  "internxt.com",
  "jetable.org",
  "koszmail.pl",
  "linshiyouxiang.net",
  "mailcatch.com",
  "maildrop.cc",
  "mailexpire.com",
  "mailforspam.com",
  "mailinator.com",
  "mailinator.net",
  "mailinator.org",
  "mailinator2.com",
  "mailnesia.com",
  "mailnull.com",
  "mailscrap.com",
  "mailshell.com",
  "mailtothis.com",
  "mail.tm",
  "mail.gw",
  "mintemail.com",
  "minutemail.com",
  "mohmal.com",
  "moakt.com",
  "moakt.cc",
  "mytemp.email",
  "mytrashmail.com",
  "nada.email",
  "nada.ltd",
  "no-spam.ws",
  "nowmymail.com",
  "objectmail.com",
  "obobbo.com",
  "oneoffemail.com",
  "owlpic.com",
  "pokemail.net",
  "proxymail.eu",
  "rcpt.at",
  "rppkn.com",
  "sharklasers.com",
  "shieldedmail.com",
  "shortmail.net",
  "skeefmail.com",
  "slopsbox.com",
  "sogetthis.com",
  "spam4.me",
  "spamavert.com",
  "spambog.com",
  "spambog.de",
  "spambog.ru",
  "spambox.us",
  "spamcero.com",
  "spamcorptastic.com",
  "spamday.com",
  "spamex.com",
  "spamfree24.org",
  "spamgourmet.com",
  "spamherelots.com",
  "spamhole.com",
  "spaml.com",
  "spammotel.com",
  "spamobox.com",
  "spamslicer.com",
  "spamspot.com",
  "spamthis.co.uk",
  "temp-mail.io",
  "temp-mail.org",
  "temp-mail.ru",
  "tempail.com",
  "tempalias.com",
  "tempe-mail.com",
  "tempemail.co.za",
  "tempemail.com",
  "tempemail.net",
  "tempinbox.co.uk",
  "tempinbox.com",
  "tempmail.com",
  "tempmail.de",
  "tempmail.eu",
  "tempmail.it",
  "tempmail.net",
  "tempmail.org",
  "tempmail.plus",
  "tempmail.us",
  "tempmailaddress.com",
  "tempmailo.com",
  "tempomail.fr",
  "temporaryemail.net",
  "temporaryforwarding.com",
  "temporaryinbox.com",
  "temporarymailaddress.com",
  "thankyou2010.com",
  "throwawayemailaddress.com",
  "throwawaymail.com",
  "tmail.ws",
  "tmailinator.com",
  "tmpmail.net",
  "tmpmail.org",
  "trash-mail.at",
  "trash-mail.com",
  "trash-mail.de",
  "trash2009.com",
  "trashmail.at",
  "trashmail.com",
  "trashmail.de",
  "trashmail.me",
  "trashmail.net",
  "trashmail.org",
  "trashymail.com",
  "wegwerfmail.de",
  "wegwerfmail.net",
  "wegwerfmail.org",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
]);

const TEMP_KEYWORD_RE =
  /(^|\.)(tempmail|temp-mail|throwaway|guerrilla|mailinator|trashmail|10min|disposable|burnermail|fakemail|yopmail|linshi)/i;

export function isDisposableEmail(email: string): boolean {
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2) return true;
  const domain = parts[1]!;
  if (DISPOSABLE_DOMAINS.has(domain)) return true;
  if (TEMP_KEYWORD_RE.test(domain)) return true;
  // Also check parent domain (e.g. sub.yopmail.com)
  const labels = domain.split(".");
  if (labels.length > 2) {
    const root = labels.slice(-2).join(".");
    if (DISPOSABLE_DOMAINS.has(root)) return true;
  }
  return false;
}

/**
 * Normalizes an email address to stop +alias and Gmail dot-trick multi-accounting:
 * - "a.b.c+test@gmail.com" -> "abc@gmail.com"
 * - "user+promo@outlook.com" -> "user@outlook.com"
 */
export function canonicalizeEmail(email: string): string {
  const clean = email.trim().toLowerCase();
  const at = clean.indexOf("@");
  if (at <= 0) return clean;
  let local = clean.slice(0, at);
  let domain = clean.slice(at + 1);

  if (domain === "googlemail.com") {
    domain = "gmail.com";
  }

  const plus = local.indexOf("+");
  if (plus > 0) {
    local = local.slice(0, plus);
  }

  if (domain === "gmail.com") {
    local = local.replace(/\./g, "");
  }

  return `${local}@${domain}`;
}

export function extractClientIp(request: Request): string | null {
  const vercelIp = request.headers
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (vercelIp) return vercelIp.slice(0, 64);

  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp.slice(0, 64);

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const chosen = parts[parts.length - 1];
    if (chosen) return chosen.slice(0, 64);
  }
  return null;
}

export const MAX_SIGNUPS_PER_IP_24H = 2;
export const MAX_FREE_TEASER_CHECKS = 2;
