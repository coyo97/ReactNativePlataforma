export const values = {
	minusOne: -1,
	zero: 0,
	half: 0.5,
	one: 1,
	two: 2,
	four: 4,
} as const;

export type ValueKey = keyof typeof values;
