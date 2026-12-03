import { Input } from "@dinus-aspiration/ui/components/input";
import { useDebounce } from "@dinus-aspiration/ui/hooks/use-debounce";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const DEBOUNCE_MS = 300;

export function SearchBar({
	value,
	onSearch,
}: {
	value: string;
	onSearch: (q: string) => void;
}) {
	const [text, setText] = useState(value);
	const debounced = useDebounce(text, DEBOUNCE_MS);
	const sent = useRef(value);

	useEffect(() => {
		if (value === sent.current) return;
		sent.current = value;
		setText(value);
	}, [value]);

	useEffect(() => {
		if (debounced === sent.current) return;
		sent.current = debounced;
		onSearch(debounced);
	}, [debounced, onSearch]);

	return (
		<div className="relative min-w-0 flex-1">
			<Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
			<Input
				className="h-9 pl-9"
				placeholder="Cari kata kunci..."
				value={text}
				onChange={(event) => setText(event.target.value)}
				aria-label="Cari kata kunci"
			/>
		</div>
	);
}
