import React from "react";
import {View, StyleSheet} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Feather from "react-native-vector-icons/Feather";
import Text from "@/src/components/Text";
interface CustomToastProps {
  text1: string;
}

export const CustomToast = ({text1}: CustomToastProps) => {
 
  return (
    <View style={styles.container}>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={["#13A0C8", "#47C3E6", "#32BAE0", "#1594B8", "#13A0C8"]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.gradient}>
          <View
            className="flex-row justify-center items-center"
            style={{
              padding: 12,
            }}>
            <Feather
              name={"alert-circle"}
              size={24}
              color={"#fff"}
              style={styles.icon}
            />
            <Text numberOfLines={2} ellipsizeMode="tail" style={styles.text}>
              {text1}
            </Text>
          </View>
        </LinearGradient>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  wrapper: {
    backgroundColor: "#47C3E6",
  },
  gradient: {
    flexDirection: "row",
    alignItems: "center",

    // shadowColor: "#000000",
    // shadowOffset: { width: 0, height: 0 },
    // shadowOpacity: 0.2,
    // shadowRadius: 20,
    // elevation: 5,
    // borderWidth: 2,
    // borderColor: "#24E6F3",
    // opacity: 0.9,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    flex: 1,
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
});
