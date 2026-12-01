import { NextResponse } from "next/server";
import { getAllFightsWithOdds, getPublicBetsFeed } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [fights, recentBets, user] = await Promise.all([
      getAllFightsWithOdds(),
      getPublicBetsFeed({ limit: 20 }),
      getCurrentUser(),
    ]);

    return NextResponse.json({
      ok: true,
      timestamp: Date.now(),
      userBalance: user?.balance ?? null,
      fights: fights.map((f) => ({
        id: f.id,
        slug: f.slug,
        status: f.status,
        winnerCorner: f.winnerCorner,
        winMethod: f.winMethod,
        isSettled: f.isSettled,
        stats: f.stats,
      })),
      recentBets,
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
