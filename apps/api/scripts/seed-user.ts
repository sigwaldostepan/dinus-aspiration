import { users } from "../src/infra/database/schema";
import { db } from "../src/infra/database/database";

const [email, password, role = "user", name] = process.argv.slice(2);

if (!email || !password) {
	console.error(
		"Usage: bun run scripts/seed-user.ts <email> <password> [user|admin] [name]",
	);
	process.exit(1);
}

if (role !== "user" && role !== "admin") {
	console.error("Role must be 'user' or 'admin'.");
	process.exit(1);
}

const normalized = email.trim().toLowerCase();
const displayName = name ?? normalized.split("@")[0];
const passwordHash = await Bun.password.hash(password);

const [user] = await db
	.insert(users)
	.values({ email: normalized, name: displayName, role, passwordHash })
	.onConflictDoUpdate({
		target: users.email,
		set: {
			name: displayName,
			role,
			passwordHash,
			failedAttempts: 0,
			lockedUntil: null,
		},
	})
	.returning();

console.log(`Seeded ${user.role}: ${user.email}`);
process.exit(0);
