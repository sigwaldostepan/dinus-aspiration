import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { ChevronUp, MessageCircle, Paperclip } from "lucide-react";
import { useState } from "react";
import { toggleAspirationVote } from "../api";
import { HANDLING_LABEL } from "../constants";
import type { AspirationDetail as Detail } from "../types";
import { AspirationBadge } from "./aspiration-badge";
import { AspirationComments } from "./aspiration-comments";
import {
	AspirationStatusCard,
	OfficialResponseCard,
} from "./aspiration-status";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
});

export function AspirationDetail({ aspiration }: { aspiration: Detail }) {
	const [voteCount, setVoteCount] = useState(aspiration.voteCount);
	const [supportedByMe, setSupportedByMe] = useState(aspiration.supportedByMe);
	const [commentCount, setCommentCount] = useState(aspiration.commentCount);
	const [voteError, setVoteError] = useState<string | null>(null);

	async function handleVote() {
		setVoteError(null);
		const result = await toggleAspirationVote(aspiration.id);
		if (!result.ok) return setVoteError(result.message);
		setVoteCount(result.data.voteCount);
		setSupportedByMe(result.data.supportedByMe);
	}

	return (
		<div className="grid gap-3 lg:grid-cols-[1fr_300px]">
			<div className="flex flex-col gap-3">
				<Card className="gap-4 border border-border p-6 shadow-card ring-0">
					<div className="flex flex-wrap gap-2">
						<AspirationBadge tone="brand">
							{aspiration.category.name}
						</AspirationBadge>
						<AspirationBadge tone="success">Dipublikasikan</AspirationBadge>
						{aspiration.handlingStatus && (
							<AspirationBadge tone="warning">
								{HANDLING_LABEL[aspiration.handlingStatus] ??
									aspiration.handlingStatus}
							</AspirationBadge>
						)}
					</div>
					<h1 className="font-heading text-2xl font-bold">
						{aspiration.title}
					</h1>
					<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
						<span>{aspiration.author.name ?? "Anonim"}</span>
						{aspiration.author.isAdmin && (
							<AspirationBadge tone="info">Admin</AspirationBadge>
						)}
						{aspiration.publishedAt && (
							<span className="ml-auto">
								{dateFormatter.format(new Date(aspiration.publishedAt))}
							</span>
						)}
					</div>
					<p className="whitespace-pre-line text-sm leading-relaxed text-subtle-foreground">
						{aspiration.description}
					</p>
					{aspiration.attachments.length > 0 && (
						<ul className="flex flex-col gap-2">
							{aspiration.attachments.map((file) => (
								<li key={file.id}>
									<a
										href={file.url}
										target="_blank"
										rel="noreferrer"
										className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-action-strong hover:bg-muted"
									>
										<Paperclip className="size-4" />
										{file.name}
									</a>
								</li>
							))}
						</ul>
					)}
					<div className="flex items-center gap-2 border-t border-border pt-4">
						<Button
							variant={supportedByMe ? "default" : "outline"}
							onClick={handleVote}
							aria-pressed={supportedByMe}
						>
							<ChevronUp className="size-4" />
							{voteCount} dukungan
						</Button>
						<span className="flex items-center gap-1 text-xs text-muted-foreground">
							<MessageCircle className="size-3.5" />
							{commentCount} komentar
						</span>
					</div>
					{voteError && (
						<p role="alert" className="text-xs text-destructive">
							{voteError}
						</p>
					)}
				</Card>

				<OfficialResponseCard
					response={aspiration.officialResponse}
					respondedAt={aspiration.officialResponseAt}
					aspirationId={aspiration.id}
				/>

				<AspirationComments
					aspirationId={aspiration.id}
					onCountChange={setCommentCount}
				/>
			</div>

			<aside className="flex flex-col gap-3">
				<AspirationStatusCard
					handlingStatus={aspiration.handlingStatus}
					timeline={aspiration.timeline}
				/>
				<Card className="gap-2 border border-border p-5 shadow-card ring-0">
					<h2 className="font-heading text-lg font-semibold">Dukungan</h2>
					<p className="font-heading text-3xl font-bold tabular-nums">
						{voteCount}
					</p>
					<p className="text-xs text-muted-foreground">mahasiswa mendukung</p>
				</Card>
			</aside>
		</div>
	);
}
