import React from "react";
import { View, Text, Pressable } from "react-native";

import { PLAYBACK_RATES } from "../constants";
import { styles } from "../styles";
import type { RecordedAudioDraft } from "../types";
import { formatTime } from "../utils";

type AudioRecorderCardProps = {
	recordedSeconds: number;
	isRecording: boolean;
	isRecorderPaused: boolean;
	startingRecording: boolean;
	stoppingRecording: boolean;
	pausingRecording: boolean;
	uploadingFile: boolean;
	indexing: boolean;
	recordedAudio: RecordedAudioDraft | null;
	previewCurrentTime: number;
	previewDuration: number;
	previewPlaying: boolean;
	previewRate: number;
	onStartRecording: () => void | Promise<void>;
	onPauseRecording: () => void | Promise<void>;
	onResumeRecording: () => void | Promise<void>;
	onStopRecording: () => void | Promise<void>;
	onTogglePreview: () => void | Promise<void>;
	onRestartPreview: () => void;
	onDiscard: () => void;
	onSetRate: (rate: number) => void;
	onUploadWithoutTranscription: () => void | Promise<void>;
	onUploadWithTranscription: () => void | Promise<void>;
};

export function AudioRecorderCard({
	recordedSeconds,
	isRecording,
	isRecorderPaused,
	startingRecording,
	stoppingRecording,
	pausingRecording,
	uploadingFile,
	indexing,
	recordedAudio,
	previewCurrentTime,
	previewDuration,
	previewPlaying,
	previewRate,
	onStartRecording,
	onPauseRecording,
	onResumeRecording,
	onStopRecording,
	onTogglePreview,
	onRestartPreview,
	onDiscard,
	onSetRate,
	onUploadWithoutTranscription,
	onUploadWithTranscription,
}: AudioRecorderCardProps) {
	const disableStart = startingRecording || uploadingFile || indexing;

	return (
		<View style={styles.audioBox}>
			<Text style={styles.cardTitle}>Grabar audio</Text>

			<Text style={styles.mutedText}>
				Tiempo: {formatTime(recordedSeconds)}
				{isRecorderPaused ? " • en pausa" : isRecording ? " • grabando" : ""}
			</Text>

			{!isRecording && !isRecorderPaused ? (
				<Pressable
					onPress={onStartRecording}
					disabled={disableStart}
					style={[
						styles.primaryButton,
						disableStart && styles.primaryButtonDisabled,
					]}
				>
					<Text style={styles.primaryButtonText}>
						{startingRecording ? "Preparando…" : "Empezar grabación"}
					</Text>
				</Pressable>
			) : (
				<View style={styles.rowWrap}>
					{isRecording ? (
						<Pressable
							onPress={onPauseRecording}
							disabled={pausingRecording}
							style={styles.outlineButton}
						>
							<Text>{pausingRecording ? "Pausando…" : "Pausar"}</Text>
						</Pressable>
					) : null}

					{isRecorderPaused ? (
						<Pressable onPress={onResumeRecording} style={styles.outlineButton}>
							<Text>Continuar</Text>
						</Pressable>
					) : null}

					{isRecording || isRecorderPaused ? (
						<Pressable
							onPress={onStopRecording}
							disabled={stoppingRecording}
							style={[
								styles.dangerButton,
								stoppingRecording && styles.dangerButtonDisabled,
							]}
						>
							<Text style={styles.dangerButtonText}>
								{stoppingRecording ? "Deteniendo…" : "Detener y guardar"}
							</Text>
						</Pressable>
					) : null}
				</View>
			)}

			{recordedAudio ? (
				<View style={styles.topDivider}>
					<Text style={{ fontWeight: "700" }}>Grabación guardada localmente</Text>
					<Text style={styles.fileName}>{recordedAudio.name}</Text>

					<Text style={styles.mutedText}>
						Preview: {formatTime(previewCurrentTime)} / {formatTime(previewDuration)}
					</Text>

					<View style={styles.rowWrap}>
						<Pressable onPress={onTogglePreview} style={styles.outlineButtonCompact}>
							<Text>{previewPlaying ? "Pausar preview" : "Reproducir preview"}</Text>
						</Pressable>

						<Pressable onPress={onRestartPreview} style={styles.outlineButtonCompact}>
							<Text>Volver al inicio</Text>
						</Pressable>

						<Pressable onPress={onDiscard} style={styles.outlineButtonCompact}>
							<Text>Descartar</Text>
						</Pressable>
					</View>

					<View style={styles.rowWrap}>
						{PLAYBACK_RATES.map((rate) => (
							<Pressable
								key={rate}
								onPress={() => onSetRate(rate)}
								style={[
									styles.chip,
									previewRate === rate && styles.chipActive,
								]}
							>
								<Text
									style={[
										styles.chipText,
										previewRate === rate && styles.chipTextActive,
									]}
								>
									{rate}x
								</Text>
							</Pressable>
						))}
					</View>

					<View style={styles.rowWrap}>
						<Pressable
							onPress={onUploadWithoutTranscription}
							style={styles.outlineButtonCompact}
						>
							<Text>Subir sin transcribir</Text>
						</Pressable>

						<Pressable
							onPress={onUploadWithTranscription}
							style={styles.primaryButton}
						>
							<Text style={styles.primaryButtonText}>Subir y transcribir</Text>
						</Pressable>
					</View>
				</View>
			) : null}
		</View>
	);
}

