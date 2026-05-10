import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    endpoints: [
      "GET /api/driver/orders - List assigned orders",
      "POST /api/driver/orders/:id/accept - Accept assigned order",
      "POST /api/driver/orders/:id/reject - Reject and return to queue",
      "POST /api/driver/orders/:id/status - Update order status (on_route/arrived/completed)",
      "POST /api/driver/location - Update current location and status",
    ],
  });
}
