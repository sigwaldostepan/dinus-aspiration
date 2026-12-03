import { ApiError, GoogleGenAI } from "@google/genai";
import { env } from "../config/env";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

const RETRYABLE_STATUS = new Set([429, 503]);
const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 60_000;

export function isRetryableError(error: unknown) {
	return error instanceof ApiError && RETRYABLE_STATUS.has(error.status);
}

export function isTimeoutError(error: unknown) {
	return error instanceof DOMException && error.name === "AbortError";
}

export async function generateJson(prompt: string, responseJsonSchema: object) {
	if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY belum diatur");

	for (let attempt = 1; ; attempt++) {
		try {
			const response = await ai.models.generateContent({
				model: env.GEMINI_MODEL,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseJsonSchema,
					abortSignal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
				},
			});
			return response.text ?? "";
		} catch (error) {
			if (!isRetryableError(error) || attempt >= MAX_ATTEMPTS) throw error;
			await Bun.sleep(2000 * 2 ** (attempt - 1));
		}
	}
}
