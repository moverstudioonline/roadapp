import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    console.log("UPLOAD STEP 1 start");

    let formData: FormData;
    try {
      formData = await request.formData();
      console.log("UPLOAD STEP 2 formData parsed OK");
    } catch (e) {
      console.error("UPLOAD FORMDATA ERROR:", e);
      return NextResponse.json(
        { error: `FormData parse failed: ${String(e)}` },
        { status: 500 }
      );
    }

    const file = formData.get("file") as File;
    console.log("UPLOAD STEP 3 file:", !!file);

    // Log all keys in formdata
    const keys = Array.from(formData.keys());
    console.log("UPLOAD KEYS", keys);
    console.log("UPLOAD FORMDATA ENTRIES", keys.map(k => ({ key: k, type: typeof formData.get(k) })));
    console.log("UPLOAD FILE TYPE", typeof file);
    console.log("UPLOAD FILE instanceof File", file instanceof File);
    console.log("UPLOAD FILE details", file ? { name: file.name, size: file.size, type: file.type } : null);

    if (!file) {
      console.error("UPLOAD ERROR: no file in formdata", { availableKeys: keys });
      return NextResponse.json(
        { error: "no file provided", keys },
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

    const supabase = await createServerSupabaseAdminClient();
    console.log("UPLOAD STEP 5 supabase client created");

    // Upload to Supabase Storage in 'order-photos' bucket
    const cleanFileName = file.name
      .replace(/[^a-zA-Z0-9.\-_]/g, "_");

    const fileName = `${Date.now()}-${cleanFileName}`;
    console.log("UPLOAD STEP 5.5 about to upload to bucket", { fileName, bufferSize: buffer.byteLength, fileType: file.type });

    const { data, error } = await supabase.storage
      .from("order-photos")
      .upload(fileName, buffer, {
        contentType: file.type,
      });

    console.log("UPLOAD STORAGE RESPONSE", { hasData: !!data, hasError: !!error, data, error, errorMsg: error?.message, errorDetails: error });

    if (error) {
      console.error("UPLOAD STORAGE ERROR FULL", error);
      return NextResponse.json(
        { error: error.message, details: error, hint: "bucket-or-perms-issue" },
        { status: 500 }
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
