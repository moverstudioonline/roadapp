export type ViberSendInput = {
  to: string;
  text: string;
  idempotencyKey: string;
};

export type ProviderSendResult = {
  ok: boolean;
  providerMessageId?: string;
  error?: string;
};

export async function sendViberMessage(input: ViberSendInput): Promise<ProviderSendResult> {
  const token = process.env.VIBER_BOT_TOKEN;

  if (!token) {
    return { ok: false, error: "VIBER_BOT_TOKEN is missing" };
  }

  // TODO: Replace endpoint with your Viber provider API.
  // This is a placeholder to keep integration points explicit.
  const endpoint = "https://chatapi.viber.com/pa/send_message";
  const payload = {
    receiver: input.to,
    type: "text",
    text: input.text,
    tracking_data: input.idempotencyKey,
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Viber-Auth-Token": token,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    return { ok: false, error: `Viber API error: ${response.status}` };
  }

  const json = (await response.json()) as { message_token?: string };
  return { ok: true, providerMessageId: json.message_token };
}
