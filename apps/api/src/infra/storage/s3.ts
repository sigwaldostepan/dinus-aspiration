import {
	GetObjectCommand,
	HeadObjectCommand,
	NotFound,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "../config/env";

// Supabase Storage exposes an S3-compatible API and requires path-style addressing.
export const s3 = new S3Client({
	endpoint: env.S3_ENDPOINT,
	region: env.S3_REGION,
	forcePathStyle: true,
	credentials: {
		accessKeyId: env.S3_ACCESS_KEY_ID,
		secretAccessKey: env.S3_SECRET_ACCESS_KEY,
	},
});

const UPLOAD_URL_TTL_SECONDS = 5 * 60;
const DOWNLOAD_URL_TTL_SECONDS = 5 * 60;

export function createDownloadUrl(values: { key: string; fileName: string }) {
	return getSignedUrl(
		s3,
		new GetObjectCommand({
			Bucket: env.S3_BUCKET,
			Key: values.key,
			ResponseContentDisposition: `inline; filename="${values.fileName.replace(/["\\]/g, "_")}"`,
		}),
		{ expiresIn: DOWNLOAD_URL_TTL_SECONDS },
	);
}

export function createUploadUrl(values: {
	key: string;
	contentType: string;
	contentLength: number;
}) {
	return getSignedUrl(
		s3,
		new PutObjectCommand({
			Bucket: env.S3_BUCKET,
			Key: values.key,
			ContentType: values.contentType,
			ContentLength: values.contentLength,
		}),
		{ expiresIn: UPLOAD_URL_TTL_SECONDS },
	);
}

export async function findObject(key: string) {
	try {
		const result = await s3.send(
			new HeadObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
		);
		return {
			contentType: result.ContentType ?? null,
			contentLength: result.ContentLength ?? null,
		};
	} catch (error) {
		if (error instanceof NotFound) return null;
		throw error;
	}
}
