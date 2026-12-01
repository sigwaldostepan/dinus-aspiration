import { eq, ilike, inArray, or } from "drizzle-orm";
import { db } from "../src/infra/database/database";
import {
	aspirationCategories,
	aspirations,
	users,
} from "../src/infra/database/schema";

const [command, runId, userPassword] = process.argv.slice(2);

if (!command || !runId || !/^[a-z0-9]{8}$/.test(runId)) {
	console.error(
		"Usage: bun run scripts/seed-e2e.ts <seed|cleanup> <run-id: 8 lowercase alphanumerics> [user-password]",
	);
	process.exit(1);
}

const userEmail = `e2e-user-${runId}@dinus.test`;
const pattern = `%${runId}%`;
const title = (suffix: string) => `E2E ${runId} ${suffix}`;

async function cleanup() {
	const runCategories = await db
		.select({ id: aspirationCategories.id })
		.from(aspirationCategories)
		.where(ilike(aspirationCategories.name, pattern));
	const categoryIds = runCategories.map((row) => row.id);

	await db
		.delete(aspirations)
		.where(
			or(
				ilike(aspirations.title, pattern),
				categoryIds.length ? inArray(aspirations.categoryId, categoryIds) : undefined,
			),
		);
	await db
		.delete(aspirationCategories)
		.where(ilike(aspirationCategories.name, pattern));
	await db.delete(users).where(eq(users.email, userEmail));
}

async function seed(password: string) {
	await cleanup();

	const passwordHash = await Bun.password.hash(password);
	const [author] = await db
		.insert(users)
		.values({
			email: userEmail,
			name: `E2E ${runId}`,
			role: "user",
			passwordHash,
		})
		.returning({ id: users.id });

	const categoryRows = await db
		.insert(aspirationCategories)
		.values([
			{
				name: title("tujuan"),
				slug: `e2e-${runId}-tujuan`,
				description: "Kategori uji.",
				sortOrder: 900,
			},
			{
				name: title("terpakai"),
				slug: `e2e-${runId}-terpakai`,
				description: "Kategori uji.",
				sortOrder: 901,
			},
			{
				name: title("sumber"),
				slug: `e2e-${runId}-sumber`,
				description: "Kategori uji.",
				sortOrder: 902,
			},
		])
		.returning({ id: aspirationCategories.id, name: aspirationCategories.name });

	const idOf = (name: string) => {
		const id = categoryRows.find((row) => row.name === name)?.id;
		if (!id) throw new Error(`Missing category ${name}`);
		return id;
	};
	const tujuan = idOf(title("tujuan"));
	const terpakai = idOf(title("terpakai"));
	const sumber = idOf(title("sumber"));

	const base = { userId: author.id, description: "Deskripsi uji." };
	const bulk = Array.from({ length: 12 }, (_, index) => ({
		...base,
		categoryId: tujuan,
		title: title(`bulk ${String(index + 1).padStart(2, "0")}`),
	}));

	await db.insert(aspirations).values([
		{
			...base,
			categoryId: tujuan,
			title: title("published"),
			moderationStatus: "published",
		},
		{ ...base, categoryId: tujuan, title: title("approve") },
		{ ...base, categoryId: tujuan, title: title("reject") },
		{
			...base,
			categoryId: tujuan,
			title: title("review"),
			moderationStatus: "published",
			handlingStatus: "in_progress",
			publishedAt: new Date(),
		},
		{
			...base,
			categoryId: tujuan,
			title: title("terlama"),
			createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
		},
		{ ...base, categoryId: terpakai, title: title("terpakai item") },
		{ ...base, categoryId: sumber, title: title("gabung") },
		...bulk,
	]);

	console.log(`Seeded e2e fixtures for run ${runId}.`);
}

if (command === "seed") {
	if (!userPassword) {
		console.error("seed requires a user password.");
		process.exit(1);
	}
	await seed(userPassword);
} else if (command === "cleanup") {
	await cleanup();
	console.log(`Removed e2e fixtures for run ${runId}.`);
} else {
	console.error(`Unknown command: ${command}`);
	process.exit(1);
}

process.exit(0);
