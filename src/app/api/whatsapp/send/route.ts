import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { db } from "@/server/db";
import { userBalances, transactions } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { clientManager } from "@/lib/whatsapp-client-manager";

const MESSAGE_REWARD = 600;

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session || !session.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const userId = parseInt(session.user.id as string);

  try {
    const { accountId, number, message } = await req.json();

    if (!accountId || !number || !message) {
      return NextResponse.json(
        { error: "accountId, number, and message are required" },
        { status: 400 }
      );
    }

    const client = clientManager.getClient(accountId);

    if (!client) {
      return NextResponse.json(
        { error: "WhatsApp client not found or not connected" },
        { status: 404 }
      );
    }

    const formattedNumber = `${number.replace(/\D/g, '')}@c.us`;
    await client.sendMessage(formattedNumber, message);

    // Update user balance and create a transaction
    await db.transaction(async (tx) => {
      const currentBalance = await tx.query.userBalances.findFirst({
        where: eq(userBalances.userId, userId),
      });

      const newBalance = (currentBalance?.balance || 0) + MESSAGE_REWARD;

      await tx
        .update(userBalances)
        .set({ balance: newBalance })
        .where(eq(userBalances.userId, userId));

      await tx.insert(transactions).values({
        userId,
        amount: MESSAGE_REWARD,
        description: `Message sent to ${number}`,
      });
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}