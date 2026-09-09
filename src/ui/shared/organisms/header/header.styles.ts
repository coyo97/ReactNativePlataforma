import { StyleSheet } from 'react-native';
import type { AppTheme } from '../../../../theme/types';
import { getResponsiveFlags } from '../../../../theme/breakpoints';
import type { HeaderVariant } from './header.types';

export type HeaderVariantMeta = {
  backgroundColor: string;
  textColor: string;
  iconColor: string;
  borderColor: string;
  useGradient: boolean;
  gradientColors?: readonly string[];
  shadowStyle: object;
};

export const getHeaderVariantMeta = (
  theme: AppTheme,
  variant: HeaderVariant = 'default'
): HeaderVariantMeta => {
  switch (variant) {
    case 'surface':
      return {
        backgroundColor: theme.colors.header.background,
        textColor: theme.colors.header.text,
        iconColor: theme.colors.header.text,
        borderColor: theme.colors.divider,
        useGradient: false,
        shadowStyle: theme.shadows.xs,
      };

    case 'dark':
      return {
        backgroundColor: theme.tokens.colors.neutral.grayStrongDark[800],
        textColor: theme.tokens.colors.neutral.white[900],
        iconColor: theme.tokens.colors.neutral.white[900],
        borderColor: theme.tokens.colors.neutral.grayStrongDark[400],
        useGradient: false,
        shadowStyle: theme.shadows.sm,
      };

    case 'transparent':
      return {
        backgroundColor: 'transparent',
        textColor: theme.colors.text.primary,
        iconColor: theme.colors.icon.primary,
        borderColor: 'transparent',
        useGradient: false,
        shadowStyle: theme.shadows.none,
      };

    case 'gradient':
      return {
        backgroundColor: 'transparent',
        textColor: theme.tokens.colors.neutral.white[900],
        iconColor: theme.tokens.colors.neutral.white[900],
        borderColor: 'transparent',
        useGradient: true,
        gradientColors: theme.tokens.colors.gradients.oceanTurquoise,
        shadowStyle: theme.shadows.md,
      };

    case 'default':
    default:
      return {
        backgroundColor: theme.colors.header.background,
        textColor: theme.colors.header.text,
        iconColor: theme.colors.header.text,
        borderColor: theme.colors.divider,
        useGradient: false,
        shadowStyle: theme.shadows.xs,
      };
  }
};

type CreateHeaderStylesParams = {
  theme: AppTheme;
  variant?: HeaderVariant;
  width: number;
  topInset?: number;
};

export const createHeaderStyles = ({
  theme,
  variant = 'default',
  width,
  topInset = 0,
}: CreateHeaderStylesParams) => {
  const responsive = getResponsiveFlags(width);
  const variantMeta = getHeaderVariantMeta(theme, variant);

  const horizontalPadding = responsive.isCompactHeader
    ? theme.spacing.sm
    : theme.spacing.lg;

  const verticalPadding = responsive.isCompactHeader
    ? theme.spacing.sm
    : theme.spacing.md;

  const logoSize = responsive.isCompactHeader ? 30 : 36;
  const actionSize = responsive.isCompactHeader ? 38 : 42;

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      paddingTop: topInset + verticalPadding,
      paddingBottom: verticalPadding,
      paddingHorizontal: horizontalPadding,
      backgroundColor: variantMeta.useGradient
        ? 'transparent'
        : variantMeta.backgroundColor,
      borderBottomWidth: variant === 'transparent' ? 0 : 1,
      borderBottomColor: variantMeta.borderColor,
      ...variantMeta.shadowStyle,
    },

    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.md,
    },

    leftSlot: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      flexShrink: 0,
    },

    centerSlot: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      minWidth: 0,
    },

    navSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      flexShrink: 1,
    },

    navHidden: {
      display: 'none',
    },

    navItem: {
      minHeight: 36,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.infinity,
      backgroundColor:
        variant === 'transparent'
          ? 'rgba(255,255,255,0.08)'
          : theme.colors.surface.subtle,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs,
    },

    navItemText: {
      color: variantMeta.textColor,
      fontFamily: theme.typography.label.sm.fontFamily,
      fontWeight: theme.typography.label.sm.fontWeight,
      fontSize: theme.typography.label.sm.fontSize,
      lineHeight: theme.typography.label.sm.lineHeight,
    },

    logoTouch: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      flexShrink: 1,
    },

    logo: {
      width: logoSize,
      height: logoSize,
      borderRadius: theme.radius.sm4x,
    },

    titleText: {
      color: variantMeta.textColor,
      fontFamily: theme.typography.label.lg.fontFamily,
      fontWeight: theme.typography.label.lg.fontWeight,
      fontSize: responsive.isCompactHeader
        ? theme.typography.label.md.fontSize
        : theme.typography.label.lg.fontSize,
      lineHeight: responsive.isCompactHeader
        ? theme.typography.label.md.lineHeight
        : theme.typography.label.lg.lineHeight,
      flexShrink: 1,
    },

    actionsSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      flexShrink: 0,
    },

    iconButton: {
      width: actionSize,
      height: actionSize,
      borderRadius: theme.radius.infinity,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        variant === 'transparent'
          ? 'rgba(255,255,255,0.08)'
          : theme.colors.surface.subtle,
      borderWidth: 1,
      borderColor:
        variant === 'transparent'
          ? 'rgba(255,255,255,0.14)'
          : theme.colors.border.default,
    },

    avatarButton: {
      width: actionSize,
      height: actionSize,
      borderRadius: theme.radius.infinity,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      backgroundColor: theme.colors.surface.card,
    },

    searchSlot: {
      flex: 1,
      minWidth: 0,
      maxWidth: responsive.showInlineNav ? 420 : undefined,
    },

    hamburgerButton: {
      width: actionSize,
      height: actionSize,
      borderRadius: theme.radius.infinity,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        variant === 'transparent'
          ? 'rgba(255,255,255,0.08)'
          : theme.colors.surface.subtle,
      borderWidth: 1,
      borderColor:
        variant === 'transparent'
          ? 'rgba(255,255,255,0.14)'
          : theme.colors.border.default,
    },
  });

  return {
    styles,
    responsive,
    variantMeta,
  };
};
