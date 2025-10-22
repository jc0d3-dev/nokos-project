
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { db } from "@/server/db";
import { userBalances, withdrawalRequests } from "@/server/db/schema";
import { eq, and } from "drizzle-orm";

const MINIMUM_WITHDRAWAL = 10500;

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session || !session.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const userId = parseInt(session.user.id as string);

  try {
    const { amount, ewalletAddress } = await req.json();

    if (!amount || !ewalletAddress) {
      return NextResponse.json(
        { error: "Amount and e-wallet address are required" },
        { status: 400 }
      );
    }

    if (amount < MINIMUM_WITHDRAWAL) {
      return NextResponse.json(
        { error: `Minimum withdrawal amount is Rp ${MINIMUM_WITHDRAWAL}` },
        { status: 400 }
      );
    }

    await db.transaction(async (tx) => {
      const userBalance = await tx.query.userBalances.findFirst({
        where: eq(userBalances.userId, userId),
      });

      if (!userBalance || userBalance.balance < amount) {
        throw new Error("Insufficient balance");
      }

      const newBalance = userBalance.balance - amount;

      await tx
        .update(userBalances)
        .set({ balance: newBalance })
        .where(eq(userBalances.userId, userId));

      await tx.insert(withdrawalRequests).values({
        userId,
        amount,
        ewalletAddress,
        paymentMethod: "DANA", // As specified in the requirements
        status: "pending",
      });
    });

    return NextResponse.json({ success: true, message: "Withdrawal request submitted" });

  } catch (error: any) {
    console.error("Withdrawal error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
