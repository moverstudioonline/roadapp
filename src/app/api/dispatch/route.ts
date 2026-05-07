import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    endpoints: [
      "POST /api/dispatch/suggest-driver - Get ranked driver candidates",
      "POST /api/dispatch/assign - Assign driver to order",
    ],
  });
}
