import { supabaseAdmin } from "@/lib/supabase/admin";

type EnsureCustomerProfileResult =
  | { profileId: string }
  | { error: string; status: number };

export async function ensureCustomerProfile(
  userId: string,
  phone: string
): Promise<EnsureCustomerProfileResult> {
  const normalizedPhone = phone.trim();
  if (normalizedPhone.length < 6) {
    return {
      error: "Phone is required to create a customer profile",
      status: 400,
    };
  }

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
    .eq("phone", normalizedPhone)
    .maybeSingle();

  if (profileByPhoneError) {
    return { error: profileByPhoneError.message, status: 500 };
  }

  if (profileByPhone) {
    if (profileByPhone.id !== userId) {
      return {
        error:
          "This phone number is already linked to another account. Please sign in with that phone number.",
        status: 409,
      };
    }

    return { profileId: profileByPhone.id };
  }

  const { data: createdProfile, error: createProfileError } = await supabaseAdmin
    .from("profiles")
    .insert({
      id: userId,
      role: "customer",
      phone: normalizedPhone,
      full_name: null,
    })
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
        .eq("phone", normalizedPhone)
        .maybeSingle();

      if (racedProfileByPhone?.id === userId) {
        return { profileId: racedProfileByPhone.id };
      }

      if (racedProfileByPhone) {
        return {
          error:
            "This phone number is already linked to another account. Please sign in with that phone number.",
          status: 409,
        };
      }
    }

    return { error: createProfileError.message, status: 400 };
  }

  return { profileId: createdProfile.id };
}
