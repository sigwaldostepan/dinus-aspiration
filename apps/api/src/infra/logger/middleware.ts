import { Elysia, StatusMap } from "elysia";
import { logger } from "./logger";

type RequestTiming = {
	startedAt: number;
	requestId: string;
};

type CapturedError = {
	err: unknown;
	code: string;
};

const requestTimings = new WeakMap<Request, RequestTiming>();
const capturedErrors = new WeakMap<Request, CapturedError>();

function resolveStatus(
	rawStatus: number | keyof typeof StatusMap | undefined,
	responseValue: unknown,
	hasError: boolean,
): number {
	if (responseValue instanceof Response) return responseValue.status;
	if (typeof rawStatus === "number") return rawStatus;
	if (typeof rawStatus === "string" && rawStatus in StatusMap) {
		return StatusMap[rawStatus];
	}
	return hasError ? 500 : 200;
}

function resolvePath(url: string): string {
	try {
		return new URL(url).pathname;
	} catch {
		return url;
	}
}

export const httpLogger = new Elysia({ name: "http-logger" })
	.onRequest(({ request }) => {
		const requestId =
			request.headers.get("x-request-id")?.trim() || crypto.randomUUID();
		requestTimings.set(request, {
			startedAt: performance.now(),
			requestId,
		});
	})
	.onError({ as: "global" }, ({ request, error, code }) => {
		capturedErrors.set(request, { err: error, code: String(code) });
	})
	.onAfterResponse({ as: "global" }, ({ request, set, responseValue }) => {
		const timing = requestTimings.get(request);
		const captured = capturedErrors.get(request);
		const statusCode = resolveStatus(
			set.status as number | keyof typeof StatusMap | undefined,
			responseValue,
			captured !== undefined,
		);
		const durationMs = timing
			? Math.round((performance.now() - timing.startedAt) * 100) / 100
			: 0;

		const logContext = {
			...(timing ? { requestId: timing.requestId } : {}),
			method: request.method,
			path: resolvePath(request.url),
			status: statusCode,
			durationMs,
			...(captured ? { errorCode: captured.code } : {}),
		};

		if (statusCode >= 500) {
			logger.error(
				captured ? { ...logContext, err: captured.err } : logContext,
				"HTTP request failed",
			);
			return;
		}

		if (statusCode >= 400) {
			logger.warn(logContext, "HTTP request error");
			return;
		}

		logger.info(logContext, "HTTP request completed");
	});
