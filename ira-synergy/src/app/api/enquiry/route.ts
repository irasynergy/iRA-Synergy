import { z } from "zod";
import { saveAndEmailEnquiry } from "@/lib/ai/enquiry";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (hits.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  ipHits.set(ip, hits);
  return false;
}

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(25),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  organization: z.string().trim().max(150).optional(),
  city: z.string().trim().max(100).optional(),
  product: z.string().trim().max(160).optional(),
  quantity: z.string().trim().max(80).optional(),
  message: z.string().trim().max(1000).optional(),
});

export async function POST(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";

  if (isRateLimited(ip)) {
    return new Response(
      JSON.stringify({ success: false, error: "Too many submissions. Please wait a minute." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ success: false, error: "Invalid JSON." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Please check your details.";
    return new Response(JSON.stringify({ success: false, error: firstIssue }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const result = await saveAndEmailEnquiry({
    ...parsed.data,
    email: parsed.data.email || undefined,
    source: "iRA Assistant Inline Form",
  });

  return new Response(JSON.stringify(result), {
    status: result.success ? 200 : 500,
    headers: { "Content-Type": "application/json" },
  });
}
