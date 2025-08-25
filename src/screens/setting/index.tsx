// import React from "react";
// import {View, Text, Pressable} from "react-native";
// import {useDispatch, useSelector} from "react-redux";
// import {RootState} from "@/src/store";
// import {addScore} from "@/src/store/slices/gameSlice";
// import {clearToken} from "@/src/services/tokenManager";
// import {setIsLoggedIn} from "@/src/store/slices/authSlice";

// const SettingScreen = () => {
//   const dispatch = useDispatch();
//   const score = useSelector((state: RootState) => state.game.score);
//   return (
//     <View className="flex-1 justify-center items-center bg-stone-500">
//       <Text className="text-3xl font-bold mb-4 text-primary">
//         Score: {score}
//       </Text>

//       <Pressable
//         onPress={() => dispatch(addScore(10))}
//         className="bg-amber-800 px-6 py-3 rounded-full mb-3">
//         <Text className="text-white text-lg">+10 điểm</Text>
//       </Pressable>

//       <Pressable
//         onPress={() => {
//           // dispatch(resetGame());
//           clearToken();
//           dispatch(setIsLoggedIn(false));
//         }}
//         className="bg-primary px-6 py-3 rounded-full">
//         <Text className="text-white text-lg">Reset game</Text>
//       </Pressable>
//     </View>
//   );
// };

// export default SettingScreen;
import {Images} from "@/src/assests";
import {SETTING_ROUTES} from "@/src/navigation/routes";
import {useNavigation} from "@react-navigation/native";
import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import {
  View,
  Pressable,
  Switch,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import Text from "@/src/components/Text";
import FastImage from "react-native-fast-image";
import {useDispatch} from "react-redux";
import Modal from "react-native-modal";
import {setIsLoggedIn} from "@/src/store/slices/authSlice";
import {clearToken} from "@/src/services/tokenManager";
import {
  getSoundState,
  loadSoundState,
  setSoundState,
} from "@/src/components/Sound/soundManager";
import {useAppSelector} from "@/src/hooks/useAppSelector";
import {setIsSound} from "@/src/store/slices/settingSlice";
import { api } from "@/src/services/api";
const SettingsScreen = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const isSound = useAppSelector(state => state.setting.isSound);

  const [isSoundOn, setIsSoundOn] = React.useState(isSound);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

  const handleLogout = () => {
    setIsConfirmDialogOpen(false);
    clearToken();
    dispatch(setIsLoggedIn(false));
    dispatch(api.util.resetApiState());
  };

  const toggleSound = (value: boolean) => {
    setIsSoundOn(value);
    setSoundState(value);
    dispatch(setIsSound(value));
  };

  React.useEffect(() => {
    const loadSoundPreference = async () => {
      loadSoundState();
      const isSound = getSoundState();
      setIsSoundOn(isSound);
    };
    loadSoundPreference();
  }, []);
  const ConfirmDialog = () => (
    <View>
      <Modal
        isVisible={isConfirmDialogOpen}
        onBackdropPress={() => setIsConfirmDialogOpen(false)}
        backdropOpacity={0.5}
        animationIn="fadeIn"
        animationOut="fadeOut">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{t("confirm")}</Text>
          <Text style={styles.modalDescription}>{t("confirm_text")}</Text>
          <View style={styles.modalButtonContainer}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setIsConfirmDialogOpen(false)}>
              <Text style={styles.cancelButtonText}>
                {t("settings.delete.popup.cancel")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.confirmButton]}
              onPress={handleLogout}>
              <Text style={styles.confirmButtonText}>{t("logout")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
  return (
    <View style={{flex: 1, padding: 20, marginTop: 50}}>
      <View style={{alignItems: "center", marginBottom: 20}}>
        <Text
          style={{
            color: "white",
            fontSize: 24,
            fontWeight: "bold",
            marginBottom: 10,
          }}>
          {t("settings.title")}
        </Text>
      </View>

      {/* Language Setting */}
      <Pressable
        onPress={() => {
          // navigation.navigate(SETTING_ROUTES.LANGUAGES as never);
          navigation.push(SETTING_ROUTES.SETTING_STACK, { screen: SETTING_ROUTES.LANGUAGES });
        }}
        style={{
          backgroundColor: "rgba(5, 162, 198, 0.8)",
          borderColor: "rgba(58, 104, 176, 0.7)",
          borderWidth: 1,
          borderRadius: 16,
          padding: 16,
          marginBottom: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
        <View style={{flexDirection: "row", alignItems: "center"}}>
          <FastImage
            source={Images.translate}
            style={{width: 40, height: 40, marginRight: 12}}
          />
          <View>
            <Text style={{color: "white", fontWeight: "bold"}}>
              {t("settings.language.title")}
            </Text>
            {/* <Text style={{color: "#D0F2FF"}}>English</Text> */}
          </View>
        </View>
        <FastImage
          source={Images.arrow_right}
          style={{width: 24, height: 24, marginRight: 12}}
        />
      </Pressable>

      {/* Sound Toggle */}
      <View
        style={{
          backgroundColor: "rgba(5, 162, 198, 0.8)",
          borderColor: "rgba(58, 104, 176, 0.7)",
          borderWidth: 1,
          borderRadius: 16,
          padding: 16,
          marginBottom: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
        <View style={{flexDirection: "row", alignItems: "center"}}>
          <FastImage
            source={Images.sound}
            style={{width: 40, height: 40, marginRight: 12}}
          />
          <Text style={{color: "white", fontWeight: "bold"}}>
            {t("settings.sound")}
          </Text>
        </View>
        <Switch
          value={isSoundOn}
          onValueChange={toggleSound}
          trackColor={{false: "#999", true: "#00ECFF"}}
          thumbColor="#fff"
        />
      </View>

      {/* Terms and Policy */}
      <Pressable
        onPress={() => {
          // navigation.navigate(SETTING_ROUTES.TERMS_POLICY as never);
          navigation.push(SETTING_ROUTES.SETTING_STACK, { screen: SETTING_ROUTES.TERMS_POLICY });
        }}
        style={{
          backgroundColor: "rgba(5, 162, 198, 0.8)",
          borderColor: "rgba(58, 104, 176, 0.7)",
          borderWidth: 1,
          borderRadius: 16,
          padding: 16,
          marginBottom: 12,
          flexDirection: "row",
          alignItems: "center",
        }}>
        <FastImage
          source={Images.policy}
          style={{width: 40, height: 40, marginRight: 12}}
        />
        <Text style={{color: "white", fontWeight: "bold"}}>
          {t("settings.terms")}
        </Text>
      </Pressable>

      {/* Delete Account */}
      <Pressable
        onPress={() => {
          setIsConfirmDialogOpen(true);
        }}
        style={{
          borderRadius: 16,
          padding: 16,
          marginTop: 12,
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "rgba(255, 0, 0, 0.8)",
        }}>
        <FastImage
          source={Images.trash}
          style={{width: 40, height: 40, marginRight: 12}}
        />
        <Text style={{color: "white", fontWeight: "bold"}}>{t("logout")}</Text>
      </Pressable>
      <ConfirmDialog />
    </View>
  );
};

export default SettingsScreen;
const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 16,
    color: "#666666",
    marginBottom: 24,
  },
  modalButtonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  modalButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: "#EEEEEE",
  },
  confirmButton: {
    backgroundColor: "#F44336",
  },
  cancelButtonText: {
    color: "#333333",
    fontWeight: "600",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
