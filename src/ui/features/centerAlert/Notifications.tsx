import React, { useEffect, useMemo, useState } from 'react';
import {
	FlatList,
	Pressable,
	RefreshControl,
	Text,
	View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { createNotificationsStyles } from './notifications.styles';
import { showPush } from './push';

import {
	deleteNotification,
	listNotifications,
	markAsRead,
	registerNotificationEvents,
} from '../../../async/services/notificationService';
import { useSocket } from '../../providers/SocketProvider';
import type { Notification } from '../../../types/notification';
import { useAppTheme } from '../../../theme/useAppTheme';

type NotificationsProps = {
	onClose?: () => void;
};

const Notifications: React.FC<NotificationsProps> = ({ onClose }) => {
	const [notifications, setNotifications] = useState<Notification[]>([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	const socket = useSocket();
	const router = useRouter();
	const { theme } = useAppTheme();
	const styles = useMemo(() => createNotificationsStyles(theme), [theme]);

	const loadNotifications = async () => {
		try {
			const data = await listNotifications();
			setNotifications(data);
		} catch (error) {
			console.warn('No se pudieron cargar las notificaciones');
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	};

	useEffect(() => {
		loadNotifications();
	}, []);

	useEffect(() => {
		if (!socket) return;

		const cleanup = registerNotificationEvents(socket, (notification) => {
			setNotifications((prev) => [notification, ...prev]);
			showPush('Nueva notificación', { body: notification.message });
		});

		return cleanup;
	}, [socket]);

	const handleRefresh = async () => {
		setRefreshing(true);
		await loadNotifications();
	};

	const handleDelete = async (id: string) => {
		try {
			await deleteNotification(id);
		} catch (error) {
			console.warn('No se pudo eliminar la notificación');
		} finally {
			setNotifications((prev) => prev.filter((item) => item._id !== id));
		}
	};

	const navigateFromNotification = (notification: Notification) => {
		if (notification.type === 'comment' && notification.data?.publicationId) {
			router.push(`/publications/${notification.data.publicationId}`);
			return;
		}

		if (notification.type === 'friend_request') {
			router.push(`/profile/${notification.sender}`);
			return;
		}

		if (notification.type === 'report_alert' && notification.data?.publicationId) {
			router.push(`/publications/${notification.data.publicationId}`);
			return;
		}

		if (notification.type === 'group_added' && notification.data?.groupId) {
			router.push({
				pathname: '/message',
				params: {
					chat: notification.data.groupId,
					type: 'group',
				},
			});
			return;
		}

		if (notification.type === 'publication_liked' && notification.data?.publicationId) {
			router.push(`/publications/${notification.data.publicationId}`);
			return;
		}

		if (notification.type === 'stream_started' && notification.data?.streamId) {
			router.push('/stream-academi');
			return;
		}

		if (
			notification.type === 'academic_help_reply' &&
			notification.data?.helpId
		) {
			router.push(`/academic-help/${notification.data.helpId}`);
			return;
		}

		if (
			notification.type === 'academic_help_solution_marked' &&
			notification.data?.helpId
		) {
			router.push(`/academic-help/${notification.data.helpId}`);
			return;
		}

		if (
			notification.type === 'academic_help_vote' &&
			notification.data?.helpId
		) {
			router.push(`/academic-help/${notification.data.helpId}`);
		}
	};

	const handleClick = async (notification: Notification) => {
		try {
			await markAsRead(notification._id);
		} catch (error) {
			console.warn('No se pudo marcar como leída');
		} finally {
			setNotifications((prev) =>
							 prev.map((item) =>
									  item._id === notification._id
										  ? { ...item, isRead: true }
										  : item
									 )
							);
		}

		onClose?.();
		navigateFromNotification(notification);
	};

	const renderItem = ({ item }: { item: Notification }) => {
		const itemStyles = [
			styles.item,
			!item.isRead ? styles.unreadItem : null,
			item.type === 'report_alert' ? styles.reportItem : null,
		];

		return (
			<Pressable onPress={() => handleClick(item)} style={itemStyles}>
				<View style={styles.topRow}>
					<Text style={[styles.message, !item.isRead && styles.unreadMessage]}>
						{item.type === 'report_alert' ? '⚠️ ' : ''}
						{item.message}
					</Text>
				</View>

				<View style={styles.metaRow}>
					<Text style={styles.dateText}>
						{new Date(item.createdAt).toLocaleString()}
					</Text>

					<Pressable
						onPress={() => handleDelete(item._id)}
						style={[styles.actionButton, styles.dangerActionButton]}
					>
						<Text style={styles.actionButtonText}>Eliminar</Text>
					</Pressable>
				</View>
			</Pressable>
		);
	};

	if (loading) {
		return (
			<View style={styles.container}>
				<Text style={styles.loadingText}>Cargando notificaciones...</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<FlatList
				data={notifications}
				keyExtractor={(item) => item._id}
				renderItem={renderItem}
				contentContainerStyle={styles.content}
				showsVerticalScrollIndicator={false}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={handleRefresh}
					/>
				}
				ListEmptyComponent={
					<Text style={styles.emptyText}>No tienes notificaciones.</Text>
				}
			/>
		</View>
	);
};

export default Notifications;
