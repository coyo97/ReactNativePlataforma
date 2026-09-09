import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { shadows } from '../tokens/shadows';
import typographyTokens from '../tokens/typography';
import { spacing } from '../tokens/spacing';
import { values } from '../tokens/values';
import type { AppTheme } from '../types';

export const darkTheme: AppTheme = {
	mode: 'dark',
	isDark: true,

	colors: {
		brand: {
			primary: colors.brand.primary[400],
			secondary: colors.brand.secondary[400],
			tertiary: colors.brand.tertiary[400],
			accent: colors.uatf.yellow,
		},

		surface: {
			background: colors.neutral.grayStrongDark[900],
			screen: colors.neutral.grayStrongDark[900],
			card: colors.neutral.grayStrongDark[700],
			elevated: colors.neutral.grayStrongDark[600],
			subtle: colors.neutral.grayStrongDark[500],
			inverse: colors.neutral.white[900],
		},

		text: {
			primary: colors.neutral.white[900],
			secondary: colors.neutral.graySoft[300],
			muted: colors.neutral.graySoft[400],
			inverse: colors.neutral.graySoft[900],
			accent: colors.brand.secondary[300],
		},

		border: {
			default: colors.neutral.grayStrongDark[400],
			strong: colors.neutral.grayStrongDark[300],
			focus: colors.brand.secondary[300],
			error: colors.feedback.negative[300],
		},

		icon: {
			primary: colors.neutral.white[900],
			secondary: colors.neutral.graySoft[300],
			inverse: colors.neutral.graySoft[900],
			accent: colors.brand.secondary[300],
		},

		button: {
			primary: {
				background: colors.brand.secondary[500],
				text: colors.neutral.white[900],
				pressed: colors.brand.secondary[600],
				disabledBackground: colors.neutral.grayStrongDark[500],
				disabledText: colors.neutral.graySoft[500],
				border: colors.brand.secondary[500],
			},
			secondary: {
				background: colors.brand.tertiary[500],
				text: colors.neutral.black[900],
				pressed: colors.brand.tertiary[600],
				disabledBackground: colors.neutral.grayStrongDark[500],
				disabledText: colors.neutral.graySoft[500],
				border: colors.brand.tertiary[500],
			},
			ghost: {
				background: 'transparent',
				text: colors.neutral.white[900],
				pressed: colors.neutral.grayStrongDark[500],
				disabledBackground: 'transparent',
				disabledText: colors.neutral.graySoft[500],
				border: colors.neutral.grayStrongDark[300],
			},
			danger: {
				background: colors.feedback.negative[500],
				text: colors.neutral.white[900],
				pressed: colors.feedback.negative[700],
				disabledBackground: colors.neutral.grayStrongDark[500],
				disabledText: colors.neutral.graySoft[500],
				border: colors.feedback.negative[500],
			},
		},

		input: {
			background: colors.neutral.grayStrongDark[700],
			text: colors.neutral.white[900],
			placeholder: colors.neutral.graySoft[400],
			border: colors.neutral.grayStrongDark[300],
			focus: colors.brand.secondary[300],
			disabledBackground: colors.neutral.grayStrongDark[500],
			disabledText: colors.neutral.graySoft[500],
			error: colors.feedback.negative[300],
		},

		feedback: {
			success: colors.feedback.positive[300],
			warning: colors.feedback.warning[300],
			error: colors.feedback.negative[300],
			info: colors.brand.primary[300],
			successSurface: 'rgba(34, 197, 94, 0.14)',
			warningSurface: 'rgba(234, 179, 8, 0.14)',
			errorSurface: 'rgba(239, 68, 68, 0.14)',
			infoSurface: 'rgba(124, 58, 237, 0.16)',
		},

		header: {
			background: colors.neutral.grayStrongDark[800],
			text: colors.neutral.white[900],
			accent: colors.brand.secondary[400],
		},

		chat: {
			bubbleMine: colors.brand.secondary[700],
			bubbleOther: colors.neutral.grayStrongDark[500],
			textMine: colors.neutral.white[900],
			textOther: colors.neutral.white[900],
			inputBackground: colors.neutral.grayStrongDark[700],
			inputBorder: colors.neutral.grayStrongDark[300],
			timestamp: colors.neutral.graySoft[400],
		},

		divider: colors.neutral.grayStrongDark[400],

		overlay: {
			scrim: 'rgba(0, 0, 0, 0.5)',
			backdrop: 'rgba(0, 0, 0, 0.75)',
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
