import twilio from "twilio";

import type { ProviderSendResult } from "./viber";

export type SmsSendInput = {
  to: string;
  text: string;
};

export async function sendSms(input: SmsSendInput): Promise<ProviderSendResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM;

  if (!sid || !token || !from) {
    return { ok: false, error: "Twilio credentials are missing" };
  }

  const client = twilio(sid, token);
  try {
    const message = await client.messages.create({
      to: input.to,
      from,
      body: input.text,
    });

    return { ok: true, providerMessageId: message.sid };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown Twilio error";
    return { ok: false, error: reason };
  }
}
