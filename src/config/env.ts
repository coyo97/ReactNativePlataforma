import Constants from "expo-constants";

type Extra = {
	API_HOST: string;
	API_SERVICE: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Partial<Extra>;

export function getEnv() {
	const HOST = extra.API_HOST ?? "http://127.0.0.1:8000";
	const SERVICE = extra.API_SERVICE ?? "/v1.0/api";
	return { HOST, SERVICE, BASE_URL: `${HOST}${SERVICE}` };
}
