export const spacing = {
	none: 0,
	xxs: 2,
	xs: 4,
	sm: 8,
	md: 12,
	lg: 16,
	xl: 20,
	x2l: 24,
	x3l: 32,
	x4l: 40,
	x5l: 48,

	screenPaddingHorizontal: 20,
	screenPaddingVertical: 16,

	cardPadding: 16,
	inputPaddingHorizontal: 14,
	inputPaddingVertical: 12,

	buttonPaddingHorizontal: 16,
	buttonPaddingVertical: 12,

	sectionGap: 16,
	itemGap: 12,
} as const;

export type SpacingKey = keyof typeof spacing;
