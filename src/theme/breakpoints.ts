export const breakpoints = {
	xxs: 0,
	xs: 375,
	sm: 600,
	md: 900,
	lg: 1200,
	xl: 1800,
} as const;

export type BreakpointKey = keyof typeof breakpoints;

export const isWidthUp = (width: number, key: BreakpointKey): boolean =>
	width >= breakpoints[key];

export const isWidthDown = (width: number, key: BreakpointKey): boolean =>
	width <= breakpoints[key];

export const getResponsiveFlags = (width: number) => ({
	isXXS: width >= breakpoints.xxs,
	isXS: width >= breakpoints.xs,
	isSM: width >= breakpoints.sm,
	isMD: width >= breakpoints.md,
	isLG: width >= breakpoints.lg,
	isXL: width >= breakpoints.xl,

	isPhone: width < breakpoints.sm,
	isTablet: width >= breakpoints.sm && width < breakpoints.lg,
	isDesktopLike: width >= breakpoints.lg,

	isCompactHeader: width <= breakpoints.xs,
	showInlineNav: width >= breakpoints.md,
});
