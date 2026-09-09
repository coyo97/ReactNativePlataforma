import * as SecureStore from "expo-secure-store";
import { create } from "zustand";

const KEY_TOKEN = "token";
const KEY_USERID = "userId";
const KEY_ROLES = "roles";
const KEY_USERNAME = "username";
const KEY_ACCOUNT_TYPE = "accountType";

export type AccountType = "guest" | "university";

export interface LoginResponse {
	token: string;
	userId: string;
	roles?: any;
	username?: string;
	accountType?: AccountType;
}

function normalizeRoleNames(input: any): string[] {
	const lower = (s: unknown) => String(s ?? "").trim().toLowerCase();

	if (!input) return [];

	if (typeof input === "string") {
		try {
			const parsed = JSON.parse(input);
			return normalizeRoleNames(parsed);
		} catch {
			return [lower(input)];
		}
	}

	if (Array.isArray(input)) {
		return input
		.map((role) => {
			if (typeof role === "string") return lower(role);
			if (role && typeof role === "object") {
				return lower((role as any).name ?? (role as any).role);
			}
			return "";
		})
		.filter(Boolean);
	}

	if (typeof input === "object") {
		return [lower((input as any).name ?? (input as any).role ?? "")].filter(Boolean);
	}

	return [];
}

async function getStoredValue(key: string): Promise<string | null> {
	return SecureStore.getItemAsync(key);
}

async function setStoredValue(key: string, value: string): Promise<void> {
	await SecureStore.setItemAsync(key, value);
}

async function deleteStoredValue(key: string): Promise<void> {
	await SecureStore.deleteItemAsync(key);
}

type AuthState = {
	checking: boolean;
	token: string | null;
	userId: string;
	username: string;
	accountType: AccountType;
	rolesJson: string;
	hydrate: () => Promise<void>;
	saveSession: (session: LoginResponse) => Promise<void>;
	logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
	checking: true,
	token: null,
	userId: "",
	username: "",
	accountType: "guest",
	rolesJson: "[]",

	hydrate: async () => {
		const [token, userId, username, accountType, rolesJson] = await Promise.all([
			getStoredValue(KEY_TOKEN),
			getStoredValue(KEY_USERID),
			getStoredValue(KEY_USERNAME),
			getStoredValue(KEY_ACCOUNT_TYPE),
			getStoredValue(KEY_ROLES),
		]);

		set({
			checking: false,
			token: token ?? null,
			userId: userId ?? "",
			username: username ?? "",
			accountType: accountType === "university" ? "university" : "guest",
			rolesJson: rolesJson ?? "[]",
		});
	},

	saveSession: async ({ token, userId, roles, username, accountType }: LoginResponse) => {
		const roleNames = roles !== undefined ? normalizeRoleNames(roles) : [];

		await Promise.all([
			setStoredValue(KEY_TOKEN, token),
			setStoredValue(KEY_USERID, userId),
			setStoredValue(KEY_ROLES, JSON.stringify(roleNames)),
			setStoredValue(KEY_ACCOUNT_TYPE, accountType ?? "guest"),
			setStoredValue(KEY_USERNAME, username ?? ""),
		]);

		set({
			token,
			userId,
			username: username ?? "",
			accountType: accountType ?? "guest",
			rolesJson: JSON.stringify(roleNames),
			checking: false,
		});
	},

	logout: async () => {
		await Promise.all([
			deleteStoredValue(KEY_TOKEN),
			deleteStoredValue(KEY_USERID),
			deleteStoredValue(KEY_ROLES),
			deleteStoredValue(KEY_USERNAME),
			deleteStoredValue(KEY_ACCOUNT_TYPE),
		]);

		set({
			token: null,
			userId: "",
			username: "",
			accountType: "guest",
			rolesJson: "[]",
			checking: false,
		});
	},
}));

export const saveSession = async (session: LoginResponse): Promise<void> => {
	await useAuthStore.getState().saveSession(session);
};

export const logout = async (): Promise<void> => {
	await useAuthStore.getState().logout();
};

export const getToken = async (): Promise<string | null> => {
	return getStoredValue(KEY_TOKEN);
};

export const getUserId = async (): Promise<string> => {
	return (await getStoredValue(KEY_USERID)) ?? "";
};

export const getUserRole = async (): Promise<string> => {
	return (await getStoredValue(KEY_ROLES)) ?? "";
};

export const getUsername = async (): Promise<string> => {
	return (await getStoredValue(KEY_USERNAME)) ?? "";
};

export const getAccountType = async (): Promise<AccountType> => {
	const value = await getStoredValue(KEY_ACCOUNT_TYPE);
	return value === "university" ? "university" : "guest";
};

export const getRoleNames = async (): Promise<string[]> => {
	const raw = await getStoredValue(KEY_ROLES);
	if (!raw) return [];

	try {
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed)
			? parsed.map((item) => String(item).trim().toLowerCase()).filter(Boolean)
			: [];
	} catch {
		return [];
	}
};

export async function userHasAdminRole(): Promise<boolean> {
	const roles = await getRoleNames();
	return roles.includes("admi") || roles.includes("admin");
}
