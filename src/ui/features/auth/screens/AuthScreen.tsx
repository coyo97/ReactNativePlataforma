import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";
import { login, registerUser, RegisterPayload } from "../../../../async/services/authService";
import { useAuthStore } from "../../../../utils/auth/session";

type Mode = "login" | "register";

function Input({
	label,
	value,
	onChangeText,
	secureTextEntry,
	keyboardType,
	autoCapitalize = "none",
}: {
	label: string;
	value: string;
	onChangeText: (v: string) => void;
	secureTextEntry?: boolean;
	keyboardType?: any;
	autoCapitalize?: "none" | "sentences" | "words" | "characters";
}) {
	return (
		<View style={{ gap: 6 }}>
			<Text style={{ fontSize: 13, opacity: 0.8 }}>{label}</Text>
			<TextInput
				value={value}
				onChangeText={onChangeText}
				secureTextEntry={secureTextEntry}
				keyboardType={keyboardType}
				autoCapitalize={autoCapitalize}
				style={{
					borderWidth: 1,
					borderColor: "#111",
					borderRadius: 12,
					paddingVertical: 12,
					paddingHorizontal: 12,
				}}
			/>
		</View>
	);
}

function TabButton({
	active,
	label,
	onPress,
}: {
	active: boolean;
	label: string;
	onPress: () => void;
}) {
	return (
		<Pressable
			onPress={onPress}
			style={{
				flex: 1,
				paddingVertical: 12,
				borderRadius: 12,
				alignItems: "center",
				backgroundColor: active ? "#111" : "transparent",
				borderWidth: 1,
				borderColor: "#111",
			}}
		>
			<Text style={{ color: active ? "#fff" : "#111", fontWeight: "700" }}>{label}</Text>
		</Pressable>
	);
}

export default function AuthScreen() {
	const router = useRouter();
	const saveSession = useAuthStore((s) => s.saveSession);

	const [mode, setMode] = useState<Mode>("login");
	const [loading, setLoading] = useState(false);

	// login
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	// register
	const [username, setUsername] = useState("");
	const [regEmail, setRegEmail] = useState("");
	const [regPassword, setRegPassword] = useState("");

	const title = useMemo(() => (mode === "login" ? "Iniciar sesión" : "Crear cuenta"), [mode]);

	const onLogin = async () => {
		if (!email.trim() || !password.trim()) {
			Alert.alert("Faltan datos", "Escribe tu email y contraseña.");
			return;
		}

		setLoading(true);
		try {
			const res: any = await login({ email: email.trim(), password });

			// según tu backend:
			const token = res.token;
			const userId = res.userId;

			if (!token || !userId) {
				Alert.alert("Error", "Respuesta inválida del backend (sin token/userId).");
				return;
			}

			await saveSession({
				token,
				userId,
				roles: res.roles,
				username: res.username,
				accountType: res.accountType,
			});

			router.replace("/(learning)/plans");
		} catch (e: any) {
			Alert.alert("No se pudo iniciar sesión", e?.message ?? "Error");
		} finally {
			setLoading(false);
		}
	};

	const onRegister = async () => {
		if (!username.trim() || !regEmail.trim() || !regPassword.trim()) {
			Alert.alert("Faltan datos", "Completa usuario, email y contraseña.");
			return;
		}

		setLoading(true);
		try {
			const payload: RegisterPayload = {
				username: username.trim(),
				email: regEmail.trim(),
				password: regPassword,
				accountType: "guest",
			};

			await registerUser(payload);

			// UX: cambia a login y pre-llena
			Alert.alert("Cuenta creada", "Ahora inicia sesión.");
			setEmail(regEmail.trim());
			setPassword(regPassword);
			setMode("login");
		} catch (e: any) {
			Alert.alert("No se pudo registrar", e?.message ?? "Error");
		} finally {
			setLoading(false);
		}
	};

	return (
		<View style={{ flex: 1, padding: 20, justifyContent: "center", gap: 14 }}>
			<Text style={{ fontSize: 26, fontWeight: "800" }}>Learning AI</Text>
			<Text style={{ opacity: 0.75 }}>{title}</Text>

			{/* Tabs */}
			<View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
				<TabButton active={mode === "login"} label="Login" onPress={() => setMode("login")} />
				<TabButton active={mode === "register"} label="Registro" onPress={() => setMode("register")} />
			</View>

			{/* Forms */}
			<View style={{ gap: 12, marginTop: 10 }}>
				{mode === "login" ? (
					<>
						<Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
						<Input label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />

						<Pressable
							onPress={onLogin}
							disabled={loading}
							style={{
								backgroundColor: loading ? "#444" : "#111",
								paddingVertical: 14,
								borderRadius: 12,
								alignItems: "center",
								marginTop: 4,
							}}
						>
							<Text style={{ color: "#fff", fontWeight: "700" }}>
								{loading ? "Entrando..." : "Entrar"}
							</Text>
						</Pressable>
					</>
				) : (
					<>
						<Input label="Usuario" value={username} onChangeText={setUsername} />
						<Input label="Email" value={regEmail} onChangeText={setRegEmail} keyboardType="email-address" />
						<Input label="Contraseña" value={regPassword} onChangeText={setRegPassword} secureTextEntry />

						<Pressable
							onPress={onRegister}
							disabled={loading}
							style={{
								backgroundColor: loading ? "#444" : "#111",
								paddingVertical: 14,
								borderRadius: 12,
								alignItems: "center",
								marginTop: 4,
							}}
						>
							<Text style={{ color: "#fff", fontWeight: "700" }}>
								{loading ? "Creando..." : "Crear cuenta"}
							</Text>
						</Pressable>
					</>
				)}
			</View>

			<Pressable onPress={() => router.replace("/")}>
				<Text style={{ marginTop: 14, textAlign: "center", opacity: 0.7 }}>Volver</Text>
			</Pressable>
		</View>
	);
}
