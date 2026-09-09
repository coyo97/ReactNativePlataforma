import React, {
	createContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { StatusBar } from 'expo-status-bar';

import { lightTheme } from './themes/light';
import { darkTheme } from './themes/dark';
import type { ThemeContextValue, ThemeMode, ThemePreference } from './types';

const THEME_PREFERENCE_KEY = 'app_theme_preference';

export const ThemeContext = createContext<ThemeContextValue | undefined>(
	undefined
);

type ThemeProviderProps = {
	children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
	const systemScheme = useColorScheme();

	const [preference, setPreferenceState] =
		useState<ThemePreference>('system');

	useEffect(() => {
		const loadPreference = async () => {
			try {
				const saved = await SecureStore.getItemAsync(THEME_PREFERENCE_KEY);

				if (
					saved === 'light' ||
					saved === 'dark' ||
				saved === 'system'
				) {
					setPreferenceState(saved);
				}
			} catch (error) {
				console.warn('No se pudo cargar la preferencia de tema');
			}
		};

		loadPreference();
	}, []);

	const mode: ThemeMode =
		preference === 'system'
			? systemScheme === 'dark'
			? 'dark'
			: 'light'
				: preference;

				const theme = mode === 'dark' ? darkTheme : lightTheme;

				const setPreference = async (nextPreference: ThemePreference) => {
					setPreferenceState(nextPreference);

					try {
						await SecureStore.setItemAsync(THEME_PREFERENCE_KEY, nextPreference);
					} catch (error) {
						console.warn('No se pudo guardar la preferencia de tema');
					}
				};

				const toggleTheme = async () => {
					const nextMode: ThemePreference = mode === 'dark' ? 'light' : 'dark';
					await setPreference(nextMode);
				};

				const value = useMemo<ThemeContextValue>(
					() => ({
						theme,
						mode,
						preference,
						setPreference,
						toggleTheme,
					}),
					[theme, mode, preference]
				);

				return (
					<ThemeContext.Provider value={value}>
						<StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
						{children}
					</ThemeContext.Provider>
				);
}
