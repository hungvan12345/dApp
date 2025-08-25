import React, {useState} from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
} from "react-native";
import Text from "@/src/components/Text";
import Icon from "react-native-vector-icons/AntDesign";
import {GameEnum} from "@/src/constants/enum";
import {LeaderBoard, Prize} from "@/src/services/type";
import {LinearGradient} from "react-native-linear-gradient";
import {useTranslation} from "react-i18next";
import {usePlayGameMutation} from "@/src/services/game.api";
import {useNavigation} from "@react-navigation/native";
import {setMe} from "@/src/store/slices/authSlice";
import {useDispatch} from "react-redux";
import {useLazyGetMeQuery} from "@/src/services/auth.api";
interface GameModalProps {
  visible: boolean;
  onClose: () => void;
  type: GameEnum;
  gameUrl: string;
  prizes: Prize[];
  leaderBoardData: LeaderBoard[];
  currentRank: number;
  gameId: string;
}

const GameModal = ({
  visible,
  onClose,
  type,
  gameUrl,
  gameId,
  prizes,
  leaderBoardData,
  currentRank,
}: GameModalProps) => {
  const {t} = useTranslation();
  const navigation = useNavigation<any>();
  const luckMoneyData = prizes;
  const [popup, setPopup] = useState(false);
  const [playGame] = usePlayGameMutation();
  const [getMe] = useLazyGetMeQuery();
  const dispatch = useDispatch();
  const renderContent = () => {
    if (type === GameEnum.LOTTERY) {
      return (
        <View style={{justifyContent: "center", alignItems: "center"}}>
          <Text style={styles.title}>Lottery Spinner</Text>
          <Text style={styles.text}>{t("lottery_spinner_description")}</Text>
          <TouchableOpacity
            onPress={async () => {
              if (gameId) {
                await playGame(gameId);
                const {data} = await getMe().unwrap();
                dispatch(setMe(data));
                onClose();
                navigation.navigate("HomeStack", {
                  screen: "WebView",
                  params: {
                    url: gameUrl,
                  },
                });
              }
            }}
            style={styles.playButton}>
            <Text style={styles.playText}>
              {" "}
              🎰 {t("game.our_game.play_btn")}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (
      type === GameEnum.FLAPPY ||
      type === GameEnum.MINESWEEPER ||
      type == GameEnum.SUPPER
    ) {
      return (
        <View style={{maxHeight: 500, minHeight: 300}}>
          <FlatList
            data={luckMoneyData}
            showsVerticalScrollIndicator={false}
            renderItem={({item, index}) => {
              return (
                <View key={index} style={styles.row}>
                  <Text style={styles.cell}>#{index + 1}</Text>
                  <Text style={styles.cell}>{item.prizeName}</Text>
                </View>
              );
            }}
            ListHeaderComponent={() => {
              return (
                <>
                  <Text style={styles.title}>
                    {type === GameEnum.FLAPPY
                      ? "Flappy JFOX"
                      : type === GameEnum.MINESWEEPER
                        ? "Minesweeper"
                        : type}
                  </Text>
                  <Text style={styles.text}>
                    {type === GameEnum.FLAPPY
                      ? t("flappy_description")
                      : type === GameEnum.MINESWEEPER
                        ? t("minesweeper_description")
                        : ""}
                  </Text>

                  <Text style={styles.subtitle}>{t("awards_season")}</Text>
                  <View style={styles.table}>
                    <View style={[styles.row, {backgroundColor: "#0096B2"}]}>
                      <Text style={[styles.cell, {fontWeight: "bold"}]}>
                        {t("rank")}
                      </Text>
                      <Text style={[styles.cell, {fontWeight: "bold"}]}>
                        {t("prize")}
                      </Text>
                    </View>
                  </View>
                </>
              );
            }}
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={() => setPopup(true)}
              style={styles.secondaryButton}>
              <Text style={styles.playText}>
                🏆 {t("leaderboard.userRanking")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (gameId) {
                  playGame(gameId);
                  onClose();
                  navigation.navigate("HomeStack", {
                    screen: "WebView",
                    params: {
                      url: gameUrl,
                    },
                  });
                }
              }}
              style={styles.playButton}>
              <Text style={styles.playText}>
                🕹️ {t("game.our_game.play_btn")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return null;
  };
  const renderPopup = () => {
    return (
      <View style={{maxHeight: 400, minHeight: 200}}>
        <FlatList
          data={leaderBoardData}
          showsVerticalScrollIndicator={false}
          renderItem={({item, index}) => {
            return (
              <View
                key={index}
                style={[
                  {
                    justifyContent: "space-between",
                    flexDirection: "row",
                    padding: 10,
                  },
                ]}>
                <Text style={styles.cell}>#{index + 1}</Text>
                <Text
                  style={
                    styles.cell
                  }>{`${item.user.firstName} ${item.user.lastName}`}</Text>
                <Text style={styles.cell}>{item.score}</Text>
              </View>
            );
          }}
          ListHeaderComponent={() => {
            return (
              <>
                <Text style={styles.title}>
                  {type === GameEnum.FLAPPY
                    ? "Flappy JFOX Leaderboard"
                    : type === GameEnum.MINESWEEPER
                      ? "Minesweeper Leaderboard"
                      : type}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    // flex:1
                  }}>
                  <Text style={{color: "#fff", fontWeight: "bold"}}>
                    {"Your ranking: "}
                  </Text>
                  <LinearGradient
                    style={{
                      borderRadius: 12,
                      // paddingHorizontal: 8,
                      // paddingVertical: 2,
                      // marginVertical: 8,
                    }}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    colors={["#dcdcdc", "yellow", "yellow"]}>
                    <View
                      style={{
                        borderRadius: 12,
                        paddingHorizontal: 8,
                        // paddingVertical: 2,
                        // marginVertical: 8,
                      }}>
                      <Text style={{color: "black", fontWeight: "bold"}}>
                        #{currentRank || "0"}
                      </Text>
                    </View>
                  </LinearGradient>
                </View>
                {/* <Text style={styles.subtitle}>Awards Season</Text> */}
                <View style={styles.table}>
                  <View
                    style={[
                      styles.row,
                      {
                        borderWidth: 0,
                        borderBottomWidth: 1,
                        borderBottomColor: "#fff",
                        justifyContent: "space-between",
                      },
                    ]}>
                    <Text
                      style={[
                        styles.cell,
                        {fontWeight: "bold", marginStart: 14},
                      ]}>
                      #
                    </Text>
                    <Text
                      style={[
                        styles.cell,
                        {fontWeight: "bold", marginStart: 18},
                      ]}>
                      Name
                    </Text>
                    <Text style={[styles.cell, {fontWeight: "bold"}]}>
                      Scores
                    </Text>
                  </View>
                </View>
              </>
            );
          }}
        />
      </View>
    );
  };
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          justifyContent: "center", // Thêm dòng này
          alignItems: "center", // Thêm dòng này
          backgroundColor: "rgba(0, 0, 0, 0.5)", // Thêm nếu muốn làm mờ nền
        }}>
        <LinearGradient
          colors={["#13A0C8", "#47C3E6", "#32BAE0", "#1594B8", "#13A0C8"]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={{
            borderRadius: 14,
            shadowColor: "#000000",
            overflow: "hidden",
            shadowOffset: {width: 0, height: 0},
            shadowOpacity: 0.2,
            shadowRadius: 20,
            elevation: 5,
            borderWidth: 2,
            borderColor: "#24E6F3",
            backgroundColor: "#32BAE0",
            width: "90%", // Cho responsive modal
          }}>
          <View style={{padding: 20}}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="closesquare" size={24} color="#fff" />
            </TouchableOpacity>
            <View>{renderContent()}</View>
          </View>
        </LinearGradient>
      </View>
      <Modal visible={popup} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            width: "100%",
            justifyContent: "center", // Thêm dòng này
            // alignItems: "center", // Thêm dòng này
            backgroundColor: "rgba(0, 0, 0, 0.5)", // Thêm nếu muốn làm mờ nền
          }}>
          <LinearGradient
            colors={["#13A0C8", "#47C3E6", "#32BAE0", "#1594B8", "#13A0C8"]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={{
              borderRadius: 20,
              backgroundColor: "#13A0C8",
              shadowColor: "#000000",
              shadowOffset: {width: 0, height: 0},
              shadowOpacity: 0.2,
              shadowRadius: 20,
              elevation: 5,
              borderWidth: 2,
              borderColor: "#24E6F3",
              opacity: 0.9,
              justifyContent: "center",
              // alignItems: "center",
              // width:"100%"
              // padding: 20,
              marginHorizontal: 20,
            }}>
            <View>
              <View
                style={{
                  justifyContent: "flex-end",
                  alignItems: "flex-end",
                  padding: 10,
                }}>
                <TouchableOpacity
                  onPress={() => {
                    setPopup(false);
                  }}
                  style={{}}>
                  <Icon name="closesquare" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
              <View style={{alignItems: "center"}}>{renderPopup()}</View>
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#0CC0DF",
    borderRadius: 16,
    padding: 20,
    maxHeight: "80%",
  },
  closeButton: {
    position: "absolute",
    top: 0,
    right: 0,
    // backgroundColor: "#1DA1F2",
    padding: 6,
    borderRadius: 20,
    zIndex: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
    textAlign: "center",
  },
  text: {
    color: "#fff",
    fontSize: 16,
    marginBottom: 20,
    alignContent: "center",
    textAlign: "justify",
  },
  subtitle: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 24,
    marginBottom: 10,
    textAlign: "center",
  },
  table: {
    // backgroundColor: "#00A3B8",
    // borderRadius: 8,
    // padding: 10,
    // marginBottom: 20,
  },
  row: {
    // backgroundColor: "#00A3B8",
    flexDirection: "row",
    justifyContent: "space-evenly",
    paddingVertical: 16,
    borderColor: "#00BCD4",
    borderWidth: 1,
    gap: 50,
  },
  cell: {
    color: "#fff",
    fontSize: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    backgroundColor: "#B9FFBA",
    padding: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },
  playText: {
    fontWeight: "bold",
    color: "#333",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  secondaryButton: {
    backgroundColor: "#B9FFBA",
    padding: 12,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },
});

export default GameModal;
