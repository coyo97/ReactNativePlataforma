import React, { useState } from 'react';
import { router } from 'expo-router';
import {
	ActivityIndicator,
	Alert,
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';

import {
	colors,
	buttonPressed,
	buttonPressedLight,
	submitButtonDisabled,
} from './loginForm.styles';

import { login } from '../../../../async/services/authService';
import { saveSession } from '../../../../utils/auth/session';
import {
	validateEmail,
	validatePassword,
	validateForm,
} from '../../../shared/utils/validation/validators';

interface LoginFormValues {
	email: string;
	password: string;
}

const LoginForm: React.FC = () => {
	const [values, setValues] = useState<LoginFormValues>({
		email: '',
		password: '',
	});

	const [fieldErrors, setFieldErrors] = useState<Partial<LoginFormValues>>({});
	const [error, setError] = useState<string>('');
	const [loading, setLoading] = useState(false);

	const mapLoginError = (err: any): string => {
		const status = err?.status;
		const msg = String(err?.message || '').toLowerCase();

		if (status === 404 || msg.includes('usuario no encontrado')) {
			return 'El usuario no existe o fue eliminado.';
		}

		if (status === 401) {
			return 'Credenciales incorrectas o sin permisos activos.';
		}

		if (status === 403) {
			return 'Tu cuenta no tiene permisos activos. Contacta al administrador.';
		}

		if (status >= 500) {
			return 'El servicio no está disponible en este momento.';
		}

		if (!status) {
			return 'No se pudo conectar con el servidor. Revisa tu conexión.';
		}

		return 'Error al iniciar sesión. Verifica tus credenciales.';
	};

	const handleChange = (field: keyof LoginFormValues, value: string) => {
		setValues((prev) => ({
			...prev,
			[field]: value,
		}));

		setFieldErrors((prev) => ({
			...prev,
			[field]: undefined,
		}));

		setError('');
	};

	const handleSubmit = async () => {
		if (loading) return;

		setLoading(true);
		setError('');

		const { errors, isValid } = validateForm<LoginFormValues>(values, {
			email: validateEmail,
			password: validatePassword,
		});

		if (!isValid) {
			setFieldErrors(errors);
			setLoading(false);
			return;
		}

		try {
			const res = await login({
				email: values.email.trim(),
				password: values.password,
			});

			await saveSession({
				token: res.token,
				userId: res.userId,
				roles: res.roles,
				username: res.username,
				accountType: res.accountType,
			});

			router.replace('/(main)/publica');
		} catch (err: any) {
			console.warn('Login fallido');
			setError(mapLoginError(err));
		} finally {
			setLoading(false);
		}
	};

	const handleForgotPassword = () => {
		Alert.alert(
			'Recuperar contraseña',
			'Esta pantalla aún no está implementada en la app móvil.'
		);
	};

	return (
		<View style={styles.formWrapper}>
			<Text style={styles.formTitle}>Iniciar sesión</Text>

			{!!error && (
				<View style={styles.alertBox}>
					<Text style={styles.alertText}>{error}</Text>

					<Pressable onPress={() => setError('')}>
						<Text style={styles.alertClose}>Cerrar</Text>
					</Pressable>
				</View>
			)}

			<View>
				<Text style={styles.formLabel}>Email:</Text>
				<TextInput
					value={values.email}
					onChangeText={(text) => handleChange('email', text)}
					placeholder="Ingresa tu correo"
					placeholderTextColor="#8A8A8A"
					keyboardType="email-address"
					autoCapitalize="none"
					autoCorrect={false}
					textContentType="emailAddress"
					accessibilityState={{ invalid: !!fieldErrors.email }}
					style={[
						styles.formInput,
						fieldErrors.email ? styles.formInputError : null,
					]}
				/>
				{!!fieldErrors.email && (
					<Text style={styles.fieldErrorText}>{fieldErrors.email}</Text>
				)}
			</View>

			<View>
				<Text style={styles.formLabel}>Contraseña:</Text>
				<TextInput
					value={values.password}
					onChangeText={(text) => handleChange('password', text)}
					placeholder="Ingresa tu contraseña"
					placeholderTextColor="#8A8A8A"
					secureTextEntry
					autoCapitalize="none"
					autoCorrect={false}
					textContentType="password"
					accessibilityState={{ invalid: !!fieldErrors.password }}
					style={[
						styles.formInput,
						fieldErrors.password ? styles.formInputError : null,
					]}
				/>
				{!!fieldErrors.password && (
					<Text style={styles.fieldErrorText}>{fieldErrors.password}</Text>
				)}
			</View>

			<Pressable
				onPress={handleSubmit}
				disabled={loading}
				style={({ pressed }) => [
					styles.submitButton,
					loading && submitButtonDisabled,
					pressed && !loading && buttonPressed,
				]}
			>
				{loading ? (
					<ActivityIndicator color="#FFFFFF" />
				) : (
					<Text style={styles.submitButtonText}>Iniciar sesión</Text>
				)}
			</Pressable>

			<Pressable
				onPress={handleForgotPassword}
				style={({ pressed }) => [
					styles.secondaryButton,
					pressed && buttonPressedLight,
				]}
			>
				<Text style={styles.secondaryButtonText}>Olvidaste tu contraseña</Text>
			</Pressable>

			<Pressable
				onPress={() => router.replace('/')}
				style={({ pressed }) => [
					styles.backLink,
					pressed && buttonPressedLight,
				]}
			>
				<Text style={styles.backLinkText}>Volver al inicio</Text>
			</Pressable>
		</View>
	);
};

export default LoginForm;

const styles = StyleSheet.create({
	formWrapper: {
		width: '100%',
		backgroundColor: colors.card,
		borderRadius: 22,
		padding: 24,
		gap: 18,
		borderWidth: 1,
		borderColor: colors.cardBorder,
		shadowColor: '#000',
		shadowOpacity: 0.08,
		shadowRadius: 10,
		shadowOffset: { width: 0, height: 4 },
		elevation: 3,
	},
	formTitle: {
		fontSize: 28,
		fontWeight: '800',
		textAlign: 'center',
		color: colors.primary,
		marginBottom: 4,
	},
	formLabel: {
		color: colors.textSecondary,
		fontSize: 15,
		fontWeight: '600',
		marginBottom: 8,
	},
	formInput: {
		width: '100%',
		minHeight: 52,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 12,
		paddingHorizontal: 14,
		fontSize: 16,
		color: colors.text,
		backgroundColor: '#FFFFFF',
	},
	formInputError: {
		borderColor: colors.error,
	},
	submitButton: {
		minHeight: 52,
		borderRadius: 12,
		backgroundColor: colors.primary,
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: 16,
		marginTop: 4,
	},
	submitButtonText: {
		color: '#FFFFFF',
		fontSize: 16,
		fontWeight: '700',
	},
	secondaryButton: {
		minHeight: 50,
		borderRadius: 12,
		borderWidth: 1.5,
		borderColor: colors.primary,
		backgroundColor: 'transparent',
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: 16,
	},
	secondaryButtonText: {
		color: colors.primary,
		fontSize: 15,
		fontWeight: '700',
	},
	alertBox: {
		backgroundColor: colors.warningBg,
		borderWidth: 1,
		borderColor: colors.warningBorder,
		borderRadius: 14,
		padding: 14,
		gap: 10,
	},
	alertText: {
		color: colors.warningText,
		fontSize: 14,
		lineHeight: 20,
	},
	alertClose: {
		color: colors.primary,
		fontWeight: '700',
		fontSize: 14,
	},
	fieldErrorText: {
		color: colors.error,
		fontSize: 13,
		lineHeight: 18,
		marginTop: 6,
	},
	backLink: {
		alignSelf: 'center',
		paddingHorizontal: 10,
		paddingVertical: 6,
	},
	backLinkText: {
		color: colors.textMuted,
		fontSize: 14,
		textDecorationLine: 'underline',
	},
});
