import {
  useMemo,
} from "react";

import type {
  CurrentUser,
  Role,
} from "../../../utils/auth/permissionClient";

import {
  buildPermissionSet,
} from "../../../utils/auth/permissionClient";

import {
  normalizeModule,
} from "../permissions/modules";

type UseCanParams = {
  user:
    | CurrentUser
    | null
    | undefined;

  allRoles?:
    Role[];
};

function normalizeAction(
  action: string
): string {
  return action
    .trim()
    .toLowerCase();
}

export function useCan({
  user,
  allRoles = [],
}: UseCanParams) {
  return useMemo(() => {
    if (!user) {
      return {
        can: () => false,
        raw:
          new Set<string>(),
        isAdmin: false,
      };
    }

    const roleNames =
      (
        user.roles ??
        []
      )
        .map((role) =>
          role.name
            ?.trim()
            .toLowerCase()
        )
        .filter(Boolean);

    const isAdmin =
      roleNames.includes(
        "admin"
      ) ||
      roleNames.includes(
        "admi"
      ) ||
      roleNames.includes(
        "administrator"
      );

    const rawPermissions =
      buildPermissionSet(
        user,
        allRoles
      );

    const normalizedPermissions =
      new Set<string>();

    for (
      const permission of
      rawPermissions
    ) {
      const [
        moduleName,
        actionName,
      ] =
        permission.split(":");

      if (
        !moduleName ||
        !actionName
      ) {
        continue;
      }

      normalizedPermissions.add(
        `${normalizeModule(
          moduleName
        )}:${normalizeAction(
          actionName
        )}`
      );
    }

    return {
      can: (
        moduleName: string,
        actionName: string
      ): boolean => {
        if (isAdmin) {
          return true;
        }

        const permission =
          `${normalizeModule(
            moduleName
          )}:${normalizeAction(
            actionName
          )}`;

        return normalizedPermissions.has(
          permission
        );
      },

      raw:
        normalizedPermissions,

      isAdmin,
    };
  }, [
    user,
    allRoles,
  ]);
}
