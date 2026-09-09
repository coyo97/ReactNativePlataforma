import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  ScrollView,
  Modal,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import {
  deleteDocument,
  getDocumentById,
  indexDocument,
  updateDocument,
  transcribeDocument,
} from "../../../../async/services/learningService";

type MatchRange = {
  start: number;
  end: number;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sanitizeFileName(name: string) {
  const normalized = (name || "").trim();

  if (!normalized) return "nota";

  return (
    normalized
      .replace(/[\\/:*?"<>|#%&{}$!'@+=`~]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80) || "nota"
  );
}

function buildShareText(params: {
  title: string;
  topicTitle: string;
  docType: string;
  status: string;
  content: string;
}) {
  const { title, topicTitle, docType, status, content } = params;

  return [
    `Título: ${title || "Sin título"}`,
    `Tema: ${topicTitle || "Tema"}`,
    `Tipo: ${docType || "texto"}`,
    `Estado: ${status || "draft"}`,
    "",
    "----------------------------------------",
    "",
    content || "",
  ].join("\n");
}

export default function DocumentDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const documentId = String(params.documentId || "");
  const subjectId = String(params.subjectId || "");
  const topicId = String(params.topicId || "");
  const topicTitle =
    typeof params.topicTitle === "string" ? params.topicTitle : "Tema";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [sharingTxt, setSharingTxt] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [docType, setDocType] = useState("");
  const [status, setStatus] = useState("");

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [contentSelection, setContentSelection] = useState<
    { start: number; end: number } | undefined
  >(undefined);

  const canTranscribe = useMemo(() => {
    const normalized = (docType || "").toLowerCase();
    return (
      normalized === "audio" ||
      normalized === "video" ||
      normalized.startsWith("audio/") ||
      normalized.startsWith("video/")
    );
  }, [docType]);

  const searchMatches = useMemo<MatchRange[]>(() => {
    const term = searchTerm.trim();
    if (!term) return [];
    if (!content) return [];

    const regex = new RegExp(escapeRegExp(term), "gi");
    const matches: MatchRange[] = [];
    let match: RegExpExecArray | null = null;

    while ((match = regex.exec(content)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
      });

      if (match.index === regex.lastIndex) {
        regex.lastIndex++;
      }
    }

    return matches;
  }, [searchTerm, content]);

  const loadDocument = async () => {
    try {
      setLoading(true);

      const doc = await getDocumentById(documentId);

      setTitle(doc.title ?? "");
      setContent(doc.content ?? "");
      setDocType(doc.type ?? doc.sourceType ?? doc.mimeType ?? "");
      setStatus(doc.status ?? "");
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo cargar el documento");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!documentId) return;
    loadDocument();
  }, [documentId]);

  useEffect(() => {
    if (!searchTerm.trim() || searchMatches.length === 0) {
      setCurrentMatchIndex(0);
      setContentSelection(undefined);
      return;
    }

    setCurrentMatchIndex(0);
    setContentSelection({
      start: searchMatches[0].start,
      end: searchMatches[0].end,
    });
  }, [searchTerm, searchMatches]);

  const goToMatch = (nextIndex: number) => {
    if (!searchMatches.length) return;

    const total = searchMatches.length;
    const normalizedIndex = ((nextIndex % total) + total) % total;
    const match = searchMatches[normalizedIndex];

    setCurrentMatchIndex(normalizedIndex);
    setContentSelection({
      start: match.start,
      end: match.end,
    });
  };

  const goToNextMatch = () => {
    goToMatch(currentMatchIndex + 1);
  };

  const goToPrevMatch = () => {
    goToMatch(currentMatchIndex - 1);
  };

  const onSave = async () => {
    if (!title.trim()) {
      Alert.alert("Falta título", "Pon un título.");
      return;
    }

    try {
      setSaving(true);

      const res = await updateDocument(documentId, {
        title: title.trim(),
        content: content.trim(),
      });

      setTitle(res.document?.title ?? title);
      setContent(res.document?.content ?? content);
      setStatus(res.document?.status ?? "draft");

      Alert.alert(
        "Guardado",
        res.message ?? "Documento actualizado. Reindexa para actualizar el chat."
      );
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  const onShareTxt = async () => {
    try {
      if (!content.trim()) {
        Alert.alert("Sin contenido", "No hay texto para compartir.");
        return;
      }

      setSharingTxt(true);

      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert(
          "No disponible",
          "El sistema no permite compartir archivos en este dispositivo."
        );
        return;
      }

      const safeTitle = sanitizeFileName(title);
      const fileName = `${safeTitle}.txt`;

      const txtContent = buildShareText({
        title,
        topicTitle,
        docType,
        status,
        content,
      });

      const file = new File(Paths.cache, fileName);

      if (file.exists) {
        file.delete();
      }

      file.create();
      file.write(txtContent);

      await Sharing.shareAsync(file.uri, {
        mimeType: "text/plain",
        dialogTitle: "Compartir nota (.txt)",
        UTI: "public.plain-text",
      });
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo compartir el archivo.");
    } finally {
      setSharingTxt(false);
    }
  };

  const onIndex = async () => {
    try {
      setIndexing(true);

      const res = await indexDocument(documentId);
      setStatus("indexed");

      Alert.alert("Indexado", `Chunks: ${res.chunks}`);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo indexar");
    } finally {
      setIndexing(false);
    }
  };

  const onTranscribe = async () => {
    try {
      setTranscribing(true);

      const res = await transcribeDocument(documentId, { language: "es" });

      setTitle(res.document?.title ?? title);
      setContent(res.document?.content ?? "");
      setStatus(res.document?.status ?? "draft");
      setDocType(
        res.document?.type ??
          res.document?.sourceType ??
          res.document?.mimeType ??
          docType
      );

      Alert.alert("Transcrito", "La transcripción se guardó en el documento.");
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo transcribir");
    } finally {
      setTranscribing(false);
    }
  };

  const onDelete = () => {
    Alert.alert(
      "Eliminar documento",
      "¿Seguro que quieres eliminar este documento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDocument(documentId);

              Alert.alert("Eliminado", "Documento eliminado.");

              router.replace({
                pathname: "/(learning)/documents",
                params: { subjectId, topicId, topicTitle },
              });
            } catch (e: any) {
              Alert.alert("Error", e?.message ?? "No se pudo eliminar");
            }
          },
        },
      ]
    );
  };

  const renderEditorBlock = (isFullscreenMode = false) => (
    <View
      style={{
        borderWidth: 1,
        borderRadius: 14,
        padding: 12,
        gap: 10,
        backgroundColor: "#fff",
      }}
    >
      {!isFullscreenMode ? (
        <>
          <Text style={{ opacity: 0.7 }}>Tipo: {docType || "texto"}</Text>
          <Text style={{ opacity: 0.7 }}>Estado: {status || "draft"}</Text>
        </>
      ) : null}

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Título"
        style={{ borderWidth: 1, borderRadius: 12, padding: 10 }}
      />

      <View style={{ gap: 8 }}>
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <TextInput
            value={searchTerm}
            onChangeText={setSearchTerm}
            placeholder="Buscar palabra o frase en este texto"
            style={{
              flexGrow: 1,
              minWidth: 180,
              borderWidth: 1,
              borderRadius: 12,
              padding: 10,
            }}
          />

          <Pressable
            onPress={goToPrevMatch}
            disabled={searchMatches.length === 0}
            style={{
              borderWidth: 1,
              borderRadius: 12,
              paddingVertical: 10,
              paddingHorizontal: 12,
              opacity: searchMatches.length === 0 ? 0.5 : 1,
            }}
          >
            <Text>Anterior</Text>
          </Pressable>

          <Pressable
            onPress={goToNextMatch}
            disabled={searchMatches.length === 0}
            style={{
              borderWidth: 1,
              borderRadius: 12,
              paddingVertical: 10,
              paddingHorizontal: 12,
              opacity: searchMatches.length === 0 ? 0.5 : 1,
            }}
          >
            <Text>Siguiente</Text>
          </Pressable>
        </View>

        <Text style={{ opacity: 0.7 }}>
          {searchTerm.trim()
            ? searchMatches.length > 0
              ? `Coincidencias: ${currentMatchIndex + 1} de ${searchMatches.length}`
              : "Sin coincidencias"
            : "La búsqueda es local y solo revisa este texto cargado en pantalla."}
        </Text>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <Pressable
            onPress={() => setIsFullscreen(true)}
            style={{
              borderWidth: 1,
              borderRadius: 12,
              paddingVertical: 10,
              paddingHorizontal: 12,
            }}
          >
            <Text>Pantalla completa</Text>
          </Pressable>

          {isFullscreenMode ? (
            <Pressable
              onPress={() => setIsFullscreen(false)}
              style={{
                borderWidth: 1,
                borderRadius: 12,
                paddingVertical: 10,
                paddingHorizontal: 12,
              }}
            >
              <Text>Cerrar pantalla completa</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder="Contenido"
        multiline
        scrollEnabled
        selection={contentSelection}
        selectionColor="#FDE68A"
        onSelectionChange={(event) => {
          setContentSelection(event.nativeEvent.selection);
        }}
        style={{
          borderWidth: 1,
          borderRadius: 12,
          padding: 10,
          minHeight: isFullscreenMode ? 420 : 160,
          maxHeight: isFullscreenMode ? undefined : 280,
          textAlignVertical: "top",
        }}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, padding: 14, justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <>
      <ScrollView
        contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={{ fontSize: 20, fontWeight: "900" }}>Documento</Text>
        <Text style={{ opacity: 0.7 }}>{topicTitle}</Text>

        {renderEditorBlock(false)}

        <Pressable
          onPress={onSave}
          disabled={saving || indexing || transcribing || sharingTxt}
          style={{
            backgroundColor: "#111",
            padding: 14,
            borderRadius: 12,
            opacity: saving || indexing || transcribing || sharingTxt ? 0.6 : 1,
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontWeight: "800",
              textAlign: "center",
            }}
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </Text>
        </Pressable>

        <Pressable
          onPress={onShareTxt}
          disabled={sharingTxt || saving || indexing || transcribing}
          style={{
            borderWidth: 1,
            padding: 14,
            borderRadius: 12,
            opacity: sharingTxt || saving || indexing || transcribing ? 0.6 : 1,
          }}
        >
          <Text style={{ fontWeight: "800", textAlign: "center" }}>
            {sharingTxt ? "Preparando .txt…" : "Compartir nota (.txt)"}
          </Text>
        </Pressable>

        {canTranscribe ? (
          <Pressable
            onPress={onTranscribe}
            disabled={transcribing || saving || indexing || sharingTxt}
            style={{
              borderWidth: 1,
              padding: 14,
              borderRadius: 12,
              opacity:
                transcribing || saving || indexing || sharingTxt ? 0.6 : 1,
            }}
          >
            <Text style={{ fontWeight: "800", textAlign: "center" }}>
              {transcribing ? "Transcribiendo…" : "Transcribir audio / video"}
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={onIndex}
          disabled={indexing || saving || transcribing || sharingTxt}
          style={{
            borderWidth: 1,
            padding: 14,
            borderRadius: 12,
            opacity: indexing || saving || transcribing || sharingTxt ? 0.6 : 1,
          }}
        >
          <Text style={{ fontWeight: "800", textAlign: "center" }}>
            {indexing ? "Indexando…" : "Reindexar documento"}
          </Text>
        </Pressable>

        <Pressable
          onPress={onDelete}
          disabled={saving || indexing || transcribing || sharingTxt}
          style={{
            borderWidth: 1,
            padding: 14,
            borderRadius: 12,
            opacity: saving || indexing || transcribing || sharingTxt ? 0.6 : 1,
          }}
        >
          <Text style={{ fontWeight: "800", textAlign: "center" }}>
            Eliminar documento
          </Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={isFullscreen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setIsFullscreen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#F9FAFB",
            paddingTop: 18,
          }}
        >
          <View
            style={{
              paddingHorizontal: 14,
              paddingBottom: 10,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              backgroundColor: "#F9FAFB",
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "900" }}>
              Editor en pantalla completa
            </Text>

            <Pressable
              onPress={() => setIsFullscreen(false)}
              style={{
                borderWidth: 1,
                borderRadius: 12,
                paddingVertical: 10,
                paddingHorizontal: 12,
                backgroundColor: "#fff",
              }}
            >
              <Text>Cerrar</Text>
            </Pressable>
          </View>

          <View
            style={{
              paddingHorizontal: 14,
              paddingBottom: 10,
              gap: 8,
              backgroundColor: "#F9FAFB",
              borderBottomWidth: 1,
              borderBottomColor: "#E5E7EB",
            }}
          >
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Título"
              style={{
                borderWidth: 1,
                borderRadius: 12,
                padding: 10,
                backgroundColor: "#fff",
              }}
            />

            <View
              style={{
                flexDirection: "row",
                gap: 8,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <TextInput
                value={searchTerm}
                onChangeText={setSearchTerm}
                placeholder="Buscar palabra o frase en este texto"
                style={{
                  flexGrow: 1,
                  minWidth: 180,
                  borderWidth: 1,
                  borderRadius: 12,
                  padding: 10,
                  backgroundColor: "#fff",
                }}
              />

              <Pressable
                onPress={goToPrevMatch}
                disabled={searchMatches.length === 0}
                style={{
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  opacity: searchMatches.length === 0 ? 0.5 : 1,
                  backgroundColor: "#fff",
                }}
              >
                <Text>Anterior</Text>
              </Pressable>

              <Pressable
                onPress={goToNextMatch}
                disabled={searchMatches.length === 0}
                style={{
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  opacity: searchMatches.length === 0 ? 0.5 : 1,
                  backgroundColor: "#fff",
                }}
              >
                <Text>Siguiente</Text>
              </Pressable>
            </View>

            <Text style={{ opacity: 0.7 }}>
              {searchTerm.trim()
                ? searchMatches.length > 0
                  ? `Coincidencias: ${currentMatchIndex + 1} de ${searchMatches.length}`
                  : "Sin coincidencias"
                : "La búsqueda es local y solo revisa este texto cargado en pantalla."}
            </Text>
          </View>

          <View style={{ flex: 1, padding: 14, gap: 12 }}>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Contenido"
              multiline
              scrollEnabled
              selection={contentSelection}
              selectionColor="#FDE68A"
              onSelectionChange={(event) => {
                setContentSelection(event.nativeEvent.selection);
              }}
              style={{
                flex: 1,
                borderWidth: 1,
                borderRadius: 12,
                padding: 10,
                textAlignVertical: "top",
                backgroundColor: "#fff",
              }}
            />

            <Pressable
              onPress={onSave}
              disabled={saving || indexing || transcribing || sharingTxt}
              style={{
                backgroundColor: "#111",
                padding: 14,
                borderRadius: 12,
                opacity:
                  saving || indexing || transcribing || sharingTxt ? 0.6 : 1,
              }}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "800",
                  textAlign: "center",
                }}
              >
                {saving ? "Guardando…" : "Guardar cambios"}
              </Text>
            </Pressable>

            <Pressable
              onPress={onShareTxt}
              disabled={sharingTxt || saving || indexing || transcribing}
              style={{
                borderWidth: 1,
                padding: 14,
                borderRadius: 12,
                opacity:
                  sharingTxt || saving || indexing || transcribing ? 0.6 : 1,
                backgroundColor: "#fff",
              }}
            >
              <Text style={{ fontWeight: "800", textAlign: "center" }}>
                {sharingTxt ? "Preparando .txt…" : "Compartir nota (.txt)"}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}
