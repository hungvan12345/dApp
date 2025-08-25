import React from "react";
import {TouchableOpacity, View} from "react-native";
import {styles} from "../styles";
import {Images} from "@/src/assests";
import Text from "@/src/components/Text";
import FastImage from "react-native-fast-image";

const RoomList = ({setShowBotModal, bot}: any) => {
  //  const { t } = useTranslation();
  return (
    <View style={{flexDirection: "row"}}>
      <View>
        <TouchableOpacity style={styles.roomIcon} onPress={setShowBotModal}>
          <FastImage source={Images.circle} style={{width: 80, height: 80}} />
          <View style={styles.signalContainer}>
            <FastImage
              source={Images.signal}
              style={[styles.avatar, {width: 65, height: 65}]}
            />
          </View>
          <Text style={styles.roomText}>Channel</Text>
        </TouchableOpacity>
        <View
          style={{
            backgroundColor: "red",
            position: "absolute",
            padding: 4,
            width: 24,
            height: 24,
            top: 10,
            right: 10,
            borderRadius: 40,
            justifyContent: "center",
            alignItems: "center",
          }}>
          <Text style={{color: "#fff"}}>{"2"}</Text>
        </View>
      </View>
      <View style={[styles.roomsContainer]}>
        <TouchableOpacity style={styles.roomIcon}>
          <FastImage source={Images.circle} style={{width: 80, height: 80}} />
          <View style={styles.signalContainer}>
            <FastImage
              source={{uri: bot?.avatar || bot?.thumbnail}}
              style={styles.avatar}
            />
          </View>
          <Text numberOfLines={1} style={styles.roomText}>
            {bot?.name}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default RoomList;
