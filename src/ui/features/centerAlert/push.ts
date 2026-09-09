import { Alert, AppState } from 'react-native';

type PushOptions = {
	body?: string;
};

export async function showPush(title: string, options?: PushOptions) {
	if (AppState.currentState !== 'active') {
		return;
	}

	const message = options?.body?.trim();

	if (!message) {
		Alert.alert(title);
		return;
	}

	Alert.alert(title, message);
}
