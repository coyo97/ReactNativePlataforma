export type Perm = {
	module: any;
	action: any;
};

export type Role = {
	_id: string;
	name: string;
	permissions?: Array<
	| {
		module?: { name?: string } | string;
		action?: { name?: string } | string;
	}
	| {
		moduleName?: string;
		actionName?: string;
	}
	| {
		module_name?: string;
		action_name?: string;
	}
	>;
};

export type CurrentUser = {
	_id: string;
	roles?: { _id: string; name: string }[];
};

function extractName(value: any): string | null {
	if (!value) return null;

	if (typeof value === "string") {
		return value.toLowerCase().trim();
	}

	if (typeof value === "object") {
		const candidate =
			value.name ??
			value.nombre ??
			value.label ??
			value.slug ??
			value.code ??
			value.key ??
			null;

		if (typeof candidate === "string") {
			return candidate.toLowerCase().trim();
		}
	}

	return null;
}

export function buildPermissionSet(user: CurrentUser, allRoles: Role[]): Set<string> {
	const roleNames = new Set(
		(user.roles || [])
		.map((role) => role.name?.toLowerCase().trim())
		.filter(Boolean)
	);

	const permissions = new Set<string>();

	for (const role of allRoles) {
		const roleName = role.name?.toLowerCase().trim();
		if (!roleName || !roleNames.has(roleName)) continue;

		for (const rawPermission of role.permissions || []) {
			const moduleName =
				extractName((rawPermission as any).module) ??
				extractName((rawPermission as any).moduleName) ??
				extractName((rawPermission as any).module_name);

			const actionName =
				extractName((rawPermission as any).action) ??
				extractName((rawPermission as any).actionName) ??
				extractName((rawPermission as any).action_name);

			if (moduleName && actionName) {
				permissions.add(`${moduleName}:${actionName}`);
			}
		}
	}

	return permissions;
}

export function can(perms: Set<string>, module: string, action: string): boolean {
	return perms.has(`${module.toLowerCase().trim()}:${action.toLowerCase().trim()}`);
}
