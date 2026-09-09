import React, {
  useState,
} from "react";

import {
  Alert,
  View,
} from "react-native";

import * as DocumentPicker from "expo-document-picker";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppInput,
  AppText,
  ProgressBar,
} from "../../../../shared/atoms";

import {
  FilePickerField,
  InfoCallout,
  OptionCardGroup,
  ToggleField,
} from "../../../../shared/molecules";

export type ImportTxtSelectedFile = {
  uri: string;
  name: string;
  mimeType?: string;
};

export type ImportTxtFormValues = {
  file: ImportTxtSelectedFile | null;
  text: string;

  title: string;
  category: string;

  difficulty:
    | "easy"
    | "medium"
    | "hard";

  points: number;
  optionCount: number;

  isPublic: boolean;
};

type ImportTxtFormProps = {
  submitting?: boolean;
  progress?: number;

  onSubmit: (
    values: ImportTxtFormValues
  ) => Promise<void>;
};

export default function ImportTxtForm({
  submitting = false,
  progress = 0,

  onSubmit,
}: ImportTxtFormProps) {
  const { theme } = useAppTheme();

  const [
    file,
    setFile,
  ] =
    useState<ImportTxtSelectedFile | null>(
      null
    );

  const [text, setText] =
    useState("");

  const [title, setTitle] =
    useState("");

  const [category, setCategory] =
    useState("general");

  const [
    difficulty,
    setDifficulty,
  ] = useState<
    "easy" | "medium" | "hard"
  >("medium");

  const [points, setPoints] =
    useState("10");

  const [
    optionCount,
    setOptionCount,
  ] = useState("4");

  const [isPublic, setIsPublic] =
    useState(true);

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  const parsedPoints =
    Number(points);

  const parsedOptionCount =
    Number(optionCount);

  const sourceError =
    submitted &&
    !file &&
    !text.trim()
      ? "Selecciona un archivo TXT o pega el contenido."
      : undefined;

  const pointsError =
    submitted &&
    (
      !Number.isFinite(
        parsedPoints
      ) ||
      parsedPoints < 1
    )
      ? "Los puntos deben ser mayores o iguales a 1."
      : undefined;

  const optionCountError =
    submitted &&
    (
      !Number.isInteger(
        parsedOptionCount
      ) ||
      parsedOptionCount < 2 ||
      parsedOptionCount > 6
    )
      ? "La cantidad de opciones debe estar entre 2 y 6."
      : undefined;

  const hasSource =
    Boolean(file) ||
    text.trim().length > 0;

  const isValid =
    hasSource &&
    Number.isFinite(
      parsedPoints
    ) &&
    parsedPoints >= 1 &&
    Number.isInteger(
      parsedOptionCount
    ) &&
    parsedOptionCount >= 2 &&
    parsedOptionCount <= 6;

  const selectFile = async () => {
    try {
      const result =
        await DocumentPicker.getDocumentAsync({
          type: [
            "text/plain",
            "text/*",
          ],

          copyToCacheDirectory: true,
          multiple: false,
        });

      if (
        result.canceled ||
        !result.assets.length
      ) {
        return;
      }

      const selected =
        result.assets[0];

      const nextFile: ImportTxtSelectedFile =
        {
          uri: selected.uri,
          name: selected.name,

          mimeType:
            selected.mimeType ||
            "text/plain",
        };

      setFile(nextFile);
      setText("");

      if (!title.trim()) {
        setTitle(
          selected.name.replace(
            /\.txt$/i,
            ""
          )
        );
      }
    } catch (
      selectionError: any
    ) {
      Alert.alert(
        "No se pudo seleccionar",

        selectionError?.message ||
          "Ocurrió un error al seleccionar el archivo."
      );
    }
  };

  const removeFile = () => {
    if (submitting) {
      return;
    }

    setFile(null);
  };

  const handleSubmit = async () => {
    setSubmitted(true);

    if (
      !isValid ||
      submitting
    ) {
      return;
    }

    try {
      await onSubmit({
        file,
        text: text.trim(),

        title:
          title.trim(),

        category:
          category.trim() ||
          "general",

        difficulty,

        points:
          parsedPoints,

        optionCount:
          parsedOptionCount,

        isPublic,
      });
    } catch {
      /*
       * La pantalla muestra el error
       * recibido desde la mutación.
       */
    }
  };

  return (
    <View
      style={{
        gap: theme.spacing.sectionGap,
      }}
    >
      {/* FORMATO */}

      <AppCard
        variant="subtle"
        style={{
          gap: theme.spacing.md,
        }}
      >
        <View
          style={{
            gap: theme.spacing.xs,
          }}
        >
          <AppText variant="labelLg">
            Formato esperado
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Cada pregunta debe tener una
            respuesta identificable.
          </AppText>
        </View>

        <View
          style={{
            gap: theme.spacing.xs,

            padding: theme.spacing.md,

            borderRadius:
              theme.radius.md,

            backgroundColor:
              theme.colors.surface.card,
          }}
        >
          <AppText variant="bodySm">
            1. Pregunta: ¿Qué es la ley?
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Respuesta: Es una norma jurídica.
          </AppText>

          <View
            style={{
              height: theme.spacing.sm,
            }}
          />

          <AppText variant="bodySm">
            2. Pregunta: ¿Qué es una sanción?
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Respuesta: Es una consecuencia jurídica.
          </AppText>
        </View>

        <InfoCallout
          variant="info"
          message="El contenido debe incluir al menos dos preguntas con respuestas diferentes."
        />
      </AppCard>

      {/* ARCHIVO O TEXTO */}

      <View
        style={{
          gap: theme.spacing.md,
        }}
      >
        <FilePickerField
          label="Archivo TXT"
          description="Selecciona un archivo de texto con las preguntas y respuestas."
          selectedFileName={
            file?.name
          }
          selectLabel="Seleccionar TXT"
          disabled={submitting}
          onSelect={() => {
            void selectFile();
          }}
          onRemove={removeFile}
        />

        <AppText
          variant="labelSm"
          color="secondary"
          align="center"
        >
          O pega directamente el contenido
        </AppText>

        <AppInput
          label="Contenido del banco"
          value={text}
          onChangeText={setText}
          placeholder={
            "1. Pregunta: ...\nRespuesta: ...\n\n2. Pregunta: ...\nRespuesta: ..."
          }
          error={sourceError}
          hint={
            file
              ? "Quita el archivo para escribir el contenido manualmente."
              : "Puedes pegar aquí el contenido completo."
          }
          disabled={
            Boolean(file) ||
            submitting
          }
          multiline
          numberOfLines={8}
          inputStyle={{
            minHeight: 180,
          }}
        />
      </View>

      {/* CONFIGURACIÓN */}

      <AppCard
        variant="outlined"
        style={{
          gap: theme.spacing.md,
        }}
      >
        <View
          style={{
            gap: theme.spacing.xs,
          }}
        >
          <AppText variant="labelLg">
            Configuración del banco
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Define cómo se crearán las
            preguntas importadas.
          </AppText>
        </View>

        <AppInput
          label="Título del banco"
          value={title}
          onChangeText={setTitle}
          placeholder="Ej: Derecho Civil - Personas"
          hint="Si queda vacío, se utilizará el nombre del archivo."
          disabled={submitting}
        />

        <AppInput
          label="Categoría"
          value={category}
          onChangeText={setCategory}
          placeholder="Ej: general"
          disabled={submitting}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View
          style={{
            gap: theme.spacing.sm,
          }}
        >
          <AppText variant="labelSm">
            Dificultad
          </AppText>

          <OptionCardGroup
            value={difficulty}
            onChange={
              setDifficulty
            }
            disabled={submitting}
            options={[
              {
                value: "easy",
                label: "Fácil",

                description:
                  "Preguntas básicas.",

                iconName:
                  "sentiment-satisfied",
              },

              {
                value: "medium",
                label: "Media",

                description:
                  "Nivel estándar.",

                iconName:
                  "balance",
              },

              {
                value: "hard",
                label: "Difícil",

                description:
                  "Preguntas avanzadas.",

                iconName:
                  "psychology",
              },
            ]}
          />
        </View>

        <AppInput
          label="Puntos por respuesta"
          value={points}
          onChangeText={setPoints}
          placeholder="Ej: 10"
          error={pointsError}
          disabled={submitting}
          keyboardType="numeric"
        />

        <AppInput
          label="Cantidad de opciones"
          value={optionCount}
          onChangeText={setOptionCount}
          placeholder="Entre 2 y 6"
          hint="Las opciones incorrectas se obtendrán de otras respuestas."
          error={optionCountError}
          disabled={submitting}
          keyboardType="numeric"
          maxLength={1}
        />
      </AppCard>

      <ToggleField
        label="Banco público"
        description="Permite que el banco pueda compartirse o utilizarse públicamente dentro de la plataforma."
        value={isPublic}
        onValueChange={setIsPublic}
        disabled={submitting}
      />

      {submitting ? (
        <AppCard
          variant="outlined"
          style={{
            gap: theme.spacing.md,
          }}
        >
          <AppText
            variant="labelLg"
            align="center"
          >
            Importando banco
          </AppText>

          <ProgressBar
            value={progress}
            label="Procesando preguntas"
          />

          <AppText
            variant="captionMd"
            color="secondary"
            align="center"
          >
            No cierres esta pantalla hasta que
            termine la importación.
          </AppText>
        </AppCard>
      ) : null}

      <AppButton
        label="Importar preguntas"
        fullWidth
        loading={submitting}
        disabled={!isValid}
        onPress={() => {
          void handleSubmit();
        }}
      />
    </View>
  );
}
