import type { HomeUser } from "./types";

export const submitAspirationPath = (user: HomeUser) =>
	user ? "/aspirations/new" : "/login";
