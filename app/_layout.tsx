import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';

import { ThemeProvider } from '../src/theme/ThemeProvider';
import { SocketProvider } from '../src/ui/providers/SocketProvider';
import { useAuthStore } from '../src/utils/auth/session';
import { queryClient } from '../src/store/queryClient';

function RootNavigation() {
	const checking = useAuthStore((state) => state.checking);
	const hydrate = useAuthStore((state) => state.hydrate);

	useEffect(() => {
		hydrate();
	}, [hydrate]);

	if (checking) {
		return (
			<View
				style={{
					flex: 1,
					alignItems: 'center',
					justifyContent: 'center',
					backgroundColor: '#000',
				}}
			>
				<ActivityIndicator />
			</View>
		);
	}

	return (
		<Stack screenOptions={{ headerShown: false }}>
			<Stack.Screen name="index" />
			<Stack.Screen name="(auth)" />
			<Stack.Screen name="(main)" />
			<Stack.Screen name="(learning)" />
			<Stack.Screen name="(derecho-game)" />
		</Stack>
	);
}

export default function RootLayout() {
	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider>
				<SocketProvider>
					<RootNavigation />
				</SocketProvider>
			</ThemeProvider>
		</QueryClientProvider>
	);
}
