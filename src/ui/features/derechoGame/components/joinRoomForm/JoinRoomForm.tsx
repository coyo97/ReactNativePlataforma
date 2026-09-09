import React, {
  useState,
} from "react";

import {
  View,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppInput,
  AppText,
} from "../../../../shared/atoms";

export type JoinRoomFormValues = {
  roomId: string;
  joinCode?: string;
};

type JoinRoomFormProps = {
  submitting?: boolean;

  onSubmit: (
    values: JoinRoomFormValues
  ) => Promise<void>;
};

export default function JoinRoomForm({
  submitting = false,
  onSubmit,
}: JoinRoomFormProps) {
  const { theme } =
    useAppTheme();

  const [
    roomId,
    setRoomId,
  ] = useState("");

  const [
    joinCode,
    setJoinCode,
  ] = useState("");

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  const normalizedRoomId =
    roomId.trim();

  const roomIdError =
    submitted &&
    !normalizedRoomId
      ? "El ID de la sala es obligatorio."
      : undefined;

  const handleSubmit = async () => {
    setSubmitted(true);

    if (
      !normalizedRoomId ||
      submitting
    ) {
      return;
    }

    await onSubmit({
      roomId:
        normalizedRoomId,

      joinCode:
        joinCode.trim() ||
        undefined,
    });

    setRoomId("");
    setJoinCode("");
    setSubmitted(false);
  };

  return (
    <AppCard
      variant="outlined"
      style={{
        gap:
          theme.spacing.md,
      }}
    >
      <View
        style={{
          gap:
            theme.spacing.xs,
        }}
      >
        <AppText variant="labelLg">
          Unirse mediante un ID
        </AppText>

        <AppText
          variant="bodySm"
          color="secondary"
        >
          Utiliza el ID compartido por el
          creador. Las salas privadas también
          requieren un código.
        </AppText>
      </View>

      <AppInput
        label="ID de la sala"
        value={roomId}
        onChangeText={setRoomId}
        placeholder="Ej: 67a..."
        error={roomIdError}
        disabled={submitting}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
      />

      <AppInput
        label="Código de acceso"
        value={joinCode}
        onChangeText={(value) =>
          setJoinCode(
            value.toUpperCase()
          )
        }
        placeholder="Solo para salas privadas"
        hint="Este campo es opcional para salas públicas."
        disabled={submitting}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={6}
        returnKeyType="done"
        onSubmitEditing={() => {
          void handleSubmit();
        }}
      />

      <AppButton
        label="Unirme a la sala"
        fullWidth
        loading={submitting}
        disabled={
          !normalizedRoomId
        }
        onPress={() => {
          void handleSubmit();
        }}
      />
    </AppCard>
  );
}
