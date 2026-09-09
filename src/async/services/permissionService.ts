import { get, post } from '../api';
import getEnvVariables from '../../config/configEnvs';

const { HOST, SERVICE } = getEnvVariables();

interface Permission {
	_id: string;
	name: string;
}

const url = (path: string) => `${HOST}${SERVICE}${path}`;

export interface PermissionPayload {
	moduleId: string;
	actionId: string;
	name: string;
}

export const createPermission = async (payload: PermissionPayload) =>
	post<{ permission: Permission }>(url('/permissions'), payload);

export const fetchPermissions = async (): Promise<Permission[]> => {
	const { permissions } = await get<{ permissions: Permission[] }>(
		url('/permissions'),
		{}
	);

	return permissions ?? [];
};

let permissionsCache: string[] | null = null;
let permissionsCacheTime = 0;

const PERMISSIONS_CACHE_TTL = 5 * 60 * 1000;

export const clearPermissionsCache = () => {
	permissionsCache = null;
	permissionsCacheTime = 0;
};

export const getMyPermissions = async (): Promise<string[]> => {
	const now = Date.now();

	if (
		permissionsCache &&
		now - permissionsCacheTime < PERMISSIONS_CACHE_TTL
	) {
		return permissionsCache;
	}

	try {
		const { permissions } = await get<{ permissions: string[] }>(
			url('/me/permissions'),
			{}
		);

		const normalized = permissions ?? [];

		permissionsCache = normalized;
		permissionsCacheTime = Date.now();

		return normalized;
	} catch (error) {
		console.warn('Error al obtener permisos del usuario');

		permissionsCache = [];
		permissionsCacheTime = Date.now();

		return [];
	}
};
