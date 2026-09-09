export interface GroupProfile {
  profilePicture?: string;
}

export interface GroupMember {
  _id: string;
  username: string;

  email?: string;

  profile?: GroupProfile;
  profilePicture?: string;
}

export type GroupUserReference =
  | string
  | GroupMember;

export interface Group {
  _id: string;

  name: string;
  description?: string;

  createdBy?: GroupUserReference;

  admins?: GroupUserReference[];
  members?: GroupUserReference[];

  createdAt?: string;
  updatedAt?: string;
}

export function getGroupUserId(
  value?: GroupUserReference | null
): string {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  return String(value._id ?? "");
}

export function getGroupCreatorId(
  group?: Group | null
): string {
  return getGroupUserId(
    group?.createdBy
  );
}

export function getGroupAdminIds(
  group?: Group | null
): string[] {
  return (
    group?.admins ?? []
  )
    .map(getGroupUserId)
    .filter(Boolean);
}

export function isGroupCreator(
  group: Group | null | undefined,
  userId: string
): boolean {
  if (!userId) {
    return false;
  }

  return (
    getGroupCreatorId(group) ===
    userId
  );
}

export function isGroupAdmin(
  group: Group | null | undefined,
  userId: string
): boolean {
  if (!userId) {
    return false;
  }

  return getGroupAdminIds(
    group
  ).includes(userId);
}

export function getGroupMemberPicture(
  member?: GroupMember | null
): string | undefined {
  return (
    member?.profilePicture ||
    member?.profile
      ?.profilePicture
  );
}
