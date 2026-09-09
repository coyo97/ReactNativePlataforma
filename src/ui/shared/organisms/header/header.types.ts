import type { ReactNode, ComponentType } from 'react';
import type { ImageSourcePropType } from 'react-native';
import type { UserProfile } from '../../../../types/profile';

export type HeaderVariant =
	| 'surface'
| 'dark'
| 'transparent'
| 'gradient'
| 'default';

export type HeaderIconProps = {
	size?: number;
	color?: string;
};

export interface NavLink {
  label: string;
  to: string;

  /*
   * Nombre exacto del módulo utilizado
   * por los permisos del backend.
   *
   * Ejemplo:
   * module: "message"
   * permiso: message:read
   */
  module?: string;

  icon?: ComponentType<HeaderIconProps>;
  adminOnly?: boolean;
}

export type MinimalUserLike = {
	username?: string;
	profile?: {
		profilePicture?: string;
	};
	profilePicture?: string;
};

export interface HeaderProps {
	logoSrc?: ImageSourcePropType;
	title?: string;
	navLinks: NavLink[];
	userRole?: string;
	onLogout?: () => void | Promise<void>;
	onNotificationsPress?: () => void;
	onAvatarPress?: () => void;
	onMenuPress?: () => void;
	onNavPress?: (link: NavLink) => void;
	variant?: HeaderVariant;
	SearchComponent?: ReactNode;
	profile?: UserProfile;
	item?: MinimalUserLike;
	notificationCount?: number;
	showLogo?: boolean;
	showSearch?: boolean;
}
