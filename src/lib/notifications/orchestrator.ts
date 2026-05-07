import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendSms } from "./providers/twilio";
import { sendViberMessage } from "./providers/viber";

export type SendOrderNotificationInput = {
  orderId: string;
  recipientId: string;
  recipientPhone: string;
  templateKey: string;
  messageText: string;
};

function buildIdempotencyKey(input: SendOrderNotificationInput): string {
  return `${input.orderId}:${input.templateKey}:${input.recipientId}`;
}

export async function sendOrderNotification(input: SendOrderNotificationInput) {
  const idempotencyKey = buildIdempotencyKey(input);

  const existing = await supabaseAdmin
    .from("notifications")
    .select("id,status")
    .eq("idempotency_key", idempotencyKey)
    .maybeSingle();

  if (existing.data?.id) {
    return { ok: true, deduplicated: true, status: existing.data.status };
  }

  const viber = await sendViberMessage({
    to: input.recipientPhone,
    text: input.messageText,
    idempotencyKey,
  });

  if (viber.ok) {
    await supabaseAdmin.from("notifications").insert({
      order_id: input.orderId,
      recipient_id: input.recipientId,
      channel: "viber",
      template_key: input.templateKey,
      status: "sent",
      provider_message_id: viber.providerMessageId,
      idempotency_key: idempotencyKey,
    });
    return { ok: true, channel: "viber" as const };
  }

  const sms = await sendSms({
    to: input.recipientPhone,
    text: input.messageText,
  });

  await supabaseAdmin.from("notifications").insert({
    order_id: input.orderId,
    recipient_id: input.recipientId,
    channel: "sms",
    template_key: input.templateKey,
    status: sms.ok ? "sent" : "failed",
    provider_message_id: sms.providerMessageId,
    failure_reason: sms.ok ? null : `viber=${viber.error};sms=${sms.error}`,
    idempotency_key: idempotencyKey,
  });

  return { ok: sms.ok, channel: "sms" as const, error: sms.error };
}
