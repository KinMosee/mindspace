import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface BookingNotificationRequest {
  bookingId: string;
  status: "accepted" | "rejected";
  userEmail: string;
  userName: string;
  therapistName: string;
  scheduledAt: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new Error("Unauthorized");
    }

    const { 
      bookingId, 
      status, 
      userEmail, 
      userName, 
      therapistName, 
      scheduledAt 
    }: BookingNotificationRequest = await req.json();

    // Validate required fields
    if (!bookingId || !status || !userEmail || !userName || !therapistName || !scheduledAt) {
      throw new Error("Missing required fields");
    }

    const formattedDate = new Date(scheduledAt).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const formattedTime = new Date(scheduledAt).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const isAccepted = status === "accepted";
    const subject = isAccepted
      ? "Your therapy session has been confirmed! ✓"
      : "Update on your therapy session request";

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #8b5cf6, #a78bfa); border-radius: 16px; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 28px;">${isAccepted ? "✓" : "ℹ"}</span>
              </div>
              <h1 style="color: #1a1a2e; margin: 0; font-size: 24px;">
                ${isAccepted ? "Session Confirmed!" : "Session Update"}
              </h1>
            </div>

            <p style="color: #4a4a6a; font-size: 16px; line-height: 1.6;">
              Hi ${userName},
            </p>

            ${isAccepted ? `
              <p style="color: #4a4a6a; font-size: 16px; line-height: 1.6;">
                Great news! Your therapy session with <strong>${therapistName}</strong> has been confirmed.
              </p>

              <div style="background-color: #f0f9ff; border-left: 4px solid #8b5cf6; padding: 20px; border-radius: 8px; margin: 24px 0;">
                <p style="margin: 0 0 8px; color: #1a1a2e; font-weight: 600;">Session Details:</p>
                <p style="margin: 4px 0; color: #4a4a6a;">📅 ${formattedDate}</p>
                <p style="margin: 4px 0; color: #4a4a6a;">🕐 ${formattedTime}</p>
                <p style="margin: 4px 0; color: #4a4a6a;">👤 ${therapistName}</p>
              </div>

              <p style="color: #4a4a6a; font-size: 16px; line-height: 1.6;">
                You can join your video session from your dashboard when it's time. We recommend logging in a few minutes early to ensure everything is set up.
              </p>
            ` : `
              <p style="color: #4a4a6a; font-size: 16px; line-height: 1.6;">
                Unfortunately, your requested session with <strong>${therapistName}</strong> for <strong>${formattedDate}</strong> at <strong>${formattedTime}</strong> could not be confirmed at this time.
              </p>

              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; border-radius: 8px; margin: 24px 0;">
                <p style="margin: 0; color: #92400e;">
                  This could be due to scheduling conflicts or therapist availability. Please try booking a different time slot.
                </p>
              </div>

              <p style="color: #4a4a6a; font-size: 16px; line-height: 1.6;">
                Don't worry - you can easily book another session at a different time that works for both of you.
              </p>
            `}

            <div style="text-align: center; margin-top: 32px;">
              <a href="${Deno.env.get("SUPABASE_URL")?.replace('.supabase.co', '')}/dashboard" 
                 style="display: inline-block; background: linear-gradient(135deg, #8b5cf6, #a78bfa); color: white; padding: 14px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 16px;">
                ${isAccepted ? "View Your Session" : "Book Another Session"}
              </a>
            </div>

            <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 32px 0;">

            <p style="color: #9ca3af; font-size: 14px; text-align: center; margin: 0;">
              MindSpace - Your Mental Wellness Partner<br>
              If you have questions, please reach out through your dashboard.
            </p>
          </div>
        </body>
      </html>
    `;

    console.log(`Sending ${status} notification to ${userEmail} for booking ${bookingId}`);

    const emailResponse = await resend.emails.send({
      from: "MindSpace <onboarding@resend.dev>",
      to: [userEmail],
      subject,
      html,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-booking-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: error.message === "Unauthorized" ? 401 : 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
