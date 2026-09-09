import React, {
	useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  ScrollView,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import getEnvVariables from "../../../../config/configEnvs";

import {
  deleteMyProfilePhoto,
  updateMyProfile,
} from "../../../../async/services/profileService";

import ProfileInternalMenuModal from "../components/profileInternalMenu/ProfileInternalMenuModal";

import {
  getMyPermissions,
} from "../../../../async/services/permissionService";

import {
  userHasAdminRole,
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  getProfileFullName,
} from "../../../../types/profile";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppIconButton,
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  ScreenHeader,
} from "../../../shared/molecules";

import {
  profileKeys,
  useProfile,
} from "../hooks/useProfile";

import ProfileSummaryCard from "../components/profileSummaryCard/ProfileSummaryCard";

import ProfileEditModal from "../components/profileEditModal/ProfileEditModal";

import ProfilePhotoModal from "../components/profilePhotoModal/ProfilePhotoModal";

export type ProfileScreenMode =
  | "own"
  | "public";

type ProfileScreenProps = {
  mode?: ProfileScreenMode;

  initialSection?:
    | "view"
    | "edit";
};

function resolveProfilePicture(
 baseUrl: string,
  value?: string
): string | undefined {
  if (!value) {
    return undefined;
  }

  if (
    /^https?:\/\//i.test(
      value
    )
  ) {
    return value;
  }

  return `${baseUrl.replace(
    /\/+$/,
    ""
  )}/${value
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")}`;
}

export default function ProfileScreen({
  mode = "own",
  initialSection = "view",
}: ProfileScreenProps) {
  const router =
    useRouter();

  const queryClient =
    useQueryClient();

  const params =
    useLocalSearchParams<{
      userProfileId?: string;
      username?: string;
    }>();

  const { theme } =
    useAppTheme();

  const {
    HOST,
  } = getEnvVariables();

  const currentUserId =
    useAuthStore(
      (state) =>
        state.userId
    );

  const requestedUserId =
    typeof params.userProfileId ===
    "string"
      ? params.userProfileId
      : "";


	  const [
  editVisible,
  setEditVisible,
] = useState(false);

useEffect(() => {
  if (
    initialSection ===
    "edit"
  ) {
    setEditVisible(true);
  }
}, [initialSection]);

const [
  photoVisible,
  setPhotoVisible,
] = useState(false);

  const [
    internalMenuVisible,
    setInternalMenuVisible,
  ] = useState(false);

  const isRequestedOwnProfile =
    Boolean(
      requestedUserId &&
      currentUserId &&
      requestedUserId ===
        currentUserId
    );

  const publicUserId =
    mode === "public" &&
    !isRequestedOwnProfile
      ? requestedUserId
      : "";

  const isOwnProfile =
    mode === "own" ||
    isRequestedOwnProfile;

  const profileQuery =
    useProfile({
      userId:
        publicUserId,

      enabled:
        mode === "own" ||
        isRequestedOwnProfile ||
        Boolean(
          requestedUserId
        ),
    });

  const isAdmin =
    userHasAdminRole();

  const permissionsQuery =
    useQuery({
      queryKey: [
        "me",
        "permissions",
      ],

      queryFn:
        getMyPermissions,

      enabled:
        isOwnProfile &&
        !isAdmin,

      staleTime:
        5 * 60 * 1000,
    });

  const permissions =
    useMemo(
      () =>
        new Set(
          (
            permissionsQuery
              .data ?? []
          ).map(
            (permission) =>
              permission
                .trim()
                .toLowerCase()
          )
        ),

      [
        permissionsQuery
          .data,
      ]
    );

  const canEditProfile =
    isOwnProfile &&
    (
      isAdmin ||
      permissions.has(
        "profile:update"
      ) ||
      permissions.has(
        "profiles:update"
      )
    );

  const canReadUsers =
    isAdmin ||
    permissions.has(
      "user:read"
    ) ||
    permissions.has(
      "users:read"
    );

  const updateMutation =
    useMutation({
      mutationFn:
        updateMyProfile,

      onSuccess: (
        updatedProfile
      ) => {
        queryClient.setQueryData(
          profileKeys.me,
          updatedProfile
        );

        void queryClient.invalidateQueries({
          queryKey:
            profileKeys.all,
        });

        setEditVisible(false);
        setPhotoVisible(false);

        Alert.alert(
          "Perfil actualizado",
          "Los cambios se guardaron correctamente."
        );
      },

      onError: (
        error: any
      ) => {
        /*
         * Los modales muestran el error
         * específico. No cerramos.
         */
        console.error(
          "Error updating profile:",
          error
        );
      },
    });

  const deletePhotoMutation =
    useMutation({
      mutationFn:
        deleteMyProfilePhoto,

      onSuccess: (
        updatedProfile
      ) => {
        queryClient.setQueryData(
          profileKeys.me,
          updatedProfile
        );

        void queryClient.invalidateQueries({
          queryKey:
            profileKeys.all,
        });

        setPhotoVisible(false);

        Alert.alert(
          "Fotografía eliminada",
          "La foto de perfil fue eliminada."
        );
      },
    });

  if (
    mode === "public" &&
    !requestedUserId
  ) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          backgroundColor:
            theme.colors
              .surface
              .screen,
        }}
      >
        <AppCard
          style={{
            gap:
              theme.spacing.md,
          }}
        >
          <AppText
            variant="h3"
            align="center"
          >
            Perfil no disponible
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
            align="center"
          >
            No se recibió el identificador del usuario.
          </AppText>

          <AppButton
            label="Volver"
            onPress={() => {
              router.back();
            }}
          />
        </AppCard>
      </View>
    );
  }

  if (
    profileQuery.isLoading
  ) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          backgroundColor:
            theme.colors
              .surface
              .screen,
        }}
      >
        <Loader label="Cargando perfil..." />
      </View>
    );
  }

  if (
    profileQuery.isError ||
    !profileQuery.data
  ) {
    const error =
      profileQuery.error as any;

    const notConfigured =
      error?.status === 404;

    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          backgroundColor:
            theme.colors
              .surface
              .screen,
        }}
      >
        <AppCard
          style={{
            gap:
              theme.spacing.md,
          }}
        >
          <AppText
            variant="h3"
            align="center"
          >
            {notConfigured &&
            isOwnProfile
              ? "Perfil sin configurar"
              : "No se pudo cargar el perfil"}
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
            align="center"
          >
            {notConfigured &&
            isOwnProfile
              ? "Todavía no actualizaste la información de tu perfil."
              : error?.message ||
                "No fue posible obtener el perfil."}
          </AppText>

          <AppButton
            label="Reintentar"
            onPress={() => {
              void profileQuery.refetch();
            }}
          />

          {mode === "public" ? (
            <AppButton
              label="Volver"
              variant="ghost"
              appearance="outline"
              onPress={() => {
                router.back();
              }}
            />
          ) : null}
        </AppCard>
      </View>
    );
  }

  const profile =
    profileQuery.data;

  const fullName =
    getProfileFullName(
      profile
    );

  const photoUrl =
    resolveProfilePicture(
      HOST,
      profile.profilePicture
    );

  return (
    <View
      style={{
        flex: 1,

        backgroundColor:
          theme.colors
            .surface
            .screen,
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          gap:
            theme.spacing
              .sectionGap,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingTop:
            theme.spacing
              .screenPaddingVertical,

          paddingBottom:
            theme.spacing.x4l,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",

            gap:
              theme.spacing.sm,
          }}
        >
          {mode === "public" ? (
            <AppIconButton
              iconName="arrow-back"
              accessibilityLabel="Volver"
              onPress={() => {
                router.back();
              }}
            />
          ) : null}

          <View
            style={{
              flex: 1,
            }}
          >
            <ScreenHeader
              title={
                isOwnProfile
                  ? "Estudiante / Perfil"
                  : "Perfil"
              }
              description={
                isOwnProfile
                  ? "Gestiona tu información y tus amistades."
                  : "Información pública del usuario."
              }
            />
          </View>

          {isOwnProfile ? (
            <AppIconButton
              iconName="menu"
              accessibilityLabel="Abrir opciones de perfil"
              onPress={() => {
                setInternalMenuVisible(
                  true
                );
              }}
            />
          ) : null}
        </View>

        <ProfileSummaryCard
          profile={
            profile
          }
          baseUrl={HOST}
          isOwnProfile={
            isOwnProfile
          }
          showEmail={
            isOwnProfile
          }
          canEdit={
            canEditProfile
          }
          onEdit={
            canEditProfile
              ? () => {
                  setEditVisible(
                    true
                  );
                }
              : undefined
          }
          onPhotoPress={() => {
            setPhotoVisible(
              true
            );
          }}
        />

        {isOwnProfile &&
        !isAdmin &&
        !permissionsQuery.isLoading &&
        !canEditProfile ? (
          <AppCard variant="subtle">
            <AppText
              variant="bodySm"
              color="secondary"
              align="center"
            >
              No tienes el permiso profile:update para modificar este perfil.
            </AppText>
          </AppCard>
        ) : null}
      </ScrollView>

      <ProfileEditModal
        visible={
          editVisible
        }
        profile={
          profile
        }
        submitting={
          updateMutation.isPending
        }
        onClose={() => {
          if (
            !updateMutation.isPending
          ) {
            setEditVisible(
              false
            );
          }
        }}
        onSubmit={async (
          formData
        ) => {
          await updateMutation.mutateAsync(
            formData
          );
        }}
      />

      <ProfilePhotoModal
        visible={
          photoVisible
        }
        name={fullName}
        photoUrl={
          photoUrl
        }
        canManage={
          canEditProfile
        }
        submitting={
          updateMutation.isPending ||
          deletePhotoMutation.isPending
        }
        onClose={() => {
          if (
            !updateMutation.isPending &&
            !deletePhotoMutation.isPending
          ) {
            setPhotoVisible(
              false
            );
          }
        }}
        onUpload={async (
          formData
        ) => {
          await updateMutation.mutateAsync(
            formData
          );
        }}
        onDelete={async () => {
          await deletePhotoMutation.mutateAsync();
        }}
      />

      <ProfileInternalMenuModal
        visible={
          internalMenuVisible
        }
        canEditProfile={
          canEditProfile
        }
        canReadUsers={
          canReadUsers
        }
        onClose={() => {
          setInternalMenuVisible(
            false
          );
        }}
      />
    </View>
  );
}
