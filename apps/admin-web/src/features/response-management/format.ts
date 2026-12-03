const DAY_MS = 24 * 60 * 60 * 1000;

export function daysSince(iso: string) {
	const diff = Date.now() - new Date(iso).getTime();
	return Math.max(0, Math.floor(diff / DAY_MS));
}
