import React, { useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
} from "react-native";

import {Dimensions} from "react-native";
import {useNavigation} from "@react-navigation/native";
import FastImage from "react-native-fast-image";
import {Images} from "@/src/assests";

const {width} = Dimensions.get("window"); // Get the screen width
const Utility = ({
  handleWateringCanClick,
}: {
  handleWateringCanClick: () => void;
}) => {
  const navigation = useNavigation<any>();

  const onHandleGoToLeaderBoard = () => {
    navigation.navigate("HomeStack", {
      screen: "leaderboard",
    });
  };
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.9, // nhấn xuống
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1.05, // bật lên một chút
      friction: 3,
      tension: 100,
      useNativeDriver: true,
    }).start(() => {
      // sau khi animation kết thúc thì trở về scale 1
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    });
  };

  const handlePress = () => {
    handleWateringCanClick?.();
  };
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onHandleGoToLeaderBoard}
        style={{width: width * 0.4}}>
        <FastImage
          source={Images.leaderBoard}
          style={{height: 100, width: "100%"}}
        />
      </TouchableOpacity>
      <TouchableWithoutFeedback
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}>
        <Animated.View style={{transform: [{scale}], width: width * 0.4}}>
          <FastImage
            source={Images.feed}
            style={{height: 100, width: "100%"}}
          />
        </Animated.View>
      </TouchableWithoutFeedback>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    paddingHorizontal: 6,
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  text: {
    fontSize: 20,
    color: "#333",
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  bottomButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: "#f2f2f2",
  },
});

export default Utility;
