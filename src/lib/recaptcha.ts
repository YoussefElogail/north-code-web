/**
 * Verifies Google reCAPTCHA v2 tokens server-side.
 * Falls back gracefully when RECAPTCHA_SECRET_KEY is not configured yet
 * so local/preview forms remain testable before keys are added.
 */
export async function verifyRecaptchaToken(
  token?: string | null,
  remoteIp?: string
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    return { ok: true, skipped: true };
  }

  if (!token || !token.trim()) {
    return { ok: false, error: "missing-token" };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
    });
    if (remoteIp && remoteIp !== "unknown") {
      body.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return { ok: false, error: `http-${res.status}` };
    }

    const data = (await res.json()) as { success?: boolean };
    return { ok: Boolean(data.success) };
  } catch (error) {
    console.warn("reCAPTCHA verification request failed:", error);
    return { ok: false, error: "network-error" };
  }
}
