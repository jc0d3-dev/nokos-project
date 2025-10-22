
import { db } from "@/server/db";
import { whatsappAccounts } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { clientManager } from "@/lib/whatsapp-client-manager";

async function onStart() {
    console.log("Initializing existing WhatsApp clients...");
    try {
        const connectedAccounts = await db.query.whatsappAccounts.findMany({
            where: eq(whatsappAccounts.isConnected, true),
        });

        for (const account of connectedAccounts) {
            console.log(`Re-initializing client for account ${account.id}`);
            await clientManager.initializeClient(account.userId.toString(), account.id);
        }
    } catch (error) {
        console.error("Failed to initialize existing clients:", error);
    }
}

export function register() {
    if (process.env.NEXT_RUNTIME === 'nodejs') {
        onStart();
    }
}
