import { Resend } from "resend";
import { supabase } from "@/lib/supabase";

export interface EnquiryInput {
  name: string;
  phone: string;
  email?: string;
  organization?: string;
  city?: string;
  product?: string;
  quantity?: string;
  message?: string;
  source?: string;
}

export interface EnquiryResult {
  success: boolean;
  savedToDb: boolean;
  emailSent: boolean;
  referenceMessage: string;
}

export async function saveAndEmailEnquiry(input: EnquiryInput): Promise<EnquiryResult> {
  const safeName = input.name.trim();
  const safePhone = input.phone.trim();
  const safeEmail = input.email?.trim() || "";
  const safeOrg = input.organization?.trim() || "";
  const safeCity = input.city?.trim() || "";
  const safeProduct = input.product?.trim() || "General Enquiry";
  const safeQty = input.quantity?.trim() || "";
  const safeMessage = input.message?.trim() || "";
  const source = input.source || "iRA Assistant Chat";

  const subject = `iRA Assistant Lead: ${safeName} - ${safeProduct}`;
  const formattedMessage = [
    `Source: ${source}`,
    `Name: ${safeName}`,
    `Phone: ${safePhone}`,
    safeEmail ? `Email: ${safeEmail}` : null,
    safeOrg ? `Organization: ${safeOrg}` : null,
    safeCity ? `City/Location: ${safeCity}` : null,
    `Product / Interest: ${safeProduct}`,
    safeQty ? `Quantity / Capacity: ${safeQty}` : null,
    safeMessage ? `\nRequirement:\n${safeMessage}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  let savedToDb = false;
  let emailSent = false;

  // 1. Save to existing Supabase `contact_us` table (no migration needed)
  try {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
    if (supabaseUrl && !supabaseUrl.includes("placeholder-project-ref")) {
      const { error: dbError } = await supabase.from("contact_us").insert([
        {
          name: safeName,
          email: safeEmail || "not-provided@irasynergy.com",
          subject,
          message: formattedMessage,
        },
      ]);
      if (dbError) {
        console.error("[iRA Assistant] Supabase enquiry insert error:", dbError);
      } else {
        savedToDb = true;
      }
    }
  } catch (err) {
    console.error("[iRA Assistant] Supabase enquiry exception:", err);
  }

  // 2. Send notification email via Resend to info@irasynergy.com
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const resend = new Resend(resendApiKey);
      const adminSend = await resend.emails.send({
        from: "iRA Synergy <info@irasynergy.com>",
        to: "info@irasynergy.com",
        subject,
        text: `New enquiry received via ${source}:\n\n${formattedMessage}`,
      });
      if (!adminSend.error) {
        emailSent = true;
      } else {
        console.error("[iRA Assistant] Resend admin email error:", adminSend.error);
      }

      if (safeEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
        await resend.emails.send({
          from: "iRA Synergy <info@irasynergy.com>",
          to: safeEmail,
          subject: "Thank you for contacting iRA Synergy",
          text: `Dear ${safeName},\n\nThank you for your enquiry about ${safeProduct}. Our sales team has received your request and will contact you shortly on ${safePhone}.\n\nFor urgent requirements, call or WhatsApp us at +91 74993 24994.\n\nBest regards,\niRA Synergy Private Limited\nhttps://irasynergy.com`,
        });
      }
    } catch (err) {
      console.error("[iRA Assistant] Resend exception:", err);
    }
  }

  const ok = savedToDb || emailSent || (!resendApiKey && !process.env.NEXT_PUBLIC_SUPABASE_URL);
  return {
    success: ok,
    savedToDb,
    emailSent,
    referenceMessage:
      "Thank you! Your enquiry has been shared with the iRA Synergy team (info@irasynergy.com). We will get back to you shortly. For immediate help, you can also WhatsApp +91 74993 24994.",
  };
}
