export function getReadableFileKind(mimeType: string) {
	const normalized = (mimeType || "").toLowerCase();

	if (normalized.startsWith("video/")) return "video";
	if (normalized.startsWith("audio/")) return "audio";
	if (normalized.startsWith("image/")) return "imagen";
	return "documento";
}

export function formatTime(totalSeconds: number) {
	const safe = Math.max(0, Math.floor(totalSeconds));
	const minutes = Math.floor(safe / 60);
	const seconds = safe % 60;

	return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function resolveMimeType(file: { name?: string; mimeType?: string | null }) {
	const explicit = (file.mimeType || "").toLowerCase();
	if (explicit) return explicit;

	const name = (file.name || "").toLowerCase();

	if (name.endsWith(".mp4")) return "video/mp4";
	if (name.endsWith(".mov")) return "video/quicktime";
	if (name.endsWith(".m4v")) return "video/x-m4v";
	if (name.endsWith(".webm")) return "video/webm";
	if (name.endsWith(".mp3")) return "audio/mpeg";
	if (name.endsWith(".m4a")) return "audio/mp4";
	if (name.endsWith(".wav")) return "audio/wav";
	if (name.endsWith(".pdf")) return "application/pdf";
	if (name.endsWith(".docx")) {
		return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
	}
	if (name.endsWith(".doc")) return "application/msword";
	if (name.endsWith(".txt")) return "text/plain";
	if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
	if (name.endsWith(".png")) return "image/png";

	return "application/octet-stream";
}
