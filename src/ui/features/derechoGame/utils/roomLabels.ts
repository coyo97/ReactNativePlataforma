import type {
  AppBadgeVariant,
} from "../../../shared/atoms";

import type {
  DerechoGameRoom,
} from "../../../../types/derechoGame";

export function getRoomStatusLabel(
  status: DerechoGameRoom["status"]
): string {
  switch (status) {
    case "waiting":
      return "Esperando jugadores";

    case "playing":
      return "En juego";

    case "finished":
      return "Finalizada";

    default:
      return "Estado desconocido";
  }
}

export function getRoomStatusVariant(
  status: DerechoGameRoom["status"]
): AppBadgeVariant {
  switch (status) {
    case "waiting":
      return "warning";

    case "playing":
      return "success";

    case "finished":
      return "default";

    default:
      return "default";
  }
}

export function getRoomVisibilityLabel(
  visibility: DerechoGameRoom["visibility"]
): string {
  return visibility === "private"
    ? "Privada"
    : "Pública";
}

export function getRoomVisibilityVariant(
  visibility: DerechoGameRoom["visibility"]
): AppBadgeVariant {
  return visibility === "private"
    ? "accent"
    : "info";
}
