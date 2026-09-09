import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";

import type { RecordedAudioDraft } from "../types";

export function useRecordedAudio() {
  const [recordedAudio, setRecordedAudio] = useState<RecordedAudioDraft | null>(null);
  const [startingRecording, setStartingRecording] = useState(false);
  const [stoppingRecording, setStoppingRecording] = useState(false);
  const [pausingRecording, setPausingRecording] = useState(false);
  const [isRecorderPaused, setIsRecorderPaused] = useState(false);
  const [previewRate, setPreviewRate] = useState(1);

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder, 250);

  const previewPlayer = useAudioPlayer(null, { updateInterval: 250 });
  const previewStatus = useAudioPlayerStatus(previewPlayer);

  const recordedSeconds = useMemo(() => {
    return Math.floor((recorderState.durationMillis ?? 0) / 1000);
  }, [recorderState.durationMillis]);

  const previewCurrentTime = previewStatus?.currentTime ?? 0;
  const previewDuration = previewStatus?.duration ?? 0;
  const previewPlaying = previewStatus?.playing ?? false;

  useEffect(() => {
    previewPlayer.setPlaybackRate(previewRate);
  }, [previewRate, previewPlayer]);

  useEffect(() => {
    if (!recordedAudio?.uri) return;

    previewPlayer.replace(recordedAudio.uri);
    previewPlayer.setPlaybackRate(previewRate);
  }, [recordedAudio?.uri, previewPlayer, previewRate]);

  useEffect(() => {
    return () => {
      try {
        previewPlayer.pause();
      } catch {}
    };
  }, [previewPlayer]);

  const ensureRecordingPermission = async () => {
    const status = await AudioModule.requestRecordingPermissionsAsync();

    if (!status.granted) {
      Alert.alert(
        "Micrófono",
        "Necesitas dar permiso al micrófono para grabar audio."
      );
      return false;
    }

    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: true,
    });

    return true;
  };

  const restartPreview = () => {
    previewPlayer.pause();
    previewPlayer.seekTo(0);
  };

  const clearRecordedAudio = () => {
    restartPreview();
    setRecordedAudio(null);
    setIsRecorderPaused(false);
  };

  const startRecording = async () => {
    try {
      setStartingRecording(true);

      const ok = await ensureRecordingPermission();
      if (!ok) return;

      restartPreview();
      setRecordedAudio(null);
      setIsRecorderPaused(false);

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo iniciar la grabación");
    } finally {
      setStartingRecording(false);
    }
  };

  const pauseRecording = async () => {
    try {
      setPausingRecording(true);
      audioRecorder.pause();
      setIsRecorderPaused(true);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo pausar la grabación");
    } finally {
      setPausingRecording(false);
    }
  };

  const resumeRecording = async () => {
    try {
      audioRecorder.record();
      setIsRecorderPaused(false);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo continuar la grabación");
    }
  };

  const stopRecording = async () => {
    try {
      setStoppingRecording(true);

      await audioRecorder.stop();

      const uri = audioRecorder.uri;
      if (!uri) {
        throw new Error("No se pudo obtener la grabación");
      }

      const stamp = Date.now();
      const nextAudio: RecordedAudioDraft = {
        uri,
        name: `audio_${stamp}.m4a`,
        mimeType: "audio/mp4",
      };

      setRecordedAudio(nextAudio);
      setIsRecorderPaused(false);

      previewPlayer.replace(uri);
      previewPlayer.setPlaybackRate(previewRate);
      previewPlayer.seekTo(0);

      Alert.alert(
        "Grabación lista",
        "Tu audio quedó guardado localmente. Puedes escucharlo, descartarlo o subirlo."
      );
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo detener la grabación");
    } finally {
      setStoppingRecording(false);
    }
  };

  const togglePreview = async () => {
    if (!recordedAudio) return;

    try {
      if (previewPlaying) {
        previewPlayer.pause();
        return;
      }

      if (previewDuration > 0 && previewCurrentTime >= previewDuration - 0.15) {
        previewPlayer.seekTo(0);
      }

      previewPlayer.play();
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo reproducir el audio");
    }
  };

  const setRate = (rate: number) => {
    setPreviewRate(rate);
    previewPlayer.setPlaybackRate(rate);
  };

  return {
    recordedAudio,
    startingRecording,
    stoppingRecording,
    pausingRecording,
    isRecorderPaused,
    previewRate,
    audioRecorder,
    recorderState,
    previewPlayer,
    previewStatus,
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
    discardRecordedAudio: clearRecordedAudio,
    clearRecordedAudio,
    setRate,
  };
}
