import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { shadows } from '../tokens/shadows';
import typographyTokens from '../tokens/typography';
import { spacing } from '../tokens/spacing';
import { values } from '../tokens/values';
import type { AppTheme } from '../types';

export const lightTheme: AppTheme = {
	mode: 'light',
	isDark: false,

	colors: {
		brand: {
			primary: colors.brand.primary[600],
			secondary: colors.brand.secondary[500],
			tertiary: colors.brand.tertiary[500],
			accent: colors.uatf.red,
		},

		surface: {
			background: colors.neutral.graySoft[50],
			screen: colors.neutral.graySoft[50],
			card: colors.neutral.white[900],
			elevated: colors.neutral.white[900],
			subtle: colors.neutral.graySoft[100],
			inverse: colors.neutral.grayStrongDark[800],
		},

		text: {
			primary: colors.neutral.graySoft[900],
			secondary: colors.neutral.graySoft[600],
			muted: colors.neutral.graySoft[500],
			inverse: colors.neutral.white[900],
			accent: colors.brand.primary[600],
		},

		border: {
			default: colors.neutral.graySoft[200],
			strong: colors.neutral.graySoft[300],
			focus: colors.brand.primary[400],
			error: colors.feedback.negative[500],
		},

		icon: {
			primary: colors.neutral.graySoft[800],
			secondary: colors.neutral.graySoft[600],
			inverse: colors.neutral.white[900],
			accent: colors.brand.primary[600],
		},

		button: {
			primary: {
				background: colors.brand.secondary[500],
				text: colors.neutral.white[900],
				pressed: colors.brand.secondary[600],
				disabledBackground: colors.neutral.graySoft[200],
				disabledText: colors.neutral.graySoft[400],
				border: colors.brand.secondary[500],
			},
			secondary: {
				background: colors.brand.tertiary[500],
				text: colors.neutral.black[900],
				pressed: colors.brand.tertiary[600],
				disabledBackground: colors.neutral.graySoft[200],
				disabledText: colors.neutral.graySoft[400],
				border: colors.brand.tertiary[500],
			},
			ghost: {
				background: 'transparent',
				text: colors.brand.primary[600],
				pressed: colors.brand.primary[50],
				disabledBackground: 'transparent',
				disabledText: colors.neutral.graySoft[400],
				border: colors.brand.primary[300],
			},
			danger: {
				background: colors.feedback.negative[500],
				text: colors.neutral.white[900],
				pressed: colors.feedback.negative[700],
				disabledBackground: colors.neutral.graySoft[200],
				disabledText: colors.neutral.graySoft[400],
				border: colors.feedback.negative[500],
			},
		},

		input: {
			background: colors.neutral.white[900],
			text: colors.neutral.graySoft[900],
			placeholder: colors.neutral.graySoft[400],
			border: colors.neutral.graySoft[300],
			focus: colors.brand.primary[400],
			disabledBackground: colors.neutral.graySoft[100],
			disabledText: colors.neutral.graySoft[400],
			error: colors.feedback.negative[500],
		},

		feedback: {
			success: colors.feedback.positive[700],
			warning: colors.feedback.warning[700],
			error: colors.feedback.negative[700],
			info: colors.brand.primary[700],
			successSurface: colors.feedback.positive[100],
			warningSurface: colors.feedback.warning[100],
			errorSurface: colors.feedback.negative[100],
			infoSurface: colors.brand.primary[50],
		},

		header: {
			background: colors.neutral.white[900],
			text: colors.neutral.graySoft[900],
			accent: colors.brand.secondary[500],
		},

		chat: {
			bubbleMine: colors.brand.primary[600],
			bubbleOther: colors.neutral.graySoft[100],
			textMine: colors.neutral.white[900],
			textOther: colors.neutral.graySoft[900],
			inputBackground: colors.neutral.white[900],
			inputBorder: colors.neutral.graySoft[300],
			timestamp: colors.neutral.graySoft[500],
		},

		divider: colors.neutral.graySoft[200],

		overlay: {
			scrim: 'rgba(0, 0, 0, 0.35)',
			backdrop: 'rgba(10, 10, 10, 0.55)',
		},
	},

	radius,
	shadows,
	spacing,
	typography: typographyTokens,
	values,

	tokens: {
		colors,
		radius,
		shadows,
		spacing,
		typography: typographyTokens,
		values,
	},
};
