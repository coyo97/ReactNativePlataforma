export const padding = {
	minusOne: -1,
	minusTen: -10,
	none: 0,
	px1: 1,
	px2: 2,
	px4: 4,
	px6: 6,
	px8: 8,
	px10: 10,
	px12: 12,
	px14: 14,
	px16: 16,
	px18: 18,
	px20: 20,
	px24: 24,
	px28: 28,
	px32: 32,
} as const;

export type PaddingKey = keyof typeof padding;
