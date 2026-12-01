import { t } from "elysia";

export const AiTopicModel = {
	assignment: t.Object({
		topic: t.String({ minLength: 1, maxLength: 80 }),
	}),
};
