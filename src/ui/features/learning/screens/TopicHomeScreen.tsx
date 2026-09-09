import React from "react";
import { View, Text, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function TopicHomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const subjectId = String(params.subjectId || "");
  const topicId = String(params.topicId || "");
  const topicTitle =
    typeof params.topicTitle === "string" ? params.topicTitle : "Tema";

  const go = (path: string) =>
    router.push({
      pathname: path as any,
      params: { subjectId, topicId, topicTitle },
    });

  return (
    <View style={{ flex: 1, padding: 14, gap: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: "900" }}>{topicTitle}</Text>
      <Text style={{ opacity: 0.7 }}>Elige una acción</Text>

      <Pressable
        onPress={() => go("/(learning)/documents")}
        style={{ borderWidth: 1, borderRadius: 14, padding: 14 }}
      >
        <Text style={{ fontWeight: "800" }}>Documentos</Text>
        <Text style={{ opacity: 0.7 }}>Ver, editar o eliminar documentos</Text>
      </Pressable>

      <Pressable
        onPress={() => go("/(learning)/upload")}
        style={{ borderWidth: 1, borderRadius: 14, padding: 14 }}
      >
        <Text style={{ fontWeight: "800" }}>Subir material</Text>
        <Text style={{ opacity: 0.7 }}>
          PDF / DOCX / TXT / Audio / Video / Imagen OCR
        </Text>
      </Pressable>

      <Pressable
        onPress={() => go("/(learning)/chat")}
        style={{ borderWidth: 1, borderRadius: 14, padding: 14 }}
      >
        <Text style={{ fontWeight: "800" }}>Chat IA</Text>
        <Text style={{ opacity: 0.7 }}>
          Pregunta y recibe respuestas con citas
        </Text>
      </Pressable>

      <Pressable
        onPress={() => go("/(learning)/quizzes")}
        style={{ borderWidth: 1, borderRadius: 14, padding: 14 }}
      >
        <Text style={{ fontWeight: "800" }}>Quizzes</Text>
        <Text style={{ opacity: 0.7 }}>Genera preguntas de estudio</Text>
      </Pressable>

      <Pressable
        onPress={() => go("/(learning)/review")}
        style={{ borderWidth: 1, borderRadius: 14, padding: 14 }}
      >
        <Text style={{ fontWeight: "800" }}>Repaso</Text>
        <Text style={{ opacity: 0.7 }}>Lo que toca estudiar hoy</Text>
      </Pressable>
    </View>
  );
}
