import React from "react";
import { View, Text } from "react-native";
import { styles } from "../styles";

type StepCardProps = {
	title: string;
	description: string;
	dimmed?: boolean;
	children: React.ReactNode;
};

export function StepCard({
	title,
	description,
	dimmed = false,
	children,
}: StepCardProps) {
	return (
		<View style={[styles.card, dimmed && styles.cardDisabled]}>
			<Text style={styles.cardTitle}>{title}</Text>
			<Text style={styles.cardSubtitle}>{description}</Text>
			{children}
		</View>
	);
}
