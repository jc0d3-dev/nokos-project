import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { clientManager } from "@/lib/whatsapp-client-manager";
import { db } from "@/server/db";
import { whatsappAccounts } from "@/server/db/schema";

export async function GET(req: Request) {
  const session = await getServerSession();
  if (!session || !session.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const userId = session.user.id as string;

  const responseStream = new TransformStream();
  const writer = responseStream.writable.getWriter();
  const encoder = new TextEncoder();

  try {
    // Create a new account entry in the database first
    const [newAccount] = await db.insert(whatsappAccounts).values({
      userId: parseInt(userId),
      isConnected: false,
      phoneNumber: "Connecting..."
    }).returning();

    const accountId = newAccount.id;

    const onQR = ({ qr }: { qr: string }) => {
      writer.write(encoder.encode(`data: ${JSON.stringify({ type: "qr", data: qr })}\n\n`));
    };

    const onReady = () => {
      writer.write(encoder.encode(`data: ${JSON.stringify({ type: "ready", data: "Connected!" })}\n\n`));
      cleanup();
    };

    const onDisconnected = () => {
      writer.write(encoder.encode(`data: ${JSON.stringify({ type: "error", data: "Client disconnected." })}\n\n`));
      cleanup();
    };

    const cleanup = () => {
      clientManager.removeListener("qr", onQR);
      clientManager.removeListener("ready", onReady);
      clientManager.removeListener("disconnected", onDisconnected);
      writer.close();
    };

    clientManager.on("qr", onQR);
    clientManager.on("ready", onReady);
    clientManager.on("disconnected", onDisconnected);

    clientManager.initializeClient(userId, accountId);

  } catch (error) {
    console.error("Error initializing WhatsApp client:", error);
    writer.write(encoder.encode(`data: ${JSON.stringify({ type: "error", data: "Failed to initialize client." })}\n\n`));
    writer.close();
  }

  return new NextResponse(responseStream.readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}