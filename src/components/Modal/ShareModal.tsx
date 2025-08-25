import {Images} from "@/src/assests";
import {LinearGradient} from "react-native-linear-gradient";
import React, {useRef} from "react";
import ViewShot from "react-native-view-shot";
import Icon from "react-native-vector-icons/AntDesign";
import {View, Modal, TouchableOpacity, Image, StyleSheet} from "react-native";
import Text from "@/src/components/Text";
import {useAppSelector} from "@/src/hooks/useAppSelector";
import {useUploadMutation} from "@/src/services/upload.api";
import {useSharePrizeMutation} from "@/src/services/lottery.api";
import { showToast} from "../Toast/toast";
import {useTranslation} from "react-i18next";
// import { scaleFontSize } from "@/src/utils/scaleFontSize";
// import Icon from "@expo/vector-icons/Ionicons";
const ShareRewardModal = ({
  visible,
  onClose,
  id,
  value,
}: {
  visible: boolean;
  onClose: () => void;
  id: string;
  value: any;
}) => {
  const {t} = useTranslation();
  const user = useAppSelector(state => state.auth.user);
  const viewShotRef = useRef<any>(null);
  const [upload] = useUploadMutation();
  const [shareSocial] = useSharePrizeMutation();
  const formData = new FormData();
  const handleShareSocial = async (socialType: string) => {
    const uri = await viewShotRef.current.capture();
    const imageFile = {
      uri: uri,
      type: "image/png",
      name: "screenshot",
      fieldname: "file",
    };
    formData.append("file", imageFile);
    if (socialType) {
      try {
        const response: any = await upload(formData);
        if (response) {
          shareSocial({
            transactionId: id,
            socialType: socialType,
            imageUrl: response?.data.data.url,
          }).then(res => {
            console.log('res===',res);
            if (res?.error?.data?.message) {
              showToast(res.error.data.message);
            } else if (res?.data?.success) {
              showToast(t("share_success"));
            }
            onClose();
          });
        }
        // console.log("Upload successful:", response);
        // const score = 1;
        // const code = user?.referralCode||'';
        // const imageUrl = response?.data.url;
        // const shareText = `🎉 Tôi vừa nhận được ${score} USDT trên Lottery JFox! Hãy nhập mã mời ${code} \n${imageUrl}`;
        // const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        //   shareText
        // )}`;

        // Linking.openURL(tweetUrl);
      } catch (error) {
        console.log("Upload failed:", error);
      }
    }
  };
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <LinearGradient
          colors={["#13A0C8", "#47C3E6", "#32BAE0", "#47C3E6", "#13A0C8"]}
          start={{x: 0, y: 1}}
          end={{x: 0, y: 0}}
          style={styles.modal}>
          <View
            style={{
              padding: 20,
              justifyContent: "center",
              alignItems: "center",
            }}>
            <Text style={styles.header}>{t("share_to_claim")}</Text>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Icon name="closesquare" size={24} color="#fff" />
            </TouchableOpacity>
            <ViewShot ref={viewShotRef} options={{format: "png", quality: 1}}>
              <LinearGradient
                colors={["#13A0C8", "#47C3E6", "#32BAE0", "#47C3E6", "#13A0C8"]}
                start={{x: 0, y: 1}}
                end={{x: 0, y: 0}}
                style={styles.card}>
                <View style={{alignItems: "center", marginLeft: 24}}>
                  <Image
                    source={Images.jf}
                    style={{
                      width: 120,
                      height: 60,
                      marginTop: 12,
                    }}
                    resizeMode="contain"
                  />
                  <Text style={{fontSize: 7, color: "#fff"}}>
                    {"Available on Web & Telegram Mini App "}
                  </Text>
                  <Image
                    source={Images.mission_fox}
                    style={styles.catImg}
                    resizeMode="contain"
                  />
                </View>
                <View style={styles.rewardInfo}>
                  <Image source={Images.usdt} style={styles.tokenIcon} />
                  <Text style={styles.usdtText}>{value} USDT</Text>
                  <Text style={styles.refLabel}>{t("referral_code")}</Text>
                  <Text style={styles.refCode}>{user?.referralCode}</Text>
                </View>
              </LinearGradient>
            </ViewShot>

            <Text style={styles.shareTitle}>{t("share_on_social")}</Text>
            <Text style={styles.warning}>{t("warning_connect_social")}</Text>

            <View style={styles.socialIcons}>
              <TouchableOpacity
                style={[styles.iconButton]}
                disabled={
                  user.socials && !user.socials.some(o => o?.socialType === "x")
                }
                onPress={() => handleShareSocial("x")}>
                <Image
                  source={Images.logo_x}
                  style={[
                    styles.socialIcon,
                    {
                      opacity:
                        user.socials &&
                        !user.socials.some(o => o.socialType === "x")
                          ? 0.5
                          : 1,
                    },
                  ]}
                />
              </TouchableOpacity>
              <TouchableOpacity
              style={styles.iconButton}
              disabled={
                user.socials && !user.socials.some(o => o?.socialType === "instagram")
              }
              onPress={() => handleShareSocial("instagram")}
            >
              <Image
                source={{
                  uri: "https://cdn-icons-png.flaticon.com/512/174/174855.png",
                }}
                style={[styles.socialIcon,{
                  opacity:
                    user.socials &&
                    !user.socials.some(o => o.socialType === "instagram")
                      ? 0.5
                      : 1,
                },]}
              />
            </TouchableOpacity>
            </View>

            {/* <TouchableOpacity style={styles.backBtn} onPress={onClose}>
            <Text style={styles.backBtnText}>Back to Profile</Text>
          </TouchableOpacity> */}
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#47C3E6",
    borderRadius: 20,
    width: "100%",
    borderWidth: 2,
    borderColor: "#24E6F3",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
  },
  header: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "bold",
    marginBottom: 10,
  },
  closeBtn: {
    position: "absolute",
    top: 10,
    right: 15,
  },
  closeText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#40d5ff",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#24E6F3",
    shadowColor: "#000",
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
  },
  catImg: {
    width: 160,
    height: 160,
  },
  rewardInfo: {
    flex: 1,
    alignItems: "center",
  },
  tokenIcon: {
    width: 100,
    height: 100,
    marginBottom: 6,
  },
  usdtText: {
    fontWeight: "bold",
    fontSize: 20,
    color: "#fff",
  },
  refLabel: {
    color: "#fff",
    fontSize: 20,
    marginTop: 5,
  },
  refCode: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  shareTitle: {
    fontWeight: "bold",
    fontSize: 20,
    color: "#fff",
    marginBottom: 12,
  },
  warning: {
    fontSize: 12,
    color: "yellow",
    textAlign: "center",
    marginBottom: 10,
    marginHorizontal: 20,
  },
  socialIcons: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 15,
  },
  iconButton: {
    // backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
  },
  socialIcon: {
    width: 40,
    height: 40,
  },
  backBtn: {
    backgroundColor: "#baff64",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  backBtnText: {
    color: "#000",
    fontWeight: "bold",
  },
});

export default ShareRewardModal;
