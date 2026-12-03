import { ExternalLink, FileText, Image } from "lucide-react";
import type { AspirationAttachment } from "../types";

function formatSize(bytes: number) {
	if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function AspirationAttachments({
	attachments,
}: {
	attachments: AspirationAttachment[];
}) {
	if (attachments.length === 0) return null;
	return (
		<div className="flex flex-col gap-2 border-t border-border p-5">
			<p className="text-[11px] font-semibold text-muted-foreground">
				Lampiran Pendukung ({attachments.length})
			</p>
			<div className="grid gap-2 sm:grid-cols-2">
				{attachments.map((file) => {
					const Icon = file.type === "application/pdf" ? FileText : Image;
					return (
						<a
							key={file.id}
							href={file.url}
							target="_blank"
							rel="noreferrer"
							className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-muted/40 px-3 py-2.5 transition-colors hover:bg-muted"
						>
							<span className="flex min-w-0 items-center gap-2.5">
								<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-foreground">
									<Icon className="size-4" />
								</span>
								<span className="flex min-w-0 flex-col">
									<span className="truncate text-xs font-medium text-foreground">
										{file.name}
									</span>
									<span className="text-[10px] text-muted-foreground">
										{formatSize(file.size)}
									</span>
								</span>
							</span>
							<ExternalLink className="size-3.5 shrink-0 text-brand" />
						</a>
					);
				})}
			</div>
		</div>
	);
}
