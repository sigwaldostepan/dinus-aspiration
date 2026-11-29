import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@dinus-aspiration/ui/components/accordion";
import { faqItems } from "../mock-data";

export function FaqSection() {
	return (
		<section>
			<h2 className="font-heading text-lg font-bold">Pertanyaan Umum</h2>
			<p className="text-xs text-muted-foreground">
				Hal yang paling sering ditanyakan mahasiswa tentang aspirasi
			</p>

			<Accordion
				type="single"
				collapsible
				defaultValue="0"
				className="mt-4 rounded-xl border bg-card px-6"
			>
				{faqItems.map((item, index) => (
					<AccordionItem key={item.question} value={String(index)}>
						<AccordionTrigger className="py-4 text-sm font-semibold">
							{item.question}
						</AccordionTrigger>
						<AccordionContent className="text-sm text-subtle-foreground">
							{item.answer}
						</AccordionContent>
					</AccordionItem>
				))}
			</Accordion>
		</section>
	);
}
