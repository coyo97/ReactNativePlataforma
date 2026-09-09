export const shadows = {
	none: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 0 },
		shadowOpacity: 0,
		shadowRadius: 0,
		elevation: 0,
	},

	xs: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.05,
		shadowRadius: 2,
		elevation: 1,
	},

	sm: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.06,
		shadowRadius: 4,
		elevation: 2,
	},

	md: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.08,
		shadowRadius: 8,
		elevation: 3,
	},

	lg: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.1,
		shadowRadius: 12,
		elevation: 5,
	},

	xl: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 10 },
		shadowOpacity: 0.12,
		shadowRadius: 20,
		elevation: 7,
	},

	x3l: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 16 },
		shadowOpacity: 0.14,
		shadowRadius: 32,
		elevation: 10,
	},
} as const;

export type ShadowKey = keyof typeof shadows;
