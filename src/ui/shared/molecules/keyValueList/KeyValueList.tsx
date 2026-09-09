import React, {
  type ReactNode,
} from "react";

import {
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../atoms";

export type KeyValueListItem = {
  key?: string;

  label: string;
  value: ReactNode;
};

type KeyValueListProps = {
  items: KeyValueListItem[];

  showDividers?: boolean;

  style?: StyleProp<ViewStyle>;
};

export default function KeyValueList({
  items,

  showDividers = true,

  style,
}: KeyValueListProps) {
  const { theme } =
    useAppTheme();

  return (
    <View
      style={[
        {
          width: "100%",
        },

        style,
      ]}
    >
      {items.map(
        (
          item,
          index
        ) => {
          const isLast =
            index ===
            items.length - 1;

          return (
            <View
              key={
                item.key ||
                `${item.label}-${index}`
              }
              style={{
                flexDirection: "row",

                alignItems: "center",
                justifyContent:
                  "space-between",

                gap:
                  theme.spacing.md,

                paddingVertical:
                  theme.spacing.sm,

                borderBottomWidth:
                  showDividers &&
                  !isLast
                    ? 1
                    : 0,

                borderBottomColor:
                  theme.colors.divider,
              }}
            >
              <AppText
                variant="bodySm"
                color="secondary"
                style={{
                  flex: 1,
                }}
              >
                {item.label}
              </AppText>

              {typeof item.value ===
                "string" ||
              typeof item.value ===
                "number" ? (
                <AppText
                  variant="labelSm"
                  align="right"
                  style={{
                    flexShrink: 1,
                  }}
                >
                  {item.value}
                </AppText>
              ) : (
                item.value
              )}
            </View>
          );
        }
      )}
    </View>
  );
}
