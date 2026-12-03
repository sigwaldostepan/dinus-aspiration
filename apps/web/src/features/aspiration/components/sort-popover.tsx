import { Button } from "@dinus-aspiration/ui/components/button";
import { Label } from "@dinus-aspiration/ui/components/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@dinus-aspiration/ui/components/popover";
import {
	RadioGroup,
	RadioGroupItem,
} from "@dinus-aspiration/ui/components/radio-group";
import { ArrowUpDown } from "lucide-react";
import { useState } from "react";
import type { SearchSort } from "../types";

const SORT_OPTIONS: { value: SearchSort; label: string }[] = [
	{ value: "newest", label: "Terbaru" },
	{ value: "most_supported", label: "Paling Didukung" },
	{ value: "most_discussed", label: "Paling Dibahas" },
];

export function SortPopover({
	sort,
	onChange,
}: {
	sort: SearchSort;
	onChange: (sort: SearchSort) => void;
}) {
	const [open, setOpen] = useState(false);
	const label = SORT_OPTIONS.find((option) => option.value === sort)?.label;

	function select(value: SearchSort) {
		onChange(value);
		setOpen(false);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button variant="outline" className="h-9 gap-2">
					<ArrowUpDown className="size-4" />
					{label}
				</Button>
			</PopoverTrigger>
			<PopoverContent align="end" className="w-52 gap-2 p-2">
				<RadioGroup
					value={sort}
					onValueChange={(value) => select(value as SearchSort)}
				>
					{SORT_OPTIONS.map((option) => {
						const id = `sort-${option.value}`;
						return (
							<div
								key={option.value}
								className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted"
							>
								<RadioGroupItem value={option.value} id={id} />
								<Label htmlFor={id} className="flex-1 font-normal">
									{option.label}
								</Label>
							</div>
						);
					})}
				</RadioGroup>
			</PopoverContent>
		</Popover>
	);
}
