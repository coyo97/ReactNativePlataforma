// src/config/configEnvs.ts
const parseEnvString = (envVar: string): string => {
	const v = process.env[envVar];
	if (!v) throw new Error(`Environment variable ${envVar} is not set`);
	return v;
};

interface EnvVariables {
	SITENAME: string;
	HOST: string;
	SERVICE: string;
}

const getEnvVariables = (): EnvVariables => {
	const SITENAME = parseEnvString("EXPO_PUBLIC_SITE_NAME");
	const HOST = parseEnvString("EXPO_PUBLIC_BACKEND_HOST");
	const SERVICE = parseEnvString("EXPO_PUBLIC_BACKEND_SERVICE");
	return { SITENAME, HOST, SERVICE };
};

export default getEnvVariables;
