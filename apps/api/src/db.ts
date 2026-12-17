import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.ts';

export type { PrismaClient };

export function createPrisma(databaseUrl: string): PrismaClient {
    const adapter = new PrismaPg({
        connectionString: databaseUrl,
        // pg waits forever by default, which would leave the health check hanging on an unreachable database
        connectionTimeoutMillis: 2_000,
    });
    return new PrismaClient({ adapter });
}
