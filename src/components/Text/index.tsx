import { fontFamily } from "@/src/constants/font";
import React from "react";
import {
  Text as RNText,
  TextProps as RNTextProps,
  StyleSheet,
} from "react-native";

interface TextProps extends RNTextProps {
  children: React.ReactNode;
  style?: RNTextProps["style"];
}

const Text: React.FC<TextProps> = ({ children, style, ...props }) => {
  // Flatten the style to extract fontWeight
  const flattenedStyle = StyleSheet.flatten(style) || {};
  const { fontWeight } = flattenedStyle;

  // Determine the appropriate fontFamily based on fontWeight
  let appliedFontFamily = fontFamily.regular;
  if (fontWeight === "bold" || fontWeight === "700") {
    appliedFontFamily = fontFamily.bold;
  } else if (fontWeight === "500" || fontWeight === "600") {
    appliedFontFamily = fontFamily.medium;
  }

  return (
    <RNText allowFontScaling={false} style={[{ fontFamily: appliedFontFamily }, style]} {...props}>
      {children}
    </RNText>
  );
};

export default Text;
