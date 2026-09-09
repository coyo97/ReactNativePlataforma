import type { Socket } from 'socket.io-client';

import { del, get, post, put } from '../api';
import getEnvVariables from '../../config/configEnvs';
import * as R from '../routes/notificationRoutes';
import type { Notification } from '../../types/notification';

const { HOST, SERVICE } = getEnvVariables();

const url = (path: string) => `${HOST}${SERVICE}${path}`;

/* ---------- HTTP ---------- */

export const listNotifications = async (): Promise<Notification[]> => {
	const response = await get<{ notifications: Notification[] }>(
		url(R.NOTIFICATIONS),
		{}
	);

	return response.notifications ?? [];
};

export const deleteNotification = async (id: string): Promise<void> => {
	await del<void>(url(R.NOTIFICATION(id)));
};

export const markAsRead = async (id: string): Promise<void> => {
	await put<void>(url(R.MARK_AS_READ(id)), {});
};

export const sendAdminNotification = async (payload: {
	message: string;
	type: 'admin';
	recipients: string | 'all';
}): Promise<void> => {
	await post<void>(url(R.NOTIFICATIONS), payload);
};

/* ---------- WebSocket ---------- */

const WS_EVENT = 'new-notification';

export const registerNotificationEvents = (
	socket: Socket,
	add: (notification: Notification) => void
): (() => void) => {
	const handler = (notification: Notification) => add(notification);

	socket.on(WS_EVENT, handler);

	return () => {
		socket.off(WS_EVENT, handler);
	};
};
