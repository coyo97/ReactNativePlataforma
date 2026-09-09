import type { colors } from './tokens/colors';
import type { radius } from './tokens/radius';
import type { shadows } from './tokens/shadows';
import type typographyTokens from './tokens/typography';
import type { spacing } from './tokens/spacing';
import type { values } from './tokens/values';

export type ThemeMode = 'light' | 'dark';
export type ThemePreference = 'system' | 'light' | 'dark';

export interface AppThemeColors {
	brand: {
		primary: string;
		secondary: string;
		tertiary: string;
		accent: string;
	};

	surface: {
		background: string;
		screen: string;
		card: string;
		elevated: string;
		subtle: string;
		inverse: string;
	};

	text: {
		primary: string;
		secondary: string;
		muted: string;
		inverse: string;
		accent: string;
	};

	border: {
		default: string;
		strong: string;
		focus: string;
		error: string;
	};

	icon: {
		primary: string;
		secondary: string;
		inverse: string;
		accent: string;
	};

	button: {
		primary: {
			background: string;
			text: string;
			pressed: string;
			disabledBackground: string;
			disabledText: string;
			border: string;
		};
		secondary: {
			background: string;
			text: string;
			pressed: string;
			disabledBackground: string;
			disabledText: string;
			border: string;
		};
		ghost: {
			background: string;
			text: string;
			pressed: string;
			disabledBackground: string;
			disabledText: string;
			border: string;
		};
		danger: {
			background: string;
			text: string;
			pressed: string;
			disabledBackground: string;
			disabledText: string;
			border: string;
		};
	};

	input: {
		background: string;
		text: string;
		placeholder: string;
		border: string;
		focus: string;
		disabledBackground: string;
		disabledText: string;
		error: string;
	};

	feedback: {
		success: string;
		warning: string;
		error: string;
		info: string;
		successSurface: string;
		warningSurface: string;
		errorSurface: string;
		infoSurface: string;
	};

	header: {
		background: string;
		text: string;
		accent: string;
	};

	chat: {
		bubbleMine: string;
		bubbleOther: string;
		textMine: string;
		textOther: string;
		inputBackground: string;
		inputBorder: string;
		timestamp: string;
	};

	divider: string;

	overlay: {
		scrim: string;
		backdrop: string;
	};
}

export interface AppTheme {
	mode: ThemeMode;
	isDark: boolean;
	colors: AppThemeColors;

	radius: typeof radius;
	shadows: typeof shadows;
	spacing: typeof spacing;
	typography: typeof typographyTokens;
	values: typeof values;

	tokens: {
		colors: typeof colors;
		radius: typeof radius;
		shadows: typeof shadows;
		spacing: typeof spacing;
		typography: typeof typographyTokens;
		values: typeof values;
	};
}

export interface ThemeContextValue {
	theme: AppTheme;
	mode: ThemeMode;
	preference: ThemePreference;
	setPreference: (preference: ThemePreference) => Promise<void>;
	toggleTheme: () => Promise<void>;
}
