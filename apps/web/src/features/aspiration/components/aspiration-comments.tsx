import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Textarea } from "@dinus-aspiration/ui/components/textarea";
import { Heart, Reply } from "lucide-react";
import { useEffect, useState } from "react";
import {
	createAspirationComment,
	getAspirationComments,
	toggleCommentLike,
} from "../api";
import type { AspirationComment } from "../types";
import { AspirationBadge } from "./aspiration-badge";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit",
});

export function AspirationComments({
	aspirationId,
	onCountChange,
}: {
	aspirationId: string;
	onCountChange: (count: number) => void;
}) {
	const [comments, setComments] = useState<AspirationComment[]>([]);
	const [body, setBody] = useState("");
	const [anonymous, setAnonymous] = useState(false);
	const [replyingTo, setReplyingTo] = useState<string | null>(null);
	const [replyBody, setReplyBody] = useState("");
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		getAspirationComments(aspirationId).then((result) => {
			if (result.ok) setComments(result.data);
		});
	}, [aspirationId]);

	async function submit(text: string, parentId?: string) {
		setError(null);
		const trimmed = text.trim();
		if (!trimmed) return false;

		const result = await createAspirationComment(aspirationId, {
			body: trimmed,
			parentId,
			isAnonymous: anonymous,
		});
		if (!result.ok) {
			setError(result.message);
			return false;
		}

		const refreshed = await getAspirationComments(aspirationId);
		if (refreshed.ok) {
			setComments(refreshed.data);
			onCountChange(refreshed.data.length);
		}
		return true;
	}

	async function submitRoot() {
		if (await submit(body)) setBody("");
	}

	async function submitReply(parentId: string) {
		if (await submit(replyBody, parentId)) {
			setReplyBody("");
			setReplyingTo(null);
		}
	}

	async function toggleLike(comment: AspirationComment) {
		const result = await toggleCommentLike(comment.id);
		if (!result.ok) return setError(result.message);
		setComments((list) =>
			list.map((item) =>
				item.id === comment.id
					? {
							...item,
							likeCount: result.data.likeCount,
							likedByMe: result.data.likedByMe,
						}
					: item,
			),
		);
	}

	const roots = comments.filter((comment) => !comment.parentId);
	const repliesOf = (id: string) =>
		comments.filter((comment) => comment.parentId === id);

	return (
		<Card className="gap-4 border border-border p-6 shadow-card ring-0">
			<div className="flex items-center justify-between">
				<h2 className="font-heading text-lg font-semibold">Diskusi</h2>
				<span className="text-xs text-muted-foreground">
					{comments.length} komentar
				</span>
			</div>

			<div className="flex flex-col gap-2">
				<Textarea
					value={body}
					onChange={(event) => setBody(event.target.value)}
					placeholder="Tulis komentar yang santun..."
					maxLength={1000}
					aria-label="Tulis komentar"
				/>
				<div className="flex items-center justify-between gap-2">
					<label className="flex items-center gap-2 text-xs text-muted-foreground">
						<input
							type="checkbox"
							checked={anonymous}
							onChange={(event) => setAnonymous(event.target.checked)}
						/>
						Kirim sebagai anonim
					</label>
					<Button onClick={submitRoot} disabled={!body.trim()}>
						Kirim
					</Button>
				</div>
			</div>

			{error && (
				<p role="alert" className="text-xs text-destructive">
					{error}
				</p>
			)}

			<ul className="flex flex-col divide-y divide-border">
				{roots.map((comment) => (
					<li key={comment.id} className="flex flex-col gap-2 py-4">
						<CommentRow
							comment={comment}
							onLike={() => toggleLike(comment)}
							onReply={() => setReplyingTo(comment.id)}
						/>
						{replyingTo === comment.id && (
							<div className="ml-10 flex flex-col gap-2">
								<Textarea
									value={replyBody}
									onChange={(event) => setReplyBody(event.target.value)}
									placeholder="Tulis balasan..."
									maxLength={1000}
									aria-label="Tulis balasan"
								/>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setReplyingTo(null)}>
										Batal
									</Button>
									<Button
										onClick={() => submitReply(comment.id)}
										disabled={!replyBody.trim()}
									>
										Kirim
									</Button>
								</div>
							</div>
						)}
						{repliesOf(comment.id).map((reply) => (
							<div key={reply.id} className="ml-10">
								<CommentRow comment={reply} onLike={() => toggleLike(reply)} />
							</div>
						))}
					</li>
				))}
			</ul>
		</Card>
	);
}

function CommentRow({
	comment,
	onLike,
	onReply,
}: {
	comment: AspirationComment;
	onLike: () => void;
	onReply?: () => void;
}) {
	return (
		<div className="flex flex-col gap-1">
			<div className="flex flex-wrap items-center gap-2 text-sm">
				<span className="font-semibold">{comment.author.name ?? "Anonim"}</span>
				{comment.author.isAdmin && (
					<AspirationBadge tone="info">Admin</AspirationBadge>
				)}
				<span className="text-xs text-muted-foreground">
					{dateFormatter.format(new Date(comment.createdAt))}
				</span>
			</div>
			<p className="whitespace-pre-line text-sm text-subtle-foreground">
				{comment.body}
			</p>
			<div className="flex items-center gap-3 text-xs text-muted-foreground">
				<button
					type="button"
					onClick={onLike}
					aria-pressed={comment.likedByMe}
					className="flex items-center gap-1 hover:text-foreground disabled:opacity-50"
				>
					<Heart
						className={`size-3.5 ${comment.likedByMe ? "fill-current text-destructive" : ""}`}
					/>
					{comment.likeCount} suka
				</button>
				{onReply && (
					<button
						type="button"
						onClick={onReply}
						className="flex items-center gap-1 hover:text-foreground"
					>
						<Reply className="size-3.5" />
						Balas
					</button>
				)}
			</div>
		</div>
	);
}
