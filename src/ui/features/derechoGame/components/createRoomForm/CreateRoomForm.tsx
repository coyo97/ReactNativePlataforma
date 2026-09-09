import React, {
  useMemo,
  useState,
} from "react";

import {
  View,
} from "react-native";

import type {
  LearningTopic,
} from "../../../../../types/learning";

import type {
  DerechoGameRoomVisibility,
} from "../../../../../types/derechoGame";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppInput,
  AppText,
  Loader,
} from "../../../../shared/atoms";

import {
  ErrorState,
  InfoCallout,
  OptionCardGroup,
} from "../../../../shared/molecules";

export type CreateRoomFormValues = {
  name: string;

  maxPlayers: number;
  maxRounds: number;

  visibility:
    DerechoGameRoomVisibility;

  topicId?: string;
  importBatchId?: string;
};

type CreateRoomFormProps = {
  subjectTitle: string;

  initialTopicId?: string;
  initialImportBatchId?: string;

  topics: LearningTopic[];

  topicsLoading?: boolean;
  topicsError?: string;

  submitting?: boolean;

  onRetryTopics?: () => void;

  onSubmit: (
    values: CreateRoomFormValues
  ) => Promise<void>;
};

export default function CreateRoomForm({
  subjectTitle,

  initialTopicId = "",
  initialImportBatchId = "",

  topics,

  topicsLoading = false,
  topicsError,

  submitting = false,

  onRetryTopics,

  onSubmit,
}: CreateRoomFormProps) {
  const { theme } =
    useAppTheme();

  const [
    name,
    setName,
  ] = useState(
    `Partida de ${subjectTitle}`
  );

  const [
    maxPlayers,
    setMaxPlayers,
  ] = useState("2");

  const [
    maxRounds,
    setMaxRounds,
  ] = useState("5");

  const [
    topicId,
    setTopicId,
  ] = useState(
    initialTopicId
  );

  const [
    importBatchId,
    setImportBatchId,
  ] = useState(
    initialImportBatchId
  );

  const [
    visibility,
    setVisibility,
  ] =
    useState<DerechoGameRoomVisibility>(
      "public"
    );

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  const parsedMaxPlayers =
    Number(maxPlayers);

  const parsedMaxRounds =
    Number(maxRounds);

  const nameError =
    submitted &&
    !name.trim()
      ? "El nombre de la sala es obligatorio."
      : undefined;

  const maxPlayersError =
    submitted &&
    (
      !Number.isInteger(
        parsedMaxPlayers
      ) ||
      parsedMaxPlayers < 2 ||
      parsedMaxPlayers > 50
    )
      ? "La cantidad debe estar entre 2 y 50 jugadores."
      : undefined;

  const maxRoundsError =
    submitted &&
    (
      !Number.isInteger(
        parsedMaxRounds
      ) ||
      parsedMaxRounds < 1 ||
      parsedMaxRounds > 100
    )
      ? "Las vueltas deben estar entre 1 y 100."
      : undefined;

  const maximumTurns =
    useMemo(() => {
      if (
        !Number.isInteger(
          parsedMaxPlayers
        ) ||
        !Number.isInteger(
          parsedMaxRounds
        )
      ) {
        return 0;
      }

      return (
        parsedMaxPlayers *
        parsedMaxRounds
      );
    }, [
      parsedMaxPlayers,
      parsedMaxRounds,
    ]);

  const isValid =
    name.trim().length > 0 &&
    Number.isInteger(
      parsedMaxPlayers
    ) &&
    parsedMaxPlayers >= 2 &&
    parsedMaxPlayers <= 50 &&
    Number.isInteger(
      parsedMaxRounds
    ) &&
    parsedMaxRounds >= 1 &&
    parsedMaxRounds <= 100;

  const topicOptions =
    useMemo(
      () => [
        {
          value: "",
          label:
            "Toda la materia",

          description:
            "Utiliza preguntas de todos los temas.",

          iconName:
            "menu-book" as const,
        },

        ...topics.map(
          (topic) => ({
            value:
              topic._id,

            label:
              topic.title,

            description:
              "Utilizar solamente las preguntas de este tema.",

            iconName:
              "topic" as const,
          })
        ),
      ],
      [topics]
    );

  const handleSubmit =
    async () => {
      setSubmitted(true);

      if (
        !isValid ||
        submitting
      ) {
        return;
      }

      try {
        await onSubmit({
          name:
            name.trim(),

          maxPlayers:
            parsedMaxPlayers,

          maxRounds:
            parsedMaxRounds,

          visibility,

          topicId:
            topicId ||
            undefined,

          importBatchId:
            importBatchId.trim() ||
            undefined,
        });
      } catch {
        /*
         * La mutación muestra el error
         * desde CreateRoomScreen.
         */
      }
    };

  return (
    <View
      style={{
        gap:
          theme.spacing.sectionGap,
      }}
    >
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
            Información de la sala
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Define el nombre y la cantidad
            de participantes de la partida.
          </AppText>
        </View>

        <AppInput
          label="Nombre de la sala"
          value={name}
          onChangeText={setName}
          placeholder="Ej: Repaso de Derecho Civil"
          error={nameError}
          disabled={submitting}
          autoCapitalize="sentences"
        />

        <AppInput
          label="Máximo de jugadores"
          value={maxPlayers}
          onChangeText={
            setMaxPlayers
          }
          placeholder="Ej: 2"
          hint="Puedes permitir entre 2 y 50 jugadores."
          error={
            maxPlayersError
          }
          disabled={submitting}
          keyboardType="numeric"
        />

        <AppInput
          label="Vueltas por jugador"
          value={maxRounds}
          onChangeText={
            setMaxRounds
          }
          placeholder="Ej: 5"
          hint="Cada jugador tendrá esta cantidad de turnos."
          error={
            maxRoundsError
          }
          disabled={submitting}
          keyboardType="numeric"
        />

        {maximumTurns > 0 ? (
          <InfoCallout
            variant="neutral"
            title="Duración estimada"
            message={`${parsedMaxPlayers} jugadores y ${parsedMaxRounds} vueltas producen hasta ${maximumTurns} turnos.`}
            iconName="calculate"
          />
        ) : null}
      </AppCard>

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
            Visibilidad
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Define cómo podrán encontrar
            e ingresar los demás jugadores.
          </AppText>
        </View>

        <OptionCardGroup
          value={visibility}
          onChange={
            setVisibility
          }
          disabled={submitting}
          direction="row"
          options={[
            {
              value: "public",
              label: "Pública",

              description:
                "Aparece en salas disponibles.",

              iconName:
                "public",
            },

            {
              value: "private",
              label: "Privada",

              description:
                "Solo se ingresa con ID y código.",

              iconName:
                "lock-outline",
            },
          ]}
        />

        {visibility ===
        "private" ? (
          <InfoCallout
            variant="info"
            title="Código automático"
            message="El servidor generará un código de acceso cuando se cree la sala."
            iconName="vpn-key"
          />
        ) : (
          <InfoCallout
            variant="success"
            title="Sala visible"
            message="Los demás estudiantes podrán encontrarla en Juegos disponibles."
            iconName="groups"
          />
        )}
      </AppCard>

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
            Banco de preguntas
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Puedes utilizar las preguntas de
            la materia, de un tema o de un
            lote importado.
          </AppText>
        </View>

        <AppInput
          label="ID del banco importado"
          value={
            importBatchId
          }
          onChangeText={
            setImportBatchId
          }
          placeholder="ID opcional"
          hint="Déjalo vacío para utilizar las preguntas disponibles de la materia o tema."
          disabled={submitting}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {initialImportBatchId ? (
          <InfoCallout
            variant="success"
            title="Banco importado seleccionado"
            message="La sala utilizará inicialmente el banco de preguntas que acabas de importar."
            iconName="library-add-check"
          />
        ) : null}
      </AppCard>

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
            Tema de la partida
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Elige toda la materia o limita la
            sala a un tema específico.
          </AppText>
        </View>

        {topicsLoading ? (
          <Loader
            label="Cargando temas..."
            compact
          />
        ) : topicsError ? (
          <ErrorState
            title="No se pudieron cargar los temas"
            message={
              topicsError
            }
            onRetry={
              onRetryTopics
            }
          />
        ) : (
          <OptionCardGroup
            value={topicId}
            onChange={
              setTopicId
            }
            disabled={
              submitting
            }
            options={
              topicOptions
            }
          />
        )}
      </AppCard>

      <AppButton
        label="Crear sala"
        fullWidth
        loading={submitting}
        disabled={
          !isValid ||
          topicsLoading
        }
        onPress={() => {
          void handleSubmit();
        }}
      />
    </View>
  );
}
