export const iconSizes = {
	xs: 14,
	sm: 18,
	md: 24,
	lg: 32,
	xl: 40,
	xxl: 48,
} as const;

export type IconSizeKey = keyof typeof iconSizes;
