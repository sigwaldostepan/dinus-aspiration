import { api } from "#/lib/api";
import type { AuthUser } from "./types";

export function login(email: string, password: string, remember: boolean) {
	return api<{ user: AuthUser }>("/auth/login", {
		method: "POST",
		body: JSON.stringify({ email, password, remember }),
	});
}

export function logout() {
	return api<void>("/auth/logout", { method: "POST" });
}

export async function getMe(): Promise<AuthUser | null> {
	const result = await api<{ user: AuthUser }>("/auth/me");
	return result.ok ? result.data.user : null;
}
