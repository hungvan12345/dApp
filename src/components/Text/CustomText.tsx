import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';

type Weight = 'regular' | 'bold' | 'semiBold';

interface CustomTextProps extends RNTextProps {
  weight?: Weight;
}

const fontMap: Record<Weight, string> = {
  regular: 'Montserrat-Regular',
  bold: 'Montserrat-Bold',
  semiBold: 'Montserrat-SemiBold',
};

export function Text({ weight = 'regular', style, ...props }: CustomTextProps) {
  const fontFamily = fontMap[weight] ?? fontMap.regular;

  return (
    <RNText
      {...props}
      allowFontScaling={false}
      style={[{ fontFamily }, style]}
    />
  );
}
