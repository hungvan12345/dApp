import {TaskStatus} from "@/src/constants/enum";
import React from "react";
import {
  View,
  Modal,
  TouchableOpacity,
  Image,
  GestureResponderEvent,
  Pressable,
  Platform,
  Dimensions,
} from "react-native";
import Text from "@/src/components/Text";
import {LinearGradient} from "react-native-linear-gradient";
import Icon from "react-native-vector-icons/AntDesign";
import {useTranslation} from "react-i18next";
type Props = {
  visible: boolean;
  onClose: (event: GestureResponderEvent) => void;
  onActionPress: () => void;
  title: string;
  description: string;
  icon: any;
  actionText: string;
  status: TaskStatus;
  pointsReward: string;
};

const MissionModal = ({
  visible,
  onClose,
  onActionPress,
  title,
  pointsReward,
  description,
  icon,
  actionText,
  status,
}: Props) => {
  const {t} = useTranslation();
  const renderActionButton = (
    status: TaskStatus,
    actionText: string,
    onActionPress: (event: GestureResponderEvent) => void,
  ) => {
    switch (status) {
      case TaskStatus.OPEN:
        return (
          <TouchableOpacity
            style={{
              backgroundColor: "#B7F8FF",
              paddingHorizontal: 40,
              paddingVertical: 12,
              borderRadius: 40,
            }}
            onPress={onActionPress}>
            <Text style={{color: "#005387", fontWeight: "600"}}>
              {t("missions.action_btn.start")}
            </Text>
          </TouchableOpacity>
        );
      case TaskStatus.CLAIM:
        return (
          <TouchableOpacity style={{overflow: "hidden", borderRadius: 16}}>
            <LinearGradient
              colors={["#9CFF8F", "#92FDB9", "#83FEE4"]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={{borderRadius: 16}}>
              <Pressable
                style={{
                  paddingHorizontal: 40,
                  paddingVertical: 12,
                  borderRadius: 9999,
                }}
                onPress={onActionPress}>
                <Text
                  style={{
                    color: "#00481F",
                    fontWeight: "600",
                  }}>
                  {t("missions.action_btn.claim")}
                </Text>
              </Pressable>
            </LinearGradient>
          </TouchableOpacity>
        );
      case TaskStatus.PENDING:
        return (
          <Pressable
            onPress={onActionPress}
            style={{
              backgroundColor: "#FCD34D",
              paddingHorizontal: 40,
              paddingVertical: 12,
              borderRadius: 9999,
            }}>
            <Text style={{color: "#684600", fontWeight: "600"}}>
              {t("missions.action_btn.pending")}
            </Text>
          </Pressable>
        );
      case TaskStatus.COMPLETED:
        return (
          <Pressable
            onPress={onActionPress}
            style={{
              backgroundColor: "rgba(22, 39, 54, 0.6)",
              paddingHorizontal: 20,
              paddingVertical: 8,
              borderRadius: 9999,
            }}>
            <Text style={{color: "#fff", fontWeight: "600"}}>
              {t("missions.action_btn.completed")}
            </Text>
          </Pressable>
        );
      default:
        return null;
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          paddingHorizontal: 24,
        }}>
        <LinearGradient
          colors={["#13A0C8", "#47C3E6", "#32BAE0", "#1594B8", "#13A0C8"]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={{
            borderRadius: 12,
            backgroundColor: "#47C3E6",
            shadowColor: "#000000",
            shadowOffset: {width: 0, height: 0},
            shadowOpacity: 0.2,
            shadowRadius: 20,
            elevation: 5,
            borderWidth: Platform.OS==='android'?2:1,
            borderColor: "#24E6F3",
            opacity: 0.9,
          }}>
          <View
            style={{
              justifyContent: "flex-end",
              alignItems: "flex-end",
              paddingHorizontal: 12,
              paddingTop: 8,
            }}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Icon name="closesquare" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          <View
            style={{
           
              paddingHorizontal: 16,
              paddingBottom:16,
              width: "100%",
              alignItems: "center",
              position: "relative",
              // backgroundColor:'blue'
            }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                textAlign: "center",
                color: "#fff",
              }}>
              {title}
            </Text>
            <LinearGradient
              colors={["transparent", "#fff", "transparent"]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={{
                width: Dimensions.get("screen").width * 0.8,
                height: 1,
                marginVertical: 16,
                backgroundColor: "transparent",
              }}
            />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 12,
                paddingVertical: 6,
                marginVertical:8,
                borderRadius: 12,
                backgroundColor: "rgba(22, 39, 54, 0.6)",
                
              }}>
              <Image
                source={icon}
                style={{width: 40, height: 40}}
                resizeMode="contain"
              />
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "bold",
                  marginLeft: 8,
                }}>
                {"+" + pointsReward}
              </Text>
            </View>
            <Text
              style={{
                marginHorizontal: 30,
                textAlign: "center",
                fontSize: 14,
                fontWeight: "bold",
                color: "#fff",
                marginVertical: 16,
              }}>
              {description}
            </Text>
            {renderActionButton(status, actionText, onActionPress)}
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
};

export default MissionModal;
