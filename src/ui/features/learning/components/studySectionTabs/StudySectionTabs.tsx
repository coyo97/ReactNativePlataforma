import React from "react";

import {
  SegmentedControl,
} from "../../../shared/molecules";

export type StudySection =
  | "careers"
  | "games";

type StudySectionTabsProps = {
  value: StudySection;

  onChange: (
    value: StudySection
  ) => void;
};

export default function StudySectionTabs({
  value,
  onChange,
}: StudySectionTabsProps) {
  return (
    <SegmentedControl
      value={value}
      onChange={(nextValue) => {
        onChange(
          nextValue as StudySection
        );
      }}
      options={[
        {
          label: "Mis carreras",
          value: "careers",
        },
        {
          label: "Jugar",
          value: "games",
        },
      ]}
    />
  );
}
