// src/ui/features/learning/screens/ChatScreen.tsx
import React, { useMemo, useRef, useState } from "react";
import {
	View,
	Text,
	TextInput,
	Pressable,
	FlatList,
	KeyboardAvoidingView,
	Platform,
	ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { chatLearning } from "../../../../async/services/learningService";
import type { ChatCitation } from "../../../../types/learning";

type Msg =
	| { id: string; role: "user"; text: string; createdAt: number }
| { id: string; role: "assistant"; text: string; createdAt: number; citations?: ChatCitation[] };

const nowId = () => `${Date.now()}_${Math.random().toString(16).slice(2)}`;

function CitationCard({ c }: { c: ChatCitation }) {
	const [open, setOpen] = useState(false);

	return (
		<View style={{ borderWidth: 1, borderColor: "#222", borderRadius: 12, padding: 10, marginTop: 8 }}>
			<Pressable onPress={() => setOpen((v) => !v)} style={{ gap: 4 }}>
				<Text style={{ fontWeight: "700", color: "#fff" }}>
					[{c.n}] {c.title ?? "Fuente"}
				</Text>
				<Text style={{ opacity: 0.75, fontSize: 12, color: "#bbb" }}>
					chunk #{c.chunkIdx} · score {typeof c.score === "number" ? c.score.toFixed(3) : "—"}
				</Text>
			</Pressable>

			{open && <Text style={{ marginTop: 8, lineHeight: 18, color: "#ddd" }}>{c.excerpt}</Text>}
		</View>
	);
}

export default function ChatScreen() {
	const params = useLocalSearchParams();
	const topicId = typeof params.topicId === "string" ? params.topicId : undefined;

	const [input, setInput] = useState("");
	const [loading, setLoading] = useState(false);

	const [messages, setMessages] = useState<Msg[]>(() => [
		{ id: nowId(), role: "assistant", text: "Pregúntame sobre tu material. Respondo con citas.", createdAt: Date.now() },
	]);

	const listRef = useRef<FlatList<Msg> | null>(null);

	const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading]);

	const send = async () => {
		const question = input.trim();
		if (!question || loading) return;

		setInput("");
		setLoading(true);

		setMessages((prev) => [...prev, { id: nowId(), role: "user", text: question, createdAt: Date.now() }]);

		try {
			const res = await chatLearning({ question, topicId, limit: 6 });

			setMessages((prev) => [
				...prev,
				{
					id: nowId(),
					role: "assistant",
					text: res.answer,
					createdAt: Date.now(),
					citations: res.citations ?? [],
				},
			]);

			setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
		} catch (e: any) {
			setMessages((prev) => [
				...prev,
				{ id: nowId(), role: "assistant", text: `No pude responder: ${e?.message ?? "Error"}`, createdAt: Date.now() },
			]);
		} finally {
			setLoading(false);
		}
	};

	const renderItem = ({ item }: { item: Msg }) => {
		const isUser = item.role === "user";

		return (
			<View style={{ paddingVertical: 8 }}>
				<View
					style={{
						alignSelf: isUser ? "flex-end" : "flex-start",
						maxWidth: "92%",
						backgroundColor: isUser ? "#111" : "#1a1a1a",
						padding: 12,
						borderRadius: 14,
						borderTopRightRadius: isUser ? 6 : 14,
						borderTopLeftRadius: isUser ? 14 : 6,
					}}
				>
					<Text style={{ color: "#fff", lineHeight: 18 }}>{item.text}</Text>
				</View>

				{!isUser && item.citations && item.citations.length > 0 && (
					<View style={{ maxWidth: "92%", alignSelf: "flex-start", marginTop: 6 }}>
						<Text style={{ color: "#bbb", fontSize: 12, marginBottom: 2 }}>Citas</Text>
						{item.citations.map((c) => (
							<CitationCard key={`${item.id}_${c.n}`} c={c} />
						))}
					</View>
				)}
			</View>
		);
	};

	return (
		<KeyboardAvoidingView
			style={{ flex: 1, backgroundColor: "#0b0b0b" }}
			behavior={Platform.OS === "ios" ? "padding" : undefined}
			keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
		>
			<View style={{ paddingTop: 16, paddingHorizontal: 14, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: "#222" }}>
				<Text style={{ color: "#fff", fontSize: 18, fontWeight: "800" }}>Chat IA</Text>
				<Text style={{ color: "#aaa", fontSize: 12 }}>{topicId ? "Chat por tema" : "Chat general"}</Text>
			</View>

			<FlatList
				ref={(r) => (listRef.current = r)}
				data={messages}
				keyExtractor={(m) => m.id}
				renderItem={renderItem}
				contentContainerStyle={{ padding: 14, paddingBottom: 90 }}
				onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
			/>

			<View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 12, borderTopWidth: 1, borderTopColor: "#222", backgroundColor: "#0b0b0b" }}>
				<View style={{ flexDirection: "row", gap: 10, alignItems: "flex-end" }}>
					<TextInput
						value={input}
						onChangeText={setInput}
						placeholder="Escribe tu pregunta…"
						placeholderTextColor="#666"
						style={{
							flex: 1,
							minHeight: 44,
							maxHeight: 120,
							borderWidth: 1,
							borderColor: "#222",
							borderRadius: 14,
							paddingHorizontal: 12,
							paddingVertical: 10,
							color: "#fff",
						}}
						multiline
					/>

					<Pressable
						onPress={send}
						disabled={!canSend}
						style={{
							width: 52,
							height: 44,
							borderRadius: 14,
							alignItems: "center",
							justifyContent: "center",
							backgroundColor: canSend ? "#fff" : "#333",
						}}
					>
						{loading ? <ActivityIndicator /> : <Text style={{ fontWeight: "900" }}>➤</Text>}
					</Pressable>
				</View>
			</View>
		</KeyboardAvoidingView>
	);
}
