
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { db } from "@/server/db";
import { userBalances, whatsappAccounts } from "@/server/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  const session = await getServerSession();
  if (!session || !session.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const userId = parseInt(session.user.id as string);

  try {
    const balanceData = await db.query.userBalances.findFirst({
      where: eq(userBalances.userId, userId),
    });

    const accountsData = await db.query.whatsappAccounts.findMany({
      where: eq(whatsappAccounts.userId, userId),
    });

    return NextResponse.json({
      balance: balanceData?.balance || 0,
      accounts: accountsData,
    });
  } catch (error) {
    console.error("Dashboard data fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
