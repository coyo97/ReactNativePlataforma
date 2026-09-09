const BASE = '/notifications';

export const NOTIFICATIONS = BASE;
export const NOTIFICATION = (id: string) => `${BASE}/${id}`;
export const MARK_AS_READ = (id: string) => `${BASE}/${id}/read`;

export default {
	NOTIFICATIONS,
	NOTIFICATION,
	MARK_AS_READ,
};
