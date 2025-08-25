// components/BaseImage.tsx
import React from 'react';
import { Image, ImageSourcePropType, StyleProp, ImageStyle } from 'react-native';

interface BaseImageProps {
  source: ImageSourcePropType;
  width: number;
  height: number;
  style?: StyleProp<ImageStyle>;
}

const BaseImage: React.FC<BaseImageProps> = ({ source, width, height, style }) => {
  return <Image source={source} style={[{ width, height }, style]} resizeMode="contain" />;
};

export default BaseImage;
