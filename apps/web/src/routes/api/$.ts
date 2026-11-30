import { createFileRoute } from "@tanstack/react-router";

const STRIPPED_HEADERS = [
	"connection",
	"content-encoding",
	"content-length",
	"host",
	"transfer-encoding",
];

// Keeps the browser on this origin, so the session cookie stays first-party.
export const Route = createFileRoute("/api/$")({
	server: {
		handlers: {
			ANY: async ({ request, params }) => {
				const url = new URL(request.url);
				const target = `${process.env.API_URL}/${params._splat ?? ""}${url.search}`;

				const headers = new Headers(request.headers);
				for (const name of STRIPPED_HEADERS) headers.delete(name);

				const hasBody = request.method !== "GET" && request.method !== "HEAD";

				let response: Response;
				try {
					response = await fetch(target, {
						method: request.method,
						headers,
						body: hasBody ? await request.arrayBuffer() : undefined,
						redirect: "manual",
					});
				} catch (error) {
					throw error;
				}

				const responseHeaders = new Headers(response.headers);
				for (const name of STRIPPED_HEADERS) responseHeaders.delete(name);

				return new Response(response.body, {
					status: response.status,
					headers: responseHeaders,
				});
			},
		},
	},
});
