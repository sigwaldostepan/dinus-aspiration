import type { HomeUser } from "./types";

// shortcut: /aspiration routes are not built yet, remove these casts once they exist
export const submitAspirationPath = (user: HomeUser) =>
	(user ? "/aspiration/create" : "/login") as "/login";

export const exploreAspirationPath = "/aspiration" as "/";
