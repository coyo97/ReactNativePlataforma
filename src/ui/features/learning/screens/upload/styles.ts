import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	screen: {
		flex: 1,
		backgroundColor: "#F9FAFB",
	},
	scrollContent: {
		padding: 14,
		gap: 12,
		paddingBottom: 32,
	},
	screenTitle: {
		fontSize: 18,
		fontWeight: "900",
	},

	card: {
		borderWidth: 1,
		borderRadius: 14,
		padding: 12,
		gap: 10,
		borderColor: "#D1D5DB",
		backgroundColor: "#FFFFFF",
	},
	cardDisabled: {
		opacity: 0.5,
	},

	cardTitle: {
		fontWeight: "900",
	},
	cardSubtitle: {
		opacity: 0.7,
	},

	input: {
		borderWidth: 1,
		borderRadius: 12,
		padding: 10,
		borderColor: "#D1D5DB",
		backgroundColor: "#FFFFFF",
	},
	textarea: {
		borderWidth: 1,
		borderRadius: 12,
		paddingHorizontal: 10,
		paddingVertical: 10,
		minHeight: 140,
		maxHeight: 240,
		borderColor: "#D1D5DB",
		backgroundColor: "#FFFFFF",
		textAlignVertical: "top",
	},

	primaryButton: {
		backgroundColor: "#111111",
		padding: 14,
		borderRadius: 12,
	},
	primaryButtonDisabled: {
		opacity: 0.6,
	},
	primaryButtonText: {
		color: "#FFFFFF",
		fontWeight: "800",
		textAlign: "center",
	},

	secondaryButton: {
		borderWidth: 1,
		padding: 14,
		borderRadius: 12,
		borderColor: "#D1D5DB",
		backgroundColor: "#FFFFFF",
	},
	secondaryButtonText: {
		fontWeight: "800",
		textAlign: "center",
	},

	rowCenter: {
		flexDirection: "row",
		gap: 10,
		justifyContent: "center",
		alignItems: "center",
	},
	rowWrap: {
		flexDirection: "row",
		gap: 8,
		flexWrap: "wrap",
	},

	audioBox: {
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 12,
		padding: 12,
		gap: 10,
	},
	mutedText: {
		opacity: 0.8,
	},
	fileName: {
		opacity: 0.7,
	},
	topDivider: {
		gap: 10,
		borderTopWidth: 1,
		borderTopColor: "#E5E7EB",
		paddingTop: 10,
	},

	outlineButton: {
		borderWidth: 1,
		borderRadius: 12,
		paddingVertical: 12,
		paddingHorizontal: 14,
		borderColor: "#D1D5DB",
		backgroundColor: "#FFFFFF",
	},
	outlineButtonCompact: {
		borderWidth: 1,
		borderRadius: 12,
		paddingVertical: 10,
		paddingHorizontal: 14,
		borderColor: "#D1D5DB",
		backgroundColor: "#FFFFFF",
	},

	dangerButton: {
		backgroundColor: "#B91C1C",
		borderRadius: 12,
		paddingVertical: 12,
		paddingHorizontal: 14,
	},
	dangerButtonDisabled: {
		opacity: 0.6,
	},
	dangerButtonText: {
		color: "#FFFFFF",
		fontWeight: "800",
	},

	chip: {
		borderWidth: 1,
		borderRadius: 999,
		paddingVertical: 8,
		paddingHorizontal: 12,
		borderColor: "#D1D5DB",
		backgroundColor: "#FFFFFF",
	},
	chipActive: {
		backgroundColor: "#111111",
	},
	chipText: {
		color: "#111111",
		fontWeight: "700",
	},
	chipTextActive: {
		color: "#FFFFFF",
	},

	disabledSurface: {
		backgroundColor: "#F3F4F6",
	},

	darkDisabledButton: {
		backgroundColor: "#444444",
		padding: 14,
		borderRadius: 12,
	},
});
