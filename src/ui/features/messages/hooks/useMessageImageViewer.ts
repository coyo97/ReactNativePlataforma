import {
  useState,
} from "react";

export function useMessageImageViewer() {
  const [
    imageUri,
    setImageUri,
  ] =
    useState<string | null>(
      null
    );

  const openImage = (
    uri: string
  ) => {
    setImageUri(uri);
  };

  const closeImage =
    () => {
      setImageUri(null);
    };

  return {
    imageUri,

    visible:
      Boolean(imageUri),

    openImage,
    closeImage,
  };
}
