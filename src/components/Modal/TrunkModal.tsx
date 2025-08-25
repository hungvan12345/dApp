import {Images} from "@/src/assests";
import {LinearGradient} from "react-native-linear-gradient";
import React, {useState} from "react";
import Text from "@/src/components/Text";
import Icon from "react-native-vector-icons/AntDesign";
import {
  View,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  Pressable,
  Modal,
} from "react-native";
import ShareRewardModal from "./ShareModal";
import {LotteryItem} from "@/src/services/type";
import {useTranslation} from "react-i18next";

type Props = {
  visible: boolean;
  onClose: () => void;
  data: LotteryItem[];
};

const TrunkModal = ({visible, onClose, data}: Props) => {
  const {t} = useTranslation();
  const [shareVisible, setShareVisible] = useState(false);
  const [rewardId, setRewardId] = useState(null);
  const [rewardValue, setRewardValue] = useState("");

  const renderItem = ({item}: {item: LotteryItem}) => (
    <LinearGradient
      colors={
        item.status!=="Expired"
          ? ["#13A0C8", "#47C3E6", "#32BAE0", "#1594B8", "#13A0C8"]
          : ["gray", "gray"]
      }
      start={{x: 1, y: 0}}
      end={{x: 1, y: 1}}
      style={[styles.item, item.status==="Expired" && {opacity: 0.5}, {}]}>
      <Pressable
        style={[styles.pressable, {}]}
        onPress={() => {
          console.log(
            item?.gameLeaderboardPrize?.amountAwarded ||
              item.lotteryPrize?.amountAwarded,
          );
          setShareVisible(true);
          setRewardId(item._id);
          setRewardValue(
            item?.gameLeaderboardPrize?.amountAwarded ||
              item.lotteryPrize?.amountAwarded,
          );
        }}
        disabled={item.status==="Expired"}>
        {item?.lotteryPrize?.cryptoCurrency == "JFOX" ? (
          <View style={{justifyContent: "center", alignItems: "center"}}>
            <Image source={Images.coin} style={styles.icon} />
            <Text style={styles.amount}>
              {item.lotteryPrize?.amountAwarded} Coins
            </Text>
          </View>
        ) : (
          <View style={{justifyContent: "center", alignItems: "center"}}>
            <Image source={Images.usdt} style={styles.icon} />
            <Text style={styles.amount}>
              {item.lotteryPrize?.amountAwarded ||
                item?.gameLeaderboardPrize?.amountAwarded}{" "}
              USDT
            </Text>
          </View>
        )}

        <Text style={styles.expiry}>Expires dans 2 jours</Text>
      </Pressable>
    </LinearGradient>
  );
  console.log('data1223===', data);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      style={{height: 300}}>
      <View style={styles.overlay}>
        <LinearGradient
          colors={["#13A0C8", "#47C3E6", "#32BAE0", "#47C3E6", "#13A0C8"]}
          start={{x: 0, y: 1}}
          end={{x: 0, y: 0}}
          style={styles.modal}>
          <Text style={styles.title}>{t("reward")}</Text>

          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Icon name="closesquare" size={24} color="#fff" />
          </TouchableOpacity>

          <FlatList
            data={data?.filter(o=>o.lotteryPrize?.cryptoCurrency !=="JFOX")}
            keyExtractor={item => item._id}
            showsVerticalScrollIndicator={false}
            numColumns={2}
            style={{maxHeight: 500, minHeight: 160}}
            ListEmptyComponent={() => (
              <View style={{marginTop:40}}>
                <Text>{t("no_reward")}</Text>
              </View>
            )}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={styles.columnWrapper}
            renderItem={renderItem}
          />
        </LinearGradient>
      </View>

      <ShareRewardModal
        visible={shareVisible}
        id={rewardId}
        value={rewardValue}
        onClose={() => setShareVisible(false)}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    // maxHeight:500
  },
  modal: {
    backgroundColor: "#47C3E6",
    borderRadius: 20,
    width: "100%",
    borderWidth: 2,
    borderColor: "#24E6F3",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.2,
    shadowRadius: 20,

    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 24,
    color: "#fff",
  },
  closeBtn: {
    position: "absolute",
    top: 10,
    right: 15,
  },
  closeText: {
    fontWeight: "bold",
    color: "#fff",
    fontSize: 20,
  },
  listContent: {
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  columnWrapper: {
    justifyContent: "space-between",
    gap: 10,
  },
  item: {
    borderRadius: 10,
    marginBottom: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  pressable: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  icon: {
    width: 50,
    height: 50,
    marginBottom: 10,
  },
  amount: {
    fontWeight: "bold",
    marginBottom: 5,
    color: "#fff",
  },
  expiry: {
    fontSize: 12,
    color: "#fff",
  },
});

export default TrunkModal;
