import { StyleSheet } from 'react-native';
import type { AppTheme } from '../../../theme/types';

export const createNotificationsStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      width: '100%',
      maxHeight: 420,
      backgroundColor: theme.colors.surface.card,
      borderRadius: theme.radius.mdlg,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      padding: theme.spacing.lg,
      ...theme.shadows.lg,
    },

    content: {
      paddingBottom: theme.spacing.sm,
      gap: theme.spacing.sm,
    },

    item: {
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      backgroundColor: theme.colors.surface.subtle,
      gap: theme.spacing.sm,
    },

    unreadItem: {
      backgroundColor: theme.colors.feedback.infoSurface,
      borderColor: theme.colors.border.focus,
    },

    reportItem: {
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.feedback.error,
      backgroundColor: theme.colors.feedback.errorSurface,
    },

    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: theme.spacing.sm,
    },

    message: {
      flex: 1,
      color: theme.colors.text.primary,
      fontFamily: theme.typography.body.sm.fontFamily,
      fontWeight: theme.typography.body.sm.fontWeight,
      fontSize: theme.typography.body.sm.fontSize,
      lineHeight: theme.typography.body.sm.lineHeight,
    },

    unreadMessage: {
      fontWeight: '700',
    },

    metaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },

    dateText: {
      color: theme.colors.text.muted,
      fontFamily: theme.typography.caption.md.fontFamily,
      fontWeight: theme.typography.caption.md.fontWeight,
      fontSize: theme.typography.caption.md.fontSize,
      lineHeight: theme.typography.caption.md.lineHeight,
    },

    actionButton: {
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.radius.sm4x,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },

    dangerActionButton: {
      borderColor: theme.colors.feedback.error,
    },

    actionButtonText: {
      color: theme.colors.feedback.error,
      fontFamily: theme.typography.label.sm.fontFamily,
      fontWeight: theme.typography.label.sm.fontWeight,
      fontSize: theme.typography.label.sm.fontSize,
      lineHeight: theme.typography.label.sm.lineHeight,
    },

    emptyText: {
      color: theme.colors.text.muted,
      textAlign: 'center',
      paddingVertical: theme.spacing.xl,
      fontFamily: theme.typography.body.sm.fontFamily,
      fontWeight: theme.typography.body.sm.fontWeight,
      fontSize: theme.typography.body.sm.fontSize,
      lineHeight: theme.typography.body.sm.lineHeight,
    },

    loadingText: {
      color: theme.colors.text.secondary,
      textAlign: 'center',
      paddingVertical: theme.spacing.xl,
      fontFamily: theme.typography.body.sm.fontFamily,
      fontWeight: theme.typography.body.sm.fontWeight,
      fontSize: theme.typography.body.sm.fontSize,
      lineHeight: theme.typography.body.sm.lineHeight,
    },
  });
