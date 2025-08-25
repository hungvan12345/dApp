import React from "react";
import { TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";

export default function HeaderBack() {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      onPress={() => {
        if (navigation.canGoBack()) {
          navigation.goBack();
        }
      }}
      style={{ paddingLeft: 16 }}
    >
      <Icon name="chevron-back" size={24} color="#fff" />
    </TouchableOpacity>
  );
}
