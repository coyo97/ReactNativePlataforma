import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import {
	Image,
	Modal,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	useWindowDimensions,
	View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

import Notifications from '../../../features/centerAlert/Notifications';
import { logout } from '../../../../utils/auth/session';
import { clearPermissionsCache, getMyPermissions } from '../../../../async/services/permissionService';
import { getModuleFromNav, canAccessModule, normalizePermList } from '../../permissions/modules';
import getEnvVariables from '../../../../config/configEnvs';
import { fetchMyProfile } from '../../../../async/services/profileService';
import { useAppTheme } from '../../../../theme/useAppTheme';

import type { UserProfile } from '../../../../types/profile';
import type { HeaderProps, NavLink } from './header.types';
import { createHeaderStyles } from './header.styles';

const DEFAULT_AVATAR = 'https://ptetutorials.com/images/user-profile.png';

const resolveProfileImg = (host: string, rel?: string): string => {
	const value = rel ?? '';

	if (!value) return DEFAULT_AVATAR;
	if (/^https?:\/\//i.test(value)) return value;

			const cleanHost = host.replace(/\/+$/, '');
		const cleanPath = value.replace(/^\/+/, '');

	return `${cleanHost}/${cleanPath}`.replace(/([^:]\/)\/+/g, '$1');
};

const getInitials = (value?: string) => {
	const text = String(value ?? '').trim();
	if (!text) return 'U';

	const parts = text.split(/\s+/).filter(Boolean);
	if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();

	return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
};

const Header: React.FC<HeaderProps> = ({
	logoSrc,
	title = 'Plataforma',
	navLinks,
	userRole,
	onLogout,
	onNotificationsPress,
	onAvatarPress,
	onMenuPress,
	onNavPress,
	item,
	profile,
	variant = 'surface',
	SearchComponent,
	notificationCount,
	showLogo = true,
	showSearch = true,
}) => {
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [notificationsOpen, setNotificationsOpen] = useState(false);
	const [userMenuOpen, setUserMenuOpen] = useState(false);
	const [deniedMsg, setDeniedMsg] = useState<string | null>(null);
	const [fetchedProfile, setFetchedProfile] = useState<UserProfile | null>(null);
	const [perms, setPerms] = useState<string[] | null>(null);
	const [avatarError, setAvatarError] = useState(false);

	const router = useRouter();
	const insets = useSafeAreaInsets();
	const { width } = useWindowDimensions();
	const { theme } = useAppTheme();
	const { HOST } = getEnvVariables();

	const { styles, responsive, variantMeta } = useMemo(
		() =>
			createHeaderStyles({
			theme,
			variant,
			width,
			topInset: insets.top,
		}),
		[theme, variant, width, insets.top]
	);

	useEffect(() => {
		if (item || profile) return;

		let alive = true;

		(async () => {
			try {
				const nextProfile = await fetchMyProfile();
				if (alive) setFetchedProfile(nextProfile ?? null);
			} catch {
				if (alive) setFetchedProfile(null);
			}
		})();

		return () => {
			alive = false;
		};
	}, [item, profile]);

	useEffect(() => {
		let alive = true;

		(async () => {
			try {
				const permissions = await getMyPermissions();
				const normalized = normalizePermList(permissions);
				if (alive) setPerms(normalized);
				} catch (error) {
  console.error(
    "[HEADER] Error cargando permisos:",
    error
  );

  if (alive) {
    setPerms([]);
  }
}

		})();

		return () => {
			alive = false;
		};
	}, []);

	useEffect(() => {
		if (!deniedMsg) return;

		const timer = setTimeout(() => {
			setDeniedMsg(null);
		}, 3500);

		return () => clearTimeout(timer);
	}, [deniedMsg]);

	const effectiveProfilePicture =
		item?.profile?.profilePicture ??
		item?.profilePicture ??
		profile?.profilePicture ??
		fetchedProfile?.profilePicture ??
		'';

	const imgUrl = useMemo(
		() => resolveProfileImg(HOST, effectiveProfilePicture),
		[HOST, effectiveProfilePicture]
	);

	const effectiveProfile = profile ?? fetchedProfile;

	const displayName = useMemo(() => {
		if (effectiveProfile) {
			const full = `${effectiveProfile.username ?? ''} ${effectiveProfile.apellidoPaterno ?? ''} ${effectiveProfile.apellidoMaterno ?? ''}`.trim();
			return full || effectiveProfile.username || item?.username || 'Usuario';
		}

		return item?.username || 'Usuario';
	}, [effectiveProfile, item?.username]);

	const avatarText = getInitials(displayName);

const visibleLinks = useMemo(() => {
  return navLinks.filter((link) => {
    if (
      link.adminOnly &&
      userRole !== "admi"
    ) {
      return false;
    }

    const moduleName =
      getModuleFromNav(
        link.to,
        link.label,
        link.module
      );

    /*
     * Mientras todavía se cargan los permisos,
     * no ocultamos prematuramente el menú.
     */
    if (perms === null) {
      return true;
    }

    /*
     * Los destinos públicos o sin módulo
     * siempre son visibles.
     */
    if (!moduleName) {
      return true;
    }

    return canAccessModule(
      perms,
      moduleName
    );
  });
}, [
  navLinks,
  perms,
  userRole,
]);

	const showDenied = (msg = 'Módulo bloqueado. Solicita acceso al administrador.') => {
		setDeniedMsg(msg);
	};

	const handleLogout = async () => {
		setUserMenuOpen(false);
		setDrawerOpen(false);

		try {
			clearPermissionsCache();

			if (onLogout) {
				await onLogout();
			} else {
				await logout();
				router.replace('/');
			}
		} catch {
			router.replace('/');
		}
	};

const handleNavSelect = (
  link: NavLink
) => {
  const moduleName =
    getModuleFromNav(
      link.to,
      link.label,
      link.module
    );

  if (
    link.adminOnly &&
    userRole !== "admi"
  ) {
    showDenied();
    return;
  }

  if (
    perms !== null &&
    moduleName &&
    !canAccessModule(
      perms,
      moduleName
    )
  ) {
    showDenied(
      `No tienes permiso para acceder a ${link.label}.`
    );

    return;
  }

  setDrawerOpen(false);
  setUserMenuOpen(false);

  if (onNavPress) {
    onNavPress(link);
    return;
  }

  router.push(
    link.to as any
  );
};

	const handleOpenDrawer = () => {
		onMenuPress?.();
		setDrawerOpen(true);
	};

	const handleNotifications = () => {
		onNotificationsPress?.();
		setNotificationsOpen(true);
	};

	const handleAvatar = () => {
		onAvatarPress?.();
		setUserMenuOpen(true);
	};

	const hasNotificationBadge =
		typeof notificationCount === 'number' ? notificationCount > 0 : true;

	const notificationLabel =
		typeof notificationCount === 'number'
			? notificationCount > 99
			? '99+'
			: String(notificationCount)
				: null;

				const renderAvatar = () => {
					if (!avatarError && imgUrl) {
						return (
							<Image
								source={{ uri: imgUrl }}
								style={{ width: '100%', height: '100%' }}
								resizeMode="cover"
								onError={() => setAvatarError(true)}
							/>
						);
					}

					return (
						<View
							style={[
								StyleSheet.absoluteFillObject,
								{
									alignItems: 'center',
									justifyContent: 'center',
									backgroundColor: theme.colors.brand.primary,
								},
							]}
						>
							<Text
								style={{
									color: theme.colors.text.inverse,
									fontFamily: theme.typography.label.sm.fontFamily,
									fontWeight: '700',
									fontSize: theme.typography.label.sm.fontSize,
									lineHeight: theme.typography.label.sm.lineHeight,
								}}
							>
								{avatarText}
							</Text>
						</View>
					);
				};

				const renderNavItem = (link: NavLink) => {
					const Icon = link.icon;

					return (
						<Pressable
							key={`${link.label}-${link.to}`}
							onPress={() => handleNavSelect(link)}
							style={({ pressed }) => [styles.navItem, pressed && { opacity: 0.8 }]}
						>
							{Icon ? (
								<Icon
									size={18}
									color={variantMeta.iconColor}
								/>
							) : null}

							<Text
								numberOfLines={1}
								style={styles.navItemText}
							>
								{link.label}
							</Text>
						</Pressable>
					);
				};

				return (
					<>
						<View
							style={[
								styles.container,
								variantMeta.useGradient && variantMeta.gradientColors
									? { backgroundColor: variantMeta.gradientColors[0] }
									: null,
							]}
						>
							<View style={styles.inner}>
								<View style={styles.leftSlot}>
									{!responsive.showInlineNav ? (
										<Pressable
											onPress={handleOpenDrawer}
											style={({ pressed }) => [
												styles.hamburgerButton,
												pressed && { opacity: 0.8 },
											]}
											accessibilityRole="button"
											accessibilityLabel="Abrir menú"
										>
											<MaterialIcons
												name="menu"
												size={22}
												color={variantMeta.iconColor}
											/>
										</Pressable>
									) : null}

									<Pressable
										onPress={() => router.push('/(main)/publica' as any)}
										style={({ pressed }) => [
											styles.logoTouch,
											pressed && { opacity: 0.85 },
										]}
									>
										{showLogo && logoSrc ? (
											<Image source={logoSrc} style={styles.logo} resizeMode="contain" />
										) : null}

										<Text numberOfLines={1} style={styles.titleText}>
											{title}
										</Text>
									</Pressable>
								</View>

								<View style={styles.centerSlot}>
									{responsive.showInlineNav ? (
										<ScrollView
											horizontal
											showsHorizontalScrollIndicator={false}
											contentContainerStyle={styles.navSection}
										>
											{visibleLinks.map(renderNavItem)}
										</ScrollView>
									) : null}

									{showSearch && responsive.showInlineNav && SearchComponent ? (
										<View style={styles.searchSlot}>{SearchComponent}</View>
									) : null}
								</View>

								<View style={styles.actionsSection}>
									<Pressable
										onPress={handleNotifications}
										style={({ pressed }) => [
											styles.iconButton,
											pressed && { opacity: 0.8 },
										]}
										accessibilityRole="button"
										accessibilityLabel="Ver notificaciones"
									>
										<MaterialIcons
											name="notifications-none"
											size={22}
											color={variantMeta.iconColor}
										/>

										{hasNotificationBadge ? (
											<View
												style={{
													position: 'absolute',
													top: 6,
													right: 6,
													minWidth: notificationLabel ? 18 : 10,
													height: notificationLabel ? 18 : 10,
													borderRadius: 999,
													paddingHorizontal: notificationLabel ? 4 : 0,
													backgroundColor: theme.colors.feedback.error,
													alignItems: 'center',
													justifyContent: 'center',
													borderWidth: 1,
													borderColor: theme.colors.surface.card,
												}}
											>
												{notificationLabel ? (
													<Text
														style={{
															color: theme.colors.text.inverse,
															fontSize: 10,
															fontWeight: '700',
														}}
													>
														{notificationLabel}
													</Text>
												) : null}
											</View>
										) : null}
									</Pressable>

									<Pressable
										onPress={handleAvatar}
										style={({ pressed }) => [
											styles.avatarButton,
											pressed && { opacity: 0.85 },
										]}
										accessibilityRole="button"
										accessibilityLabel="Opciones de cuenta"
									>
										{renderAvatar()}
									</Pressable>

									{onLogout ? (
										<Pressable
											onPress={handleLogout}
											style={({ pressed }) => [
												styles.iconButton,
												pressed && { opacity: 0.8 },
											]}
											accessibilityRole="button"
											accessibilityLabel="Cerrar sesión"
										>
											<MaterialIcons
												name="logout"
												size={20}
												color={variantMeta.iconColor}
											/>
										</Pressable>
									) : null}
								</View>
							</View>
						</View>

						<Modal
							visible={drawerOpen}
							transparent
							animationType="fade"
							onRequestClose={() => setDrawerOpen(false)}
						>
							<Pressable
								style={[modalStyles.backdrop, { backgroundColor: theme.colors.overlay.backdrop }]}
								onPress={() => setDrawerOpen(false)}
							>
								<Pressable
									onPress={(e) => e.stopPropagation()}
									style={[
										modalStyles.drawerPanel,
										{
											backgroundColor: theme.colors.surface.card,
											borderRightColor: theme.colors.border.default,
											paddingTop: insets.top + theme.spacing.lg,
										},
									]}
								>
									<Text
										style={{
											color: theme.colors.text.primary,
											fontFamily: theme.typography.heading.h3.sans.regular.fontFamily,
											fontWeight: theme.typography.heading.h3.sans.regular.fontWeight,
											fontSize: theme.typography.heading.h3.sans.regular.fontSize,
											lineHeight: theme.typography.heading.h3.sans.regular.lineHeight,
											marginBottom: theme.spacing.lg,
										}}
									>
										Menú
									</Text>

									<ScrollView showsVerticalScrollIndicator={false}>
										{visibleLinks.map((link) => {
											const Icon = link.icon;

											return (
												<Pressable
													key={`drawer-${link.label}-${link.to}`}
													onPress={() => handleNavSelect(link)}
													style={({ pressed }) => [
														modalStyles.drawerItem,
														{
															borderBottomColor: theme.colors.divider,
															backgroundColor: pressed ? theme.colors.surface.subtle : 'transparent',
														},
													]}
												>
													<View style={modalStyles.drawerItemLeft}>
														{Icon ? (
															<Icon
																size={20}
																color={theme.colors.icon.primary}
															/>
														) : null}

														<Text
															style={{
																color: theme.colors.text.primary,
																fontFamily: theme.typography.body.md.fontFamily,
																fontWeight: theme.typography.body.md.fontWeight,
																fontSize: theme.typography.body.md.fontSize,
																lineHeight: theme.typography.body.md.lineHeight,
															}}
														>
															{link.label}
														</Text>
													</View>

													<MaterialIcons
														name="chevron-right"
														size={20}
														color={theme.colors.icon.secondary}
													/>
												</Pressable>
											);
										})}

										<Pressable
											onPress={handleLogout}
											style={({ pressed }) => [
												modalStyles.drawerItem,
												{
													borderBottomColor: theme.colors.divider,
													backgroundColor: pressed ? theme.colors.feedback.errorSurface : 'transparent',
												},
											]}
										>
											<View style={modalStyles.drawerItemLeft}>
												<MaterialIcons
													name="logout"
													size={20}
													color={theme.colors.feedback.error}
												/>

												<Text
													style={{
														color: theme.colors.feedback.error,
														fontFamily: theme.typography.body.md.fontFamily,
														fontWeight: '700',
														fontSize: theme.typography.body.md.fontSize,
														lineHeight: theme.typography.body.md.lineHeight,
													}}
												>
													Cerrar sesión
												</Text>
											</View>
										</Pressable>
									</ScrollView>
								</Pressable>
							</Pressable>
						</Modal>

	  <Modal
		  visible={notificationsOpen}
		  transparent
		  animationType="fade"
		  onRequestClose={() => setNotificationsOpen(false)}
	  >
		  <Pressable
			  style={[modalStyles.backdropCenter, { backgroundColor: theme.colors.overlay.scrim }]}
			  onPress={() => setNotificationsOpen(false)}
		  >
			  <Pressable
				  onPress={(e) => e.stopPropagation()}
				  style={[
					  modalStyles.sheetPanel,
					  {
						  backgroundColor: theme.colors.surface.card,
						  marginTop: insets.top + theme.spacing.md,
						  borderColor: theme.colors.border.default,
					  },
				  ]}
			  >
				  <View style={modalStyles.sheetHeader}>
					  <Text
						  style={{
							  color: theme.colors.text.primary,
							  fontFamily: theme.typography.heading.h3.sans.regular.fontFamily,
							  fontWeight: theme.typography.heading.h3.sans.regular.fontWeight,
							  fontSize: theme.typography.heading.h3.sans.regular.fontSize,
							  lineHeight: theme.typography.heading.h3.sans.regular.lineHeight,
						  }}
					  >
						  Notificaciones
					  </Text>

					  <Pressable
						  onPress={() => setNotificationsOpen(false)}
						  style={({ pressed }) => [
							  styles.iconButton,
							  { width: 36, height: 36 },
							  pressed && { opacity: 0.8 },
						  ]}
					  >
						  <MaterialIcons
							  name="close"
							  size={20}
							  color={theme.colors.icon.primary}
						  />
					  </Pressable>
				  </View>

				  <Notifications onClose={() => setNotificationsOpen(false)} />
			  </Pressable>
		  </Pressable>
	  </Modal>

						<Modal
							visible={userMenuOpen}
							transparent
							animationType="fade"
							onRequestClose={() => setUserMenuOpen(false)}
						>
							<Pressable
								style={[modalStyles.backdropCenter, { backgroundColor: theme.colors.overlay.scrim }]}
								onPress={() => setUserMenuOpen(false)}
							>
								<Pressable
									onPress={(e) => e.stopPropagation()}
									style={[
										modalStyles.userMenuPanel,
										{
											backgroundColor: theme.colors.surface.card,
											marginTop: insets.top + theme.spacing.md,
											borderColor: theme.colors.border.default,
										},
									]}
								>
									<View style={modalStyles.userHeader}>
										<View
											style={{
												width: 52,
												height: 52,
												borderRadius: theme.radius.infinity,
												overflow: 'hidden',
												backgroundColor: theme.colors.brand.primary,
												alignItems: 'center',
												justifyContent: 'center',
											}}
										>
											{!avatarError && imgUrl ? (
												<Image
													source={{ uri: imgUrl }}
													style={{ width: '100%', height: '100%' }}
													resizeMode="cover"
													onError={() => setAvatarError(true)}
												/>
											) : (
												<Text
													style={{
														color: theme.colors.text.inverse,
														fontWeight: '700',
														fontSize: 18,
													}}
												>
													{avatarText}
												</Text>
											)}
										</View>

										<View style={{ flex: 1 }}>
											<Text
												numberOfLines={1}
												style={{
													color: theme.colors.text.primary,
													fontFamily: theme.typography.label.md.fontFamily,
													fontWeight: '700',
													fontSize: theme.typography.label.md.fontSize,
													lineHeight: theme.typography.label.md.lineHeight,
												}}
											>
												{displayName}
											</Text>

											{effectiveProfile?.email ? (
												<Text
													numberOfLines={1}
													style={{
														color: theme.colors.text.secondary,
														fontFamily: theme.typography.body.sm.fontFamily,
														fontWeight: theme.typography.body.sm.fontWeight,
														fontSize: theme.typography.body.sm.fontSize,
														lineHeight: theme.typography.body.sm.lineHeight,
														marginTop: 2,
													}}
												>
													{effectiveProfile.email}
												</Text>
											) : null}
										</View>
									</View>

									<Pressable
										onPress={handleLogout}
										style={({ pressed }) => [
											modalStyles.menuItem,
											{
												borderTopColor: theme.colors.divider,
												backgroundColor: pressed ? theme.colors.feedback.errorSurface : 'transparent',
											},
										]}
									>
										<MaterialIcons
											name="logout"
											size={20}
											color={theme.colors.feedback.error}
										/>

										<Text
											style={{
												color: theme.colors.feedback.error,
												fontFamily: theme.typography.body.md.fontFamily,
												fontWeight: '700',
												fontSize: theme.typography.body.md.fontSize,
												lineHeight: theme.typography.body.md.lineHeight,
											}}
										>
											Cerrar sesión
										</Text>
									</Pressable>
								</Pressable>
							</Pressable>
						</Modal>

						{deniedMsg ? (
							<View
								pointerEvents="none"
								style={[
									modalStyles.toast,
									{
										backgroundColor: theme.colors.feedback.warningSurface,
										borderColor: theme.colors.feedback.warning,
										bottom: theme.spacing.x2l,
									},
								]}
							>
								<Text
									style={{
										color: theme.colors.feedback.warning,
										textAlign: 'center',
										fontFamily: theme.typography.body.sm.fontFamily,
										fontWeight: '700',
										fontSize: theme.typography.body.sm.fontSize,
										lineHeight: theme.typography.body.sm.lineHeight,
									}}
								>
									{deniedMsg}
								</Text>
							</View>
						) : null}
					</>
				);
};

export default Header;

const modalStyles = StyleSheet.create({
	backdrop: {
		flex: 1,
		flexDirection: 'row',
	},
	backdropCenter: {
		flex: 1,
		paddingHorizontal: 12,
	},
	drawerPanel: {
		width: '82%',
		maxWidth: 340,
		height: '100%',
		paddingHorizontal: 16,
		borderRightWidth: 1,
	},
	drawerItem: {
		minHeight: 54,
		paddingVertical: 12,
		borderBottomWidth: StyleSheet.hairlineWidth,
		justifyContent: 'center',
	},
	drawerItemLeft: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
	},
	sheetPanel: {
		width: '100%',
		maxHeight: '78%',
		borderRadius: 20,
		borderWidth: 1,
		padding: 12,
		alignSelf: 'center',
	},
	sheetHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: 12,
	},
	userMenuPanel: {
		width: '100%',
		maxWidth: 360,
		borderRadius: 20,
		borderWidth: 1,
		alignSelf: 'center',
		overflow: 'hidden',
	},
	userHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
		padding: 16,
	},
	menuItem: {
		minHeight: 52,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
		paddingHorizontal: 16,
		borderTopWidth: StyleSheet.hairlineWidth,
	},
	toast: {
		position: 'absolute',
		left: 16,
		right: 16,
		borderWidth: 1,
		borderRadius: 14,
		paddingHorizontal: 14,
		paddingVertical: 12,
	},
});
