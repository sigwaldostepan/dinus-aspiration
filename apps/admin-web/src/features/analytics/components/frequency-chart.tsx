import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@dinus-aspiration/ui/components/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import type { FrequencyPoint } from "../types";

const chartConfig = {
	submitted: { label: "Masuk", color: "var(--brand)" },
} satisfies ChartConfig;

export function FrequencyChart({ data }: { data: FrequencyPoint[] }) {
	return (
		<ChartContainer config={chartConfig} className="h-64 w-full">
			<BarChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
				<CartesianGrid vertical={false} />
				<XAxis
					dataKey="date"
					tickLine={false}
					axisLine={false}
					tickMargin={8}
					tickFormatter={(value: string) => value.slice(5)}
				/>
				<YAxis tickLine={false} axisLine={false} allowDecimals={false} />
				<ChartTooltip content={<ChartTooltipContent />} />
				<Bar dataKey="submitted" fill="var(--color-submitted)" radius={4} />
			</BarChart>
		</ChartContainer>
	);
}
