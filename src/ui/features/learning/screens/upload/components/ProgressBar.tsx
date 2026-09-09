import React from "react";
import { View, StyleSheet } from "react-native";

type ProgressBarProps = {
	pct: number;
};

export function ProgressBar({ pct }: ProgressBarProps) {
	return (
		<View style={localStyles.container}>
			<View style={[localStyles.fill, { width: `${pct}%` }]} />
		</View>
	);
}

const localStyles = StyleSheet.create({
	container: {
		height: 10,
		borderRadius: 999,
		backgroundColor: "#E5E7EB",
		overflow: "hidden",
	},
	fill: {
		height: "100%",
		backgroundColor: "#111111",
	},
});
