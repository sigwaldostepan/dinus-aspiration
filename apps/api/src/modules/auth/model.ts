import { t, type UnwrapSchema } from "elysia";

const user = t.Object({
	id: t.String(),
	name: t.String(),
	email: t.String(),
	role: t.Union([t.Literal("user"), t.Literal("admin")]),
});

export const AuthModel = {
	login: t.Object({
		email: t.String({ format: "email", maxLength: 254 }),
		password: t.String({ minLength: 1, maxLength: 128 }),
		remember: t.Optional(t.Boolean()),
	}),
	register: t.Object({
		name: t.String({ minLength: 1, maxLength: 100, pattern: "\\S" }),
		email: t.String({ format: "email", maxLength: 254 }),
		password: t.String({ minLength: 8, maxLength: 128 }),
	}),
	user,
	session: t.Object({ user }),
	message: t.Object({ message: t.String() }),
} as const;

export type AuthUser = UnwrapSchema<typeof AuthModel.user>;
export type LoginInput = UnwrapSchema<typeof AuthModel.login>;
export type RegisterInput = UnwrapSchema<typeof AuthModel.register>;
