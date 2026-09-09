// src/ui/features/learning/screens/ReviewScreen.tsx
import React from "react";
import { View, Text, FlatList, Pressable, Alert } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getTodayReviews, gradeReview } from "../../../../async/services/learningService";

export default function ReviewScreen() {
	const params = useLocalSearchParams();
	const topicId = String(params.topicId || "");
	const topicTitle = typeof params.topicTitle === "string" ? params.topicTitle : "Tema";

	const qc = useQueryClient();

	const { data = [], isLoading } = useQuery({
		queryKey: ["learning-review-today", topicId],
		queryFn: () => getTodayReviews(topicId),
		enabled: !!topicId,
	});

	const gradeMut = useMutation({
		mutationFn: ({ quizId, grade }: { quizId: string; grade: "again" | "hard" | "good" }) => gradeReview(quizId, grade),
		onSuccess: async () => {
			await qc.invalidateQueries({ queryKey: ["learning-review-today", topicId] });
		},
	});

	const grade = (quizId: string, g: "again" | "hard" | "good") => gradeMut.mutate({ quizId, grade: g });

	return (
		<View style={{ flex: 1, padding: 14 }}>
			<Text style={{ fontSize: 18, fontWeight: "900" }}>Repaso • {topicTitle}</Text>

			{isLoading ? (
				<Text>Cargando…</Text>
			) : data.length === 0 ? (
				<Text style={{ marginTop: 12, opacity: 0.7 }}>No tienes repasos pendientes hoy.</Text>
			) : (
				<FlatList
					data={data}
					keyExtractor={(i: any) => i._id}
					renderItem={({ item }: any) => {
						const quiz = item.quizItemId;
						return (
							<View style={{ borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 10 }}>
								<Text style={{ fontWeight: "900" }}>{quiz.question}</Text>

								{Array.isArray(quiz.options) &&
									quiz.options.map((op: string, idx: number) => (
										<Text key={idx} style={{ opacity: 0.85 }}>
											• {op}
										</Text>
								))}

								<View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
									<Pressable onPress={() => grade(quiz._id, "again")} style={{ padding: 10, borderWidth: 1, borderRadius: 12 }}>
										<Text>Again</Text>
									</Pressable>
									<Pressable onPress={() => grade(quiz._id, "hard")} style={{ padding: 10, borderWidth: 1, borderRadius: 12 }}>
										<Text>Hard</Text>
									</Pressable>
									<Pressable onPress={() => grade(quiz._id, "good")} style={{ padding: 10, backgroundColor: "#111", borderRadius: 12 }}>
										<Text style={{ color: "#fff", fontWeight: "800" }}>Good</Text>
									</Pressable>
								</View>
							</View>
						);
					}}
				/>
			)}
		</View>
	);
}
