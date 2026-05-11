import { supabaseAdmin } from "@/lib/supabase/admin";

type EnsureCustomerProfileResult =
  | { profileId: string }
  | { error: string; status: number };

function normalizeCustomerPhone(phone: string): string {
  const cleaned = phone.replace(/\s+/g, "").replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("359")) return `+${cleaned}`;
  if (cleaned.startsWith("0")) return `+359${cleaned.slice(1)}`;
  return cleaned;
}

function getPhoneVariants(phone: string): string[] {
  const trimmed = phone.trim();
  const normalized = normalizeCustomerPhone(trimmed);
  const variants = new Set<string>();

  if (trimmed) variants.add(trimmed);
  if (normalized) variants.add(normalized);
  if (normalized.startsWith("+359")) {
    variants.add(`0${normalized.slice(4)}`);
    variants.add(normalized.slice(1));
  }

  return [...variants];
}

export async function ensureCustomerProfile(
  userId: string,
  phone: string
): Promise<EnsureCustomerProfileResult> {
  const phoneVariants = getPhoneVariants(phone);
  if (phoneVariants.length === 0) {
    return {
      error: "Phone is required to create a customer profile",
      status: 400,
    };
  }

  const normalizedPhone = normalizeCustomerPhone(phone) || phoneVariants[0];

  const { data: profileById, error: profileByIdError } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (profileByIdError) {
    return { error: profileByIdError.message, status: 500 };
  }

  if (profileById) {
    return { profileId: profileById.id };
  }

  const { data: profileByPhone, error: profileByPhoneError } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .in("phone", phoneVariants)
    .limit(1)
    .maybeSingle();

  if (profileByPhoneError) {
    return { error: profileByPhoneError.message, status: 500 };
  }

  if (profileByPhone) {
    if (profileByPhone.id !== userId) {
      return {
        error:
          "Този телефон вече е свързан с друг акаунт. Моля, влезте с този телефон.",
        status: 409,
      };
    }

    return { profileId: profileByPhone.id };
  }

  const { data: createdProfile, error: createProfileError } = await supabaseAdmin
    .from("profiles")
    .upsert(
      {
        id: userId,
        role: "customer",
        phone: normalizedPhone,
        full_name: null,
      },
      { onConflict: "id" }
    )
    .select("id")
    .single();

  if (createProfileError) {
    if (createProfileError.code === "23505") {
      const { data: racedProfileById } = await supabaseAdmin
        .from("profiles")
        .select("id")
        .eq("id", userId)
        .maybeSingle();

      if (racedProfileById) {
        return { profileId: racedProfileById.id };
      }

      const { data: racedProfileByPhone } = await supabaseAdmin
        .from("profiles")
        .select("id")
        .in("phone", phoneVariants)
        .limit(1)
        .maybeSingle();

      if (racedProfileByPhone?.id === userId) {
        return { profileId: racedProfileByPhone.id };
      }

      if (racedProfileByPhone) {
        return {
          error:
            "Този телефон вече е свързан с друг акаунт. Моля, влезте с този телефон.",
          status: 409,
        };
      }
    }

    return { error: createProfileError.message, status: 400 };
  }

  return { profileId: createdProfile.id };
}
