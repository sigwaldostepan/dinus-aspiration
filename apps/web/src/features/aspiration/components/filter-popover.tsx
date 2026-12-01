import { Button } from "@dinus-aspiration/ui/components/button";
import { Checkbox } from "@dinus-aspiration/ui/components/checkbox";
import { Label } from "@dinus-aspiration/ui/components/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@dinus-aspiration/ui/components/popover";
import { ListFilter } from "lucide-react";
import { useState } from "react";
import type { PublishedList, SearchHandling, SearchParams } from "../types";

type CategoryOption = PublishedList["categories"][number];

const HANDLING_OPTIONS: { value: SearchHandling; label: string }[] = [
	{ value: "none", label: "Belum Ditanggapi" },
	{ value: "accepted", label: "Diterima" },
	{ value: "under_review", label: "Dalam Peninjauan" },
	{ value: "in_progress", label: "Sedang Diproses" },
	{ value: "completed", label: "Selesai" },
];

export function FilterPopover({
	categories,
	search,
	onApply,
}: {
	categories: CategoryOption[];
	search: SearchParams;
	onApply: (filters: Pick<SearchParams, "categoryId" | "handling">) => void;
}) {
	const [open, setOpen] = useState(false);
	const [draft, setDraft] = useState(search);
	const activeCount =
		(search.categoryId?.length ?? 0) + (search.handling?.length ?? 0);

	function handleOpenChange(next: boolean) {
		if (next) setDraft(search);
		setOpen(next);
	}

	function toggle(
		key: "categoryId" | "handling",
		value: string,
		checked: boolean,
	) {
		const current = draft[key] ?? [];
		const next = checked
			? [...current, value]
			: current.filter((item) => item !== value);
		setDraft({ ...draft, [key]: next.length ? next : undefined });
	}

	function apply() {
		onApply({ categoryId: draft.categoryId, handling: draft.handling });
		setOpen(false);
	}

	function reset() {
		setDraft({ ...draft, categoryId: undefined, handling: undefined });
	}

	return (
		<Popover open={open} onOpenChange={handleOpenChange}>
			<PopoverTrigger asChild>
				<Button variant="outline" className="h-9 gap-2">
					<ListFilter className="size-4" />
					Filter
					{activeCount > 0 && (
						<span className="rounded-full bg-action-strong px-1.5 text-xs text-white tabular-nums">
							{activeCount}
						</span>
					)}
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="end"
				className="max-h-[min(24rem,var(--radix-popover-content-available-height))] w-80 gap-4 overflow-y-auto p-4"
			>
				<fieldset className="flex max-h-48 flex-col gap-2 overflow-y-auto pr-1">
					<legend className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
						Kategori
					</legend>
					{categories.map((category) => {
						const id = `category-${category.id}`;
						return (
							<div
								key={category.id}
								className="flex items-center justify-between gap-2 text-sm"
							>
								<div className="flex items-center gap-2">
									<Checkbox
										id={id}
										checked={draft.categoryId?.includes(category.id) ?? false}
										onCheckedChange={(checked) =>
											toggle("categoryId", category.id, checked === true)
										}
									/>
									<Label htmlFor={id} className="font-normal">
										{category.name}
									</Label>
								</div>
								<span className="text-xs text-muted-foreground tabular-nums">
									{category.total}
								</span>
							</div>
						);
					})}
				</fieldset>

				<fieldset className="flex flex-col gap-2">
					<legend className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
						Status Penanganan
					</legend>
					{HANDLING_OPTIONS.map((option) => {
						const id = `handling-${option.value}`;
						return (
							<div key={option.value} className="flex items-center gap-2">
								<Checkbox
									id={id}
									checked={draft.handling?.includes(option.value) ?? false}
									onCheckedChange={(checked) =>
										toggle("handling", option.value, checked === true)
									}
								/>
								<Label htmlFor={id} className="font-normal">
									{option.label}
								</Label>
							</div>
						);
					})}
				</fieldset>

				<div className="flex items-center justify-between gap-2 pt-2">
					<Button variant="ghost" size="sm" onClick={reset}>
						Reset
					</Button>
					<Button size="sm" onClick={apply}>
						Terapkan
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
