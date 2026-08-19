// Attempt to initialize Prisma only when a DB connection is configured.
// If initialization fails (new Prisma releases require adapters), export
// a harmless stub so the server can start for smoke tests.

let prisma: any = {};
try {
	if (process.env.DATABASE_URL) {
		// Use require to keep initialization runtime-only and catch failures.
		// eslint-disable-next-line @typescript-eslint/no-var-requires
		const PrismaPkg: any = require('@prisma/client');
		const { PrismaClient } = PrismaPkg;
		prisma = new PrismaClient();
	} else {
		prisma = {};
	}
} catch (e: any) {
	// Log a warning and provide a stubbed prisma for smoke testing.
	// Real DB functionality will be unavailable until proper Prisma
	// adapter/configuration is provided.
	// eslint-disable-next-line no-console
	console.warn('Prisma client not initialized:', e?.message || e);
	prisma = {};
}

export default prisma;
