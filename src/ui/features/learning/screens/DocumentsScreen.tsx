import React from "react";
import { View, Text, FlatList, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteDocument, listDocuments } from "../../../../async/services/learningService";

export default function DocumentsScreen() {
	const router = useRouter();
	const qc = useQueryClient();
	const params = useLocalSearchParams();

	const subjectId = String(params.subjectId || "");
	const topicId = String(params.topicId || "");
	const topicTitle =
		typeof params.topicTitle === "string" ? params.topicTitle : "Tema";

	const { data = [], isLoading } = useQuery({
		queryKey: ["learning-documents", subjectId, topicId],
		queryFn: () => listDocuments({ subjectId, topicId }),
		enabled: !!subjectId || !!topicId,
	});

	const deleteMut = useMutation({
		mutationFn: (documentId: string) => deleteDocument(documentId),
		onSuccess: async () => {
			await qc.invalidateQueries({
				queryKey: ["learning-documents", subjectId, topicId],
			});
		},
	});

	const openDocument = (documentId: string) => {
		router.push({
			pathname: "/(learning)/document-detail",
			params: {
				documentId,
				subjectId,
				topicId,
				topicTitle,
			},
		});
	};

	const askDelete = (documentId: string, title?: string) => {
		Alert.alert(
			"Eliminar documento",
			`¿Seguro que quieres eliminar "${title ?? "este documento"}"?`,
			[
				{ text: "Cancelar", style: "cancel" },
				{
					text: "Eliminar",
					style: "destructive",
					onPress: () => deleteMut.mutate(documentId),
				},
			]
		);
	};

	return (
		<View style={{ flex: 1, padding: 14 }}>
			<Text style={{ fontSize: 20, fontWeight: "900", marginBottom: 8 }}>
				Documentos
			</Text>
			<Text style={{ opacity: 0.7, marginBottom: 12 }}>{topicTitle}</Text>

			<Pressable
				onPress={() =>
					router.push({
					pathname: "/(learning)/upload",
					params: { subjectId, topicId, topicTitle },
				})
				}
				style={{
					backgroundColor: "#111",
					padding: 14,
					borderRadius: 12,
					marginBottom: 12,
				}}
			>
				<Text style={{ color: "#fff", fontWeight: "800", textAlign: "center" }}>
					Nuevo documento / Subir material
				</Text>
			</Pressable>

			{isLoading ? (
				<Text>Cargando…</Text>
			) : (
				<FlatList
					data={data}
					keyExtractor={(item) => item._id}
					renderItem={({ item }) => (
						<View
							style={{
								borderWidth: 1,
								borderRadius: 14,
								padding: 12,
								marginBottom: 10,
							}}
						>
							<Text style={{ fontWeight: "800" }}>{item.title || "Sin título"}</Text>
							<Text style={{ opacity: 0.7, marginTop: 4 }}>
								Tipo: {item.type ?? item.mimeType ?? "documento"}
							</Text>
							<Text style={{ opacity: 0.7 }}>
								Estado: {item.status ?? "draft"}
							</Text>

							<View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
								<Pressable
									onPress={() => openDocument(item._id)}
									style={{
										paddingVertical: 10,
										paddingHorizontal: 14,
										borderWidth: 1,
										borderRadius: 12,
									}}
								>
									<Text>Ver / Editar</Text>
								</Pressable>

								<Pressable
									onPress={() => askDelete(item._id, item.title)}
									style={{
										paddingVertical: 10,
										paddingHorizontal: 14,
										borderWidth: 1,
										borderRadius: 12,
									}}
								>
									<Text>Eliminar</Text>
								</Pressable>
							</View>
						</View>
					)}
					ListEmptyComponent={
						<Text style={{ opacity: 0.7 }}>
							No hay documentos en este tema.
						</Text>
					}
				/>
			)}
		</View>
	);
}
