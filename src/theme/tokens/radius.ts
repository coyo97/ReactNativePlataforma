export const radius = {
	none: 0,
	xsm: 1,
	sm: 2,
	sm2x: 4,
	sm3x: 6,
	sm4x: 8,
	md: 12,
	md2x: 16,
	md3x: 18,
	mdlg: 20,
	mdlg2x: 24,
	mdlg3x: 32,
	infinity: 9999,
} as const;

export type RadiusKey = keyof typeof radius;
