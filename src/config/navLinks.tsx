import React from "react";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  NavLink,
} from "../ui/shared/organisms/header/header.types";

type IconProps = {
  size?: number;
  color?: string;
};

const HomeIcon = ({
  size = 18,
  color = "#000",
}: IconProps) => (
  <MaterialIcons
    name="home"
    size={size}
    color={color}
  />
);

const PublicationsIcon = ({
  size = 18,
  color = "#000",
}: IconProps) => (
  <MaterialIcons
    name="article"
    size={size}
    color={color}
  />
);

const LearningIcon = ({
  size = 18,
  color = "#000",
}: IconProps) => (
  <MaterialIcons
    name="school"
    size={size}
    color={color}
  />
);
const ProfileIcon = ({
  size = 18,
  color = "#000",
}) => (
  <MaterialIcons
    name="person"
    size={size}
    color={color}
  />
);

const MessagesIcon = ({
  size = 18,
  color = "#000",
}) => (
  <MaterialIcons
    name="chat"
    size={size}
    color={color}
  />
);
const StreamIcon = ({
  size = 18,
  color = "#000",
}) => (
  <MaterialIcons
    name="chat"
    size={size}
    color={color}
  />
);

export const navLinks: NavLink[] = [
  {
    label: "Inicio",
    to: "/(main)/publica",
    icon: HomeIcon,
  },

  {
    label: "Publicaciones",
    to: "/(publications)",
    icon: PublicationsIcon,
  },

  {
    label: "Carreras / Planes",
    to: "/(learning)/plans",
    icon: LearningIcon,
  },
  {
  label: "Perfil",
  to: "/(profile)",
  icon: ProfileIcon,
},
{
  label: "Mensajería",
  to: "/(messages)",
  module: "message",
  icon: MessagesIcon,
},
{
  label: "Streams",
  to: "/(stream)",
  module: "stream",
  icon: StreamIcon,
}
];
