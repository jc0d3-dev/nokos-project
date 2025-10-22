
import { Client, LocalAuth } from 'whatsapp-web.js';
import { db } from '@/server/db';
import { whatsappAccounts } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { EventEmitter } from 'events';

class WhatsAppClientManager extends EventEmitter {
    private clients: Map<string, Client> = new Map();

    constructor() {
        super();
    }

    async initializeClient(userId: string, accountId: number) {
        const client = new Client({
            authStrategy: new LocalAuth({ clientId: `${userId}-${accountId}` }),
            puppeteer: {
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
            },
        });

        client.on('qr', (qr) => {
            this.emit('qr', { accountId, qr });
        });

        client.on('ready', async () => {
            console.log(`Client for account ${accountId} is ready!`);
            this.clients.set(accountId.toString(), client);
            await db.update(whatsappAccounts)
                .set({ isConnected: true, phoneNumber: client.info.wid.user })
                .where(eq(whatsappAccounts.id, accountId));
            this.emit('ready', { accountId });
        });

        client.on('disconnected', async (reason) => {
            console.log(`Client for account ${accountId} was logged out:`, reason);
            this.clients.delete(accountId.toString());
            await db.update(whatsappAccounts)
                .set({ isConnected: false, session: null })
                .where(eq(whatsappAccounts.id, accountId));
            this.emit('disconnected', { accountId });
        });

        await client.initialize();
        return client;
    }

    getClient(accountId: number): Client | undefined {
        return this.clients.get(accountId.toString());
    }

    async removeClient(accountId: number) {
        const client = this.getClient(accountId);
        if (client) {
            await client.logout();
            this.clients.delete(accountId.toString());
        }
    }
}

export const clientManager = new WhatsAppClientManager();
