import { NextResponse } from "next/server";
import { buildReminder, renderEmail, sendReminder } from "@/lib/reminder";

export const dynamic = "force-dynamic";

// Vercel Cron calls this daily with "Authorization: Bearer $CRON_SECRET".
// Add ?preview=1 to see the email without sending it.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    if (new URL(req.url).searchParams.get("preview")) {
      // Shows today's brief even on a day it wouldn't be sent; the JSON says whether it would be.
      const { due, progress, plan, careers, send, today } = await buildReminder();
      if (!due.length && !careers.deadlines.length) return NextResponse.json({ send, due: 0, applications: 0 });
      return new NextResponse(renderEmail(due, progress, plan, careers, today).html, {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
    return NextResponse.json(await sendReminder());
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
