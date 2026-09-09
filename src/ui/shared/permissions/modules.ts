export type PermKey = `${string}:${'read' | 'create' | 'update' | 'delete'}`;

const stripDiacritics = (value: string) =>
	(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

	export const toSingular = (value: string) =>
		value?.toLowerCase().endsWith('s') ? value.slice(0, -1) : value;

	export const normalizeModule = (name: string) => {
		const raw = (name || '').trim().toLowerCase();
		const base = raw.split('?')[0].split('#')[0];
		const segment = base.startsWith('/') ? base.slice(1) : base;
		const first = (segment.split('/')[0] || segment).trim();

		const clean = stripDiacritics(first).replace(/[\s_]+/g, '-');

		const ALIASES: Record<string, string> = {
			// STREAM
			stream: 'stream',
			streams: 'stream',
			streaming: 'stream',
			'stream-academi': 'stream',
			'stream-academico': 'stream',
			'stream-academico-live': 'stream',

			profile: "profile",
profiles: "profile",
perfil: "profile",
perfiles: "profile",

			// MESSAGE / CHAT
message: "message",
messages: "message",

mensaje: "message",
mensajes: "message",

mensajeria: "message",
mensajería: "message",

chat: "message",
chats: "message",

// PUBLICACIONES
publication: "publication",
publications: "publication",
publicacion: "publication",
publicaciones: "publication",

// PUBLICACIONES PROPIAS
"user-publication":
  "user-publication",

"user-publications":
  "user-publication",

"publicacion-usuario":
  "user-publication",

"publicaciones-usuario":
  "user-publication",

"mis-publicaciones":
  "user-publication",
			// PROFILE
			profile: 'profile',
			perfil: 'profile',
			estudiante: 'profile',

			// HELP
			'help-academic': 'help-academic',
			'academic-help': 'help-academic',
			'ayuda-academica': 'help-academic',
			'ayuda-academico': 'help-academic',
			'acadmic-help': 'help-academic',

// LEARNING / SUBJECTS / TOPICS / PLANS
learning: 'learning',

// Entrada principal del módulo de aprendizaje.
// Aunque la ruta sea "/plans", la tratamos como "subject"
// porque lleva a Carreras / Planes / Materias.
plan: 'subject',
plans: 'subject',
career: 'subject',
careers: 'subject',
carrera: 'subject',
carreras: 'subject',

subject: 'subject',
subjects: 'subject',
materia: 'subject',
materias: 'subject',	
			topic: 'topic',
			topics: 'topic',
			tema: 'topic',
			temas: 'topic',

			upload: 'upload',
			subir: 'upload',
			'subir-material': 'upload',

			quiz: 'quiz',
			quizzes: 'quiz',
			cuestionario: 'quiz',
			cuestionarios: 'quiz',

			review: 'review',
			repaso: 'review',

			// ADMIN
			admin: 'admin',
			administrator: 'administrator',
		};

		if (ALIASES[clean]) return ALIASES[clean];

		const singular = toSingular(clean);
		if (ALIASES[singular]) return ALIASES[singular];

		return singular;
	};

export function getModuleFromNav(
  to?: string,
  label?: string,
  explicitModule?: string
): string | null {
  if (
    explicitModule &&
    explicitModule.trim()
  ) {
    return normalizeModule(
      explicitModule
    );
  }

  const route =
    String(to ?? "")
      .trim()
      .toLowerCase();

  const normalizedLabel =
    String(label ?? "")
      .trim()
      .toLowerCase();

  if (
    route.includes(
      "messages"
    ) ||
    route.includes(
      "message"
    ) ||
    normalizedLabel.includes(
      "mensaj"
    ) ||
    normalizedLabel.includes(
      "chat"
    )
  ) {
    return "message";
  }

  /*
   * Aquí continúa la lógica que ya
   * tienes para los demás módulos.
   */

  return null;
}

	export const permKey = (
		moduleName: string,
		action: 'read' | 'create' | 'update' | 'delete'
	): PermKey => `${normalizeModule(moduleName)}:${action}` as PermKey;

	/**
	 * TEMPORAL:
	 * agrego subject para que "Materias" se vea mientras terminas de alinear RBAC.
	 * Luego puedes quitarlo si tu backend ya devuelve subject:read o learning:read.
	 */
	export const BYPASS_MODULES = new Set<string>([
		'admin',
		'administrator',
		'subject',
	]);

	export function canAccessModule(
		perms: string[] | null | undefined,
		moduleName: string
	): boolean {
		const module = normalizeModule(moduleName);

		if (BYPASS_MODULES.has(module)) return true;
		if (!perms?.length) return false;

		const set = new Set(perms.map((perm) => perm.toLowerCase().trim()));

		return set.has(permKey(module, 'read'));
	}

	export function normalizePermList(
		perms: string[] | null | undefined
	): string[] {
		if (!perms?.length) return [];

		return perms
		.map((perm) => String(perm ?? '').toLowerCase().trim())
		.map((perm) => {
			const [module, action] = perm.split(':');

			if (!module || !action) return perm;

			return `${normalizeModule(module)}:${action}`;
		});
	}

	export const MODULES = {
		PROFILE: 'profile',
		MESSAGE: 'message',
		STREAM: 'stream',
		  PUBLICATION: "publication",
  USER_PUBLICATION: "user-publication",
		HELP_ACADEMIC: 'help-academic',
		LEARNING: 'learning',
		SUBJECT: 'subject',
		TOPIC: 'topic',
		UPLOAD: 'upload',
		QUIZ: 'quiz',
		REVIEW: 'review',
	} as const;

	export const ACTIONS = {
		READ: 'read',
		CREATE: 'create',
		UPDATE: 'update',
		DELETE: 'delete',
	} as const;
