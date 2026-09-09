// src/ui/features/learning/screens/QuizzesScreen.tsx
import React from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { generateQuizzes, listQuizzes } from "../../../../async/services/learningService";

export default function QuizzesScreen() {
	const params = useLocalSearchParams();
	const topicId = String(params.topicId || "");
	const topicTitle = typeof params.topicTitle === "string" ? params.topicTitle : "Tema";

	const qc = useQueryClient();

	const { data = [], isLoading } = useQuery({
		queryKey: ["learning-quizzes", topicId],
		queryFn: () => listQuizzes(topicId),
		enabled: !!topicId,
	});

	const genMut = useMutation({
		mutationFn: () => generateQuizzes({ topicId, questionCount: 5 }),
		onSuccess: async () => {
			await qc.invalidateQueries({ queryKey: ["learning-quizzes", topicId] });
		},
	});

	return (
		<View style={{ flex: 1, padding: 14 }}>
			<Text style={{ fontSize: 18, fontWeight: "900" }}>Quizzes • {topicTitle}</Text>

			<Pressable
				onPress={() => genMut.mutate()}
				style={{ backgroundColor: "#111", padding: 14, borderRadius: 12, marginVertical: 12 }}
			>
				<Text style={{ color: "#fff", fontWeight: "800", textAlign: "center" }}>
					{genMut.isPending ? "Generando…" : "Generar 5 preguntas"}
				</Text>
			</Pressable>

			{isLoading ? (
				<Text>Cargando…</Text>
			) : (
				<FlatList
					data={data}
					keyExtractor={(i: any) => i._id}
					renderItem={({ item }: any) => (
						<View style={{ borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 10 }}>
							<Text style={{ fontWeight: "900" }}>{item.question}</Text>
							{Array.isArray(item.options) &&
								item.options.map((op: string, idx: number) => (
									<Text key={idx} style={{ opacity: 0.8 }}>
										• {op}
									</Text>
							))}
							<Text style={{ opacity: 0.6, marginTop: 6 }}>Respuesta: {item.correctAnswer}</Text>
						</View>
					)}
				/>
			)}
		</View>
	);
}
