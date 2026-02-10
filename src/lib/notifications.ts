import { supabase } from "@/integrations/supabase/client";

interface SendNotificationParams {
  bookingId: string;
  status: "accepted" | "rejected";
  userEmail: string;
  userName: string;
  therapistName: string;
  scheduledAt: string;
}

export async function sendBookingNotification(params: SendNotificationParams): Promise<boolean> {
  try {
    const { data, error } = await supabase.functions.invoke("send-booking-notification", {
      body: params,
    });

    if (error) {
      console.error("Error sending booking notification:", error);
      return false;
    }

    console.log("Booking notification sent:", data);
    return true;
  } catch (error) {
    console.error("Failed to send booking notification:", error);
    return false;
  }
}
