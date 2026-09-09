import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Header from '../../../shared/organisms/header/Header';
import { navLinks } from '../../../../config/navLinks';
import { useAuthStore } from '../../../../utils/auth/session';
import { useAppTheme } from '../../../../theme/useAppTheme';

const PublicaScreen: React.FC = () => {
	const { theme } = useAppTheme();
	const rolesJson = useAuthStore((state) => state.rolesJson);
	const username = useAuthStore((state) => state.username);

	const hasAdmin = useMemo(() => {
		try {
			const parsed = JSON.parse(rolesJson || '[]');
			if (!Array.isArray(parsed)) return false;

			return parsed.includes('admi') || parsed.includes('admin');
		} catch {
			return false;
		}
	}, [rolesJson]);

	const visibleLinks = navLinks.filter((link) => !link.adminOnly || hasAdmin);

	const styles = useMemo(
		() =>
			StyleSheet.create({
			screen: {
				flex: 1,
				backgroundColor: theme.colors.surface.screen,
			},
			content: {
				flex: 1,
				paddingHorizontal: theme.spacing.lg,
				paddingTop: theme.spacing.xl,
				paddingBottom: theme.spacing.xl,
			},
			heroCard: {
				backgroundColor: theme.colors.surface.card,
				borderRadius: theme.radius.mdlg,
				borderWidth: 1,
				borderColor: theme.colors.border.default,
				padding: theme.spacing.xl,
				...theme.shadows.md,
			},
			title: {
				color: theme.colors.text.primary,
				fontFamily: theme.typography.heading.h2.sans.semiBold.fontFamily,
				fontWeight: theme.typography.heading.h2.sans.semiBold.fontWeight,
				fontSize: theme.typography.heading.h2.sans.semiBold.fontSize,
				lineHeight: theme.typography.heading.h2.sans.semiBold.lineHeight,
				marginBottom: theme.spacing.sm,
			},
			subtitle: {
				color: theme.colors.text.secondary,
				fontFamily: theme.typography.body.md.fontFamily,
				fontWeight: theme.typography.body.md.fontWeight,
				fontSize: theme.typography.body.md.fontSize,
				lineHeight: theme.typography.body.md.lineHeight,
			},
			badge: {
				alignSelf: 'flex-start',
				marginTop: theme.spacing.lg,
				paddingHorizontal: theme.spacing.md,
				paddingVertical: theme.spacing.xs,
				borderRadius: theme.radius.infinity,
				backgroundColor: theme.colors.feedback.infoSurface,
			},
			badgeText: {
				color: theme.colors.text.accent,
				fontFamily: theme.typography.label.sm.fontFamily,
				fontWeight: theme.typography.label.sm.fontWeight,
				fontSize: theme.typography.label.sm.fontSize,
				lineHeight: theme.typography.label.sm.lineHeight,
			},
		}),
		[theme]
	);

	return (
		<View style={styles.screen}>
			<Header
				logoSrc={require('../../../../../assets/images/Escudo_Universidad_Autónoma_Tomás_Frías.png')}
				title="UATF"
				variant="gradient"
				navLinks={visibleLinks}
				userRole={hasAdmin ? 'admi' : 'student'}
				notificationCount={0}
			/>

			<View style={styles.content}>
				<View style={styles.heroCard}>
					<Text style={styles.title}>
						Bienvenido{username ? `, ${username}` : ''}
					</Text>

					<Text style={styles.subtitle}>
						Esta es la planilla principal móvil. Por ahora solo dejamos el
						header funcionando correctamente para seguir construyendo el resto
						de módulos.
					</Text>

					<View style={styles.badge}>
						<Text style={styles.badgeText}>Header activo</Text>
					</View>
				</View>
			</View>
		</View>
	);
};

export default PublicaScreen;
