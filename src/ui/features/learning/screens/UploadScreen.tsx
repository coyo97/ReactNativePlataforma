import React, { useMemo, useState } from "react";
import {
	View,
	Text,
	TextInput,
	Pressable,
	Alert,
	ActivityIndicator,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";

import {
	createTextDocument,
	indexDocument,
	uploadByMimeTypeWithProgress,
	uploadAudioWithOptionsAndProgress,
} from "../../../../async/services/learningService";

import { AudioRecorderCard } from "./upload/components/AudioRecorderCard";
import { ProgressBar } from "./upload/components/ProgressBar";
import { StepCard } from "./upload/components/StepCard";
import { useRecordedAudio } from "./upload/hooks/useRecordedAudio";
import { styles } from "./upload/styles";
import { getReadableFileKind, resolveMimeType } from "./upload/utils";

export default function UploadScreen() {
	const router = useRouter();
	const params = useLocalSearchParams();

	const subjectId = String(params.subjectId || "");
	const topicId = String(params.topicId || "");
	const topicTitle =
		typeof params.topicTitle === "string" ? params.topicTitle : "Tema";

	const [title, setTitle] = useState("");
	const [content, setContent] = useState("");

	const [lastDocId, setLastDocId] = useState<string | null>(null);
	const [isIndexed, setIsIndexed] = useState(false);

	const [creatingText, setCreatingText] = useState(false);
	const [uploadingFile, setUploadingFile] = useState(false);
	const [uploadPct, setUploadPct] = useState(0);
	const [uploadLabel, setUploadLabel] = useState("archivo");
	const [indexing, setIndexing] = useState(false);

	const {
		recordedAudio,
		startingRecording,
		stoppingRecording,
		pausingRecording,
		isRecorderPaused,
		previewRate,
		recorderState,
		recordedSeconds,
		previewCurrentTime,
		previewDuration,
		previewPlaying,
		startRecording,
		pauseRecording,
		resumeRecording,
		stopRecording,
		togglePreview,
		restartPreview,
		discardRecordedAudio,
		clearRecordedAudio,
		setRate,
	} = useRecordedAudio();

	const currentStep = useMemo(() => {
		if (isIndexed) return 3;
		if (lastDocId) return 2;
		return 1;
	}, [isIndexed, lastDocId]);

	const canIndex = useMemo(
		() =>
			!!lastDocId &&
			!indexing &&
			!uploadingFile &&
			!creatingText &&
			!startingRecording &&
			!stoppingRecording &&
			!pausingRecording &&
			!recorderState.isRecording,
		[
			lastDocId,
			indexing,
			uploadingFile,
			creatingText,
			startingRecording,
			stoppingRecording,
			pausingRecording,
			recorderState.isRecording,
		]
	);

	const validateContext = () => {
		if (!subjectId || !topicId) {
			Alert.alert(
				"Falta contexto",
				"Primero entra a una materia y a un tema."
			);
			return false;
		}
		return true;
	};

	const onCreateText = async () => {
		if (!validateContext()) return;

		if (!title.trim() || !content.trim()) {
			Alert.alert("Falta info", "Pon un título y pega tu apunte.");
			return;
		}

		try {
			setCreatingText(true);

			const res = await createTextDocument({
				subjectId,
				topicId,
				title: title.trim(),
				content,
			});

			const id = res.document?._id;

			if (!id) {
				throw new Error("No se recibió documentId");
			}

			setLastDocId(id);
			setIsIndexed(false);

			Alert.alert(
				"Listo",
				"Documento creado. Ahora indexa para activar el chat."
			);
		} catch (e: any) {
			Alert.alert("Error", e?.message ?? "No se pudo crear el documento");
		} finally {
			setCreatingText(false);
		}
	};

	const onPickAndUpload = async () => {
		if (!validateContext()) return;

		const pick = await DocumentPicker.getDocumentAsync({
			copyToCacheDirectory: true,
			multiple: false,
			type: ["*/*"],
		});
if (!pick.canceled) {
  const f = pick.assets[0];
  console.log("[UPLOAD] picked", {
    name: f.name,
    size: f.size,
    uri: f.uri,
    mimeType: f.mimeType,
  });
}
		if (pick.canceled) return;

		const file = pick.assets[0];
		const mimeType = resolveMimeType(file);
		const fileKind = getReadableFileKind(mimeType);

		const form = new FormData();
		form.append("subjectId", subjectId);
		form.append("topicId", topicId);
		form.append("title", title.trim() || file.name);

		if (mimeType.startsWith("video/") || mimeType.startsWith("audio/")) {
			form.append("language", "es");
		}

		console.log("[UPLOAD] will send", {
  subjectId,
  topicId,
  title: title.trim() || file.name,
  file: {
    name: file.name,
    uri: file.uri,
    type: file.mimeType,
  },
});

		form.append(
			"file",
			{
				uri: file.uri,
				name: file.name,
				type: mimeType,
			} as any
		);

		try {
			setUploadingFile(true);
			setUploadPct(0);
			setUploadLabel(fileKind);

			const res = await uploadByMimeTypeWithProgress(
				form,
				mimeType,
				setUploadPct
			);

			const id = res?.document?._id;

			if (!id) {
				throw new Error("No se recibió documentId");
			}

			setLastDocId(id);
			setIsIndexed(false);

			Alert.alert(
				"Subido",
				`${fileKind[0].toUpperCase() + fileKind.slice(1)} subido. Ahora indexa para activar el chat.`
			);
		} catch (e: any) {
			Alert.alert("Error al subir", e?.message ?? "Error");
		} finally {
			setUploadingFile(false);
			setUploadPct(0);
			setUploadLabel("archivo");
		}
	};

	const uploadRecordedAudio = async (transcribe: boolean) => {
		if (!validateContext()) return;

		if (!recordedAudio) {
			Alert.alert("Sin audio", "Primero graba un audio.");
			return;
		}

		const form = new FormData();
		form.append("subjectId", subjectId);
		form.append("topicId", topicId);
		form.append("title", title.trim() || recordedAudio.name);
		form.append("language", "es");
		form.append(
			"file",
			{
				uri: recordedAudio.uri,
				name: recordedAudio.name,
				type: recordedAudio.mimeType,
			} as any
		);

		try {
			setUploadingFile(true);
			setUploadPct(0);
			setUploadLabel(transcribe ? "audio (transcribiendo)" : "audio");

			const res = await uploadAudioWithOptionsAndProgress(
				form,
				{ transcribe, autoIndex: false },
				setUploadPct
			);

			const id = res?.document?._id;
			if (!id) {
				throw new Error("No se recibió documentId");
			}

			setLastDocId(id);
			setIsIndexed(false);
			clearRecordedAudio();

			Alert.alert(
				"Audio subido",
				transcribe
					? "Audio subido y transcrito. Ahora puedes indexarlo."
					: "Audio subido. Puedes transcribirlo después y luego indexarlo."
			);
		} catch (e: any) {
			Alert.alert("Error al subir audio", e?.message ?? "Error");
		} finally {
			setUploadingFile(false);
			setUploadPct(0);
			setUploadLabel("archivo");
		}
	};

	const onIndex = async () => {
		if (!validateContext()) return;

		if (!lastDocId) {
			Alert.alert("Falta documento", "Primero sube o crea un documento.");
			return;
		}

		try {
			setIndexing(true);

			const res = await indexDocument(lastDocId);

			setIsIndexed(true);

			Alert.alert(
				"Indexado",
				`Chunks: ${res.chunks}. Ya puedes usar el Chat IA.`
			);
		} catch (e: any) {
			Alert.alert("Error al indexar", e?.message ?? "Error");
		} finally {
			setIndexing(false);
		}
	};

	const goChat = () => {
		router.push({
			pathname: "/(learning)/chat",
			params: { subjectId, topicId, topicTitle },
		});
	};

	return (
		<KeyboardAvoidingView
			style={styles.screen}
			behavior={Platform.OS === "ios" ? "padding" : undefined}
			keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
		>
			<ScrollView
				contentContainerStyle={styles.scrollContent}
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
			>
				<Text style={styles.screenTitle}>Upload • {topicTitle}</Text>

				<StepCard
					title="Paso 1: Crear o subir material"
					description="Escribe apuntes, sube un archivo o graba audio."
				>
					<TextInput
						value={title}
						onChangeText={setTitle}
						placeholder="Título"
						style={styles.input}
					/>

					<TextInput
						value={content}
						onChangeText={setContent}
						placeholder="Pega apuntes aquí (solo si crearás documento de texto)"
						multiline
						scrollEnabled
						style={styles.textarea}
					/>

					<Pressable
						onPress={onCreateText}
						disabled={
							creatingText ||
							uploadingFile ||
							indexing ||
							recorderState.isRecording
						}
						style={[
							styles.primaryButton,
							(creatingText ||
							 uploadingFile ||
							 indexing ||
							 recorderState.isRecording) &&
							 styles.primaryButtonDisabled,
						]}
					>
						{creatingText ? (
							<View style={styles.rowCenter}>
								<ActivityIndicator color="#FFFFFF" />
								<Text style={styles.primaryButtonText}>Creando documento…</Text>
							</View>
						) : (
							<Text style={styles.primaryButtonText}>
								Crear documento (texto)
							</Text>
						)}
					</Pressable>

					<Pressable
						onPress={onPickAndUpload}
						disabled={
							creatingText ||
							uploadingFile ||
							indexing ||
							recorderState.isRecording
						}
						style={[
							styles.secondaryButton,
							(creatingText ||
							 uploadingFile ||
							 indexing ||
							 recorderState.isRecording) &&
							 styles.primaryButtonDisabled,
						]}
					>
						<Text style={styles.secondaryButtonText}>
							Subir archivo (PDF/DOCX/TXT/Audio/Video/Imagen)
						</Text>
					</Pressable>

					<AudioRecorderCard
						recordedSeconds={recordedSeconds}
						isRecording={recorderState.isRecording}
						isRecorderPaused={isRecorderPaused}
						startingRecording={startingRecording}
						stoppingRecording={stoppingRecording}
						pausingRecording={pausingRecording}
						uploadingFile={uploadingFile}
						indexing={indexing}
						recordedAudio={recordedAudio}
						previewCurrentTime={previewCurrentTime}
						previewDuration={previewDuration}
						previewPlaying={previewPlaying}
						previewRate={previewRate}
						onStartRecording={() => {
							if (!validateContext()) return;
							return startRecording();
						}}
						onPauseRecording={pauseRecording}
						onResumeRecording={resumeRecording}
						onStopRecording={stopRecording}
						onTogglePreview={togglePreview}
						onRestartPreview={restartPreview}
						onDiscard={discardRecordedAudio}
						onSetRate={setRate}
						onUploadWithoutTranscription={() => uploadRecordedAudio(false)}
						onUploadWithTranscription={() => uploadRecordedAudio(true)}
					/>

					{uploadingFile && (
						<View style={{ gap: 8 }}>
							<Text style={{ fontWeight: "700" }}>
								Subiendo {uploadLabel}… {uploadPct}%
							</Text>
							<ProgressBar pct={uploadPct} />
						</View>
					)}
				</StepCard>

				<StepCard
					title="Paso 2: Indexar"
					description="El indexado convierte tu material en memoria para el chat."
					dimmed={currentStep < 2}
				>
					<Text style={{ opacity: 0.8 }}>
						Documento actual: {lastDocId ?? "— (aún no creado o subido)"}
					</Text>

					<Pressable
						onPress={onIndex}
						disabled={!canIndex}
						style={[
							styles.secondaryButton,
							!canIndex && styles.disabledSurface,
						]}
					>
						{indexing ? (
							<View style={styles.rowCenter}>
								<ActivityIndicator />
								<Text style={{ fontWeight: "800" }}>Indexando…</Text>
							</View>
						) : (
							<Text style={styles.secondaryButtonText}>Indexar documento</Text>
						)}
					</Pressable>
				</StepCard>

				<StepCard
					title="Paso 3: Listo"
					description="Ya puedes preguntar en el Chat IA."
					dimmed={currentStep < 3}
				>
					<Pressable
						onPress={goChat}
						disabled={currentStep < 3}
						style={currentStep >= 3 ? styles.primaryButton : styles.darkDisabledButton}
					>
						<Text style={styles.primaryButtonText}>Ir al Chat IA</Text>
					</Pressable>
				</StepCard>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}
