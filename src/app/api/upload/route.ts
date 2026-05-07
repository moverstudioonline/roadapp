import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    console.log("UPLOAD STEP 1 start");

    const formData = await request.formData();
    console.log("UPLOAD STEP 2 formdata parsed");

    const file = formData.get("file") as File;
    if (!file) {
      console.error("UPLOAD ERROR: no file in formdata");
      return NextResponse.json(
        { error: "no file provided" },
        { status: 400 }
      );
    }

    console.log("UPLOAD STEP 3 file extracted", {
      name: file.name,
      size: file.size,
      type: file.type,
    });

    const buffer = await file.arrayBuffer();
    console.log("UPLOAD STEP 4 buffer ready", buffer.byteLength);

    const supabase = await createServerSupabaseClient();
    console.log("UPLOAD STEP 5 supabase client created");

    // Upload to Supabase Storage in 'order-photos' bucket
    const fileName = `${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage
      .from("order-photos")
      .upload(fileName, buffer, {
        contentType: file.type,
      });

    if (error) {
      console.error("UPLOAD SUPABASE ERROR", error);
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    console.log("UPLOAD STEP 6 file uploaded", data);

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from("order-photos")
      .getPublicUrl(fileName);

    const publicUrl = publicUrlData?.publicUrl;
    console.log("UPLOAD STEP 7 public url", publicUrl);

    if (!publicUrl) {
      console.error("UPLOAD ERROR: failed to get public url");
      return NextResponse.json(
        { error: "failed to get public url" },
        { status: 500 }
      );
    }

    console.log("UPLOAD STEP 8 returning success");
    return NextResponse.json({ url: publicUrl }, { status: 200 });
  } catch (err) {
    console.error("UPLOAD FATAL ERROR", err);
    console.error("UPLOAD ERROR DETAILS", {
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : null,
    });

    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "unknown upload error",
      },
      { status: 500 }
    );
  }
}
