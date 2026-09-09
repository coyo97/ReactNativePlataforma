// src/async/services/authService.ts
import { post } from "../api";
import getEnvVariables from "../../config/configEnvs";
import { LoginResponse } from "../../types/auth";

const { HOST, SERVICE } = getEnvVariables();
const BASE_URL = `${HOST}${SERVICE}/users`;

/* ---------- Registro de usuario ---------- */
export type RegisterPayload = {
	username: string;
	email: string;
	password: string;

	// opcionales para no romper backend
	careers?: string[];
	apellidoPaterno?: string;
	apellidoMaterno?: string;
	accountType?: "guest" | "university";
	schoolName?: string;
};

export const registerUser = async (userData: RegisterPayload) => {
	const res = await post(`${BASE_URL}`, userData);
	return res;
};

export const login = async (credentials: { email: string; password: string }): Promise<LoginResponse> => {
	const res = await post<LoginResponse>(`${BASE_URL}/login`, credentials);
	return res;
};

// OJO: en tu web tienes `${BASE_URL}/users/forgot-password`
// pero BASE_URL ya termina en /users, eso haría /users/users/forgot-password.
// Si tu backend realmente es /users/forgot-password, usa esta versión:
export const forgotPassword = (email: string) =>
	post(`${BASE_URL}/forgot-password`, { email });

export const resetPassword = (token: string, password: string) =>
	post(`${BASE_URL}/reset-password/${token}`, { password });
