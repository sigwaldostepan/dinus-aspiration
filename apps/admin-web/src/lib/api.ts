import { createIsomorphicFn } from "@tanstack/react-start";
import {
	getRequestHeaders,
	setResponseHeader,
} from "@tanstack/react-start/server";

const request = createIsomorphicFn()
	.server(async (path: string, init: RequestInit) => {
		const headers = new Headers(init.headers);
		const cookie = getRequestHeaders().get("cookie");
		if (cookie) headers.set("cookie", cookie);

		const response = await fetch(`${process.env.API_URL}${path}`, {
			...init,
			headers,
		});

		// Sliding sessions re-issue the cookie, so carry it back during SSR.
		const setCookie = response.headers.get("set-cookie");
		if (setCookie) setResponseHeader("set-cookie", setCookie);

		return response;
	})
	.client((path: string, init: RequestInit) => fetch(`/api${path}`, init));

export type ApiResult<T> =
	| { ok: true; data: T }
	| { ok: false; status: number; message: string };

export async function api<T>(
	path: string,
	init: RequestInit = {},
): Promise<ApiResult<T>> {
	const headers = new Headers(init.headers);
	if (!headers.has("content-type"))
		headers.set("content-type", "application/json");

	const response = await request(path, { ...init, headers });

	if (response.status === 204) return { ok: true, data: undefined as T };

	const body = (await response.json().catch(() => null)) as {
		message?: string;
	} | null;

	if (!response.ok)
		return {
			ok: false,
			status: response.status,
			message: body?.message ?? "Terjadi kesalahan. Coba lagi.",
		};

	return { ok: true, data: body as T };
}

export class ApiError extends Error {
	status: number;

	constructor(status: number, message: string) {
		super(message);
		this.name = "ApiError";
		this.status = status;
	}
}

export async function unwrap<T>(promise: Promise<ApiResult<T>>): Promise<T> {
	const result = await promise;
	if (!result.ok) throw new ApiError(result.status, result.message);
	return result.data;
}

export function errorMessage(error: unknown) {
	return error instanceof Error
		? error.message
		: "Terjadi kesalahan. Coba lagi.";
}
