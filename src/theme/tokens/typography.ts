const fontFamilies = {
	poppins: 'Poppins',
	inter: 'Inter',
	allertaStencil: 'Allerta Stencil',
	alatsi: 'Alatsi',
	dmSans: 'DM Sans',
	system: 'System',
} as const;

export const weights = {
	light: '300',
	regular: '400',
	medium: '500',
	semiBold: '600',
	bold: '700',
} as const;

export const sizes = {
	xs: 12,
	sm: 14,
	md: 16,
	lg: 18,
	xl: 20,
	x2l: 24,
	x3l: 32,
	x4l: 40,
	x5l: 48,
	x6l: 64,
} as const;

export const typography = {
	fontFamilies,

	heading: {
		h1: {
			sans: {
				regular: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.regular,
					fontSize: 40,
					lineHeight: 48,
				},
				medium: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.medium,
					fontSize: 40,
					lineHeight: 48,
				},
				semiBold: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.semiBold,
					fontSize: 40,
					lineHeight: 48,
				},
			},
			serif: {
				regular: {
					fontFamily: fontFamilies.allertaStencil,
					fontWeight: weights.regular,
					fontSize: 40,
					lineHeight: 48,
				},
			},
		},

		h2: {
			sans: {
				regular: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.regular,
					fontSize: 32,
					lineHeight: 40,
				},
				semiBold: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.semiBold,
					fontSize: 32,
					lineHeight: 40,
				},
			},
		},

		h3: {
			sans: {
				regular: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.regular,
					fontSize: 24,
					lineHeight: 32,
				},
				italic: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.regular,
					fontStyle: 'italic' as const,
					fontSize: 24,
					lineHeight: 32,
				},
			},
			monospace: {
				regular: {
					fontFamily: fontFamilies.dmSans,
					fontWeight: weights.regular,
					fontSize: 24,
					lineHeight: 32,
				},
			},
		},
	},

	display: {
		xl: {
			sans: {
				regular: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.regular,
					fontSize: 64,
					lineHeight: 72,
				},
				medium: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.medium,
					fontSize: 64,
					lineHeight: 72,
				},
			},
			serif: {
				regular: {
					fontFamily: fontFamilies.allertaStencil,
					fontWeight: weights.regular,
					fontSize: 64,
					lineHeight: 72,
				},
			},
		},

		lg: {
			sans: {
				regular: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.regular,
					fontSize: 48,
					lineHeight: 56,
				},
				medium: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.medium,
					fontSize: 48,
					lineHeight: 56,
				},
			},
			italic: {
				regular: {
					fontFamily: fontFamilies.poppins,
					fontWeight: weights.regular,
					fontStyle: 'italic' as const,
					fontSize: 48,
					lineHeight: 56,
				},
			},
			monospace: {
				regular: {
					fontFamily: fontFamilies.dmSans,
					fontWeight: weights.regular,
					fontSize: 48,
					lineHeight: 56,
				},
			},
		},
	},

	body: {
		xl: {
			fontFamily: fontFamilies.inter,
			fontWeight: weights.regular,
			fontSize: 20,
			lineHeight: 30,
		},
		lg: {
			fontFamily: fontFamilies.inter,
			fontWeight: weights.regular,
			fontSize: 18,
			lineHeight: 28,
		},
		md: {
			fontFamily: fontFamilies.inter,
			fontWeight: weights.regular,
			fontSize: 16,
			lineHeight: 24,
		},
		sm: {
			fontFamily: fontFamilies.inter,
			fontWeight: weights.regular,
			fontSize: 14,
			lineHeight: 22,
		},
		xs: {
			fontFamily: fontFamilies.inter,
			fontWeight: weights.regular,
			fontSize: 12,
			lineHeight: 18,
		},
	},

	label: {
		lg: {
			fontFamily: fontFamilies.dmSans,
			fontWeight: weights.medium,
			fontSize: 18,
			lineHeight: 24,
		},
		md: {
			fontFamily: fontFamilies.dmSans,
			fontWeight: weights.medium,
			fontSize: 16,
			lineHeight: 22,
		},
		sm: {
			fontFamily: fontFamilies.dmSans,
			fontWeight: weights.medium,
			fontSize: 14,
			lineHeight: 20,
		},
		xs: {
			fontFamily: fontFamilies.dmSans,
			fontWeight: weights.medium,
			fontSize: 12,
			lineHeight: 18,
		},
	},

	button: {
		md: {
			fontFamily: fontFamilies.dmSans,
			fontWeight: weights.medium,
			fontSize: 16,
			lineHeight: 20,
		},
		sm: {
			fontFamily: fontFamilies.dmSans,
			fontWeight: weights.medium,
			fontSize: 14,
			lineHeight: 18,
		},
	},

	caption: {
		md: {
			fontFamily: fontFamilies.inter,
			fontWeight: weights.regular,
			fontSize: 12,
			lineHeight: 16,
		},
		sm: {
			fontFamily: fontFamilies.inter,
			fontWeight: weights.regular,
			fontSize: 10,
			lineHeight: 14,
		},
	},
} as const;

const typographyTokens = {
	...typography,
	sizes,
	weights,
};

export default typographyTokens;
