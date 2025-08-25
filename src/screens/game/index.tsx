import {Images} from "@/src/assests";
import React, {useState} from "react";
import Text from "@/src/components/Text";
import {
  View,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Image
} from "react-native";
import {styles} from "./styles";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {LinearGradient} from "react-native-linear-gradient";
import {
  useGetGamesQuery,
  useLazyGetGameLeaderboardQuery,
} from "@/src/services/game.api";
import {Game} from "@/src/services/type";
import {MotiView} from "moti";
import Loading from "@/src/components/Loading";
import {getToken} from "@/src/services/tokenManager";

import {ScrollView} from "react-native";
import Countdown from "@/src/components/CountDown";
import {GameEnum} from "@/src/constants/enum";
import {useTranslation} from "react-i18next";
import {useAppSelector} from "@/src/hooks/useAppSelector";
import FastImage from "react-native-fast-image";
import {GameModal} from "@/src/components/Modal";
import {formatNumber} from "@/src/utils";
import { useFocusEffect } from "@react-navigation/native";
import { useAppDispatch } from "@/src/hooks/useAppDispatch";
import { InvalidatesTagsEnum } from "@/src/constants/invalidates-tags";
import { lotteryApi } from '../../services/lottery.api'; 
import { showToast } from "@/src/components/Toast/toast";

const GameScreen: React.FC = () => {
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const user = useAppSelector(state => state.auth.user);
  const [visible, setVisible] = useState<boolean>(false);
  const [gameUrl, setGameUrl] = useState<any>(null);
  const [gameId, setGameId] = useState<any>(null);
  const [prizes, setPrizes] = useState<any>(null);
  const [type, setType] = useState<GameEnum | null>(null);
  const {isLoading, data, error, isFetching, refetch} = useGetGamesQuery();
  const [getLeaderboard, {data: leaderBoardData}] =
    useLazyGetGameLeaderboardQuery();
  const games = [
    "/games/lottery-spinner-game",
    "/games/flappy-jfox-game",
    "/games/minesweeper-game",
    "/games/sudoku-game",
  ];
  const logo = [
    Images.spinner,
    Images.starship,
    Images.minesweeper,
    Images.soduku,
  ];
  const token = getToken();
  const gameData = (data?.data || []).map((item, index) => ({
    ...item,
    url: `https://lottery-games.bamboosoft.io${games[index]}?id=${item.id}&token=${token}`,
    logo: logo[index],
  }));
  const dispatch = useAppDispatch()
  useFocusEffect(
    React.useCallback(() => {
      dispatch(lotteryApi.util.invalidateTags([InvalidatesTagsEnum.GAME]));
    }, [dispatch])
  );
  const renderItem = ({item, index}: {item: Game; index: number}) => {
    const renderGameIcon = () => {
      switch (index) {
        case 1:
          return (
            <FastImage source={item?.logo||''} style={{width: 75, height: 60}} />
          );
        case 2:
          return (
            <FastImage source={item?.logo||''} style={{width: 75, height: 60}} />
          );
        case 3:
          return (
            <FastImage source={item.logo||''} style={{width: 80, height: 80}} />
          );
        default:
          return (
            <FastImage
              source={Images.logo_spin}
              style={{width: 80, height: 80}}
            />
          );
      }
    };
    return (
      <>
      <View
        style={{
          borderRadius: 12,
          marginBottom: 24,
          overflow: "hidden",
          borderColor: "#24E6F3",
          borderWidth: 2,
        }}>
        <LinearGradient
          style={{
            backgroundColor: "rgba(19, 160, 200, 0.2)",
          }}
          colors={[
            "rgba(19, 160, 200, 0.7)",
            "rgba(71, 195, 230, 0.7)",
            "rgba(50, 186, 224, 0.7)",
            "rgba(21, 148, 184, 0.7)",
            "rgba(19, 160, 200, 0.7)",
          ]}>
          <View style={styles.itemContainer}>
            <View
              style={{
                // backgroundColor: "red",
                flex: 2,
                alignItems: "center",
              }}>
              {renderGameIcon()}
            </View>
            <View
              style={{
                // backgroundColor: "blue",
                flex: 4,
                justifyContent: "center",
              }}>
              <View>
                <Text numberOfLines={3} ellipsizeMode="tail" style={styles.title}>{item?.title}</Text>
                <TouchableOpacity disabled style={{flexDirection: "row"}}>
                  <LinearGradient
                    colors={["#FF6F91", "#FF3E6C", "#FF1744"]}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={{borderRadius: 20, marginTop: 6}}>
                    <View style={{flexDirection: "row", padding: 6,alignItems:'center'}}>
                      <Text style={{color: "#fff", fontWeight: "bold"}}>
                        {"-" + formatNumber(item?.requiredPoints)}
                      </Text>
                      <FastImage
                        source={Images.coin}
                        style={{width: 16, height: 16}}
                      />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
            <View
              style={{
                // backgroundColor: "red",
                flex: 2,
                marginEnd: 12,
              }}>
              <TouchableOpacity
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                }}
                onPress={() => {
                  if (user.pointsBalance > item.requiredPoints) {
                    index !== 4 && setVisible(true);
                    setGameUrl(item?.url);
                    setPrizes(item?.prizes);
                    setType(item.title as GameEnum);
                    getLeaderboard(item.id);
                    setGameId(item.id);
                  } else {
                    showToast(`${t("not_enough_points")}`)
                  }
                }}>
                <LinearGradient
                  colors={["#9CFF8F", "#92FDB9", "#83FEE4"]}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                  style={{
                    borderRadius: 16,
                    width: "100%",
                    justifyContent: "center",
                    alignItems: "center",
                  }}>
                  <View
                    style={{
                      flexDirection: "row",
                      padding: 12,
                      justifyContent:"center",
                      alignItems:'center'

                      // paddingHorizontal: 16,
                    }}>
                    <Text numberOfLines={2} ellipsizeMode="tail" style={{fontWeight: "500", textAlign: "center"}}>
                      {index === 4
                        ? t("comming_soon")
                        : " " + t("game.our_game.play_btn")}
                    </Text>
                    {index !== 4 && (
                      <Image
                        source={Images.game}
                        style={{width: 16, height: 16,marginLeft:2}}
                        tintColor={"black"}
                      />
                    )}
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

      </View>

      {index === 2 && (
        <View
        style={{
          // borderRadius: 12,
          // marginBottom: 24,
          // overflow: "hidden",
          // borderColor: "#24E6F3",
          // borderWidth: 2,
        }}>
           <LinearGradient
            colors={["#DC6B72", "#2D96D4", "#1DAED9"]}
            style={{
              position: "absolute",
              right: 15,
              bottom: 8,
              zIndex: 1,
              borderRadius: 10,
              // borderWidth: 2,
              // borderColor: "#24E6F3",
            }}>
            <Countdown />
          </LinearGradient>
        </View>
         
        )}
      </>
    );
  };
  if (isLoading) {
    return <Loading />;
  }
  return (
    <ScrollView
      refreshControl={
        <RefreshControl
          refreshing={isFetching}
          onRefresh={refetch}
          tintColor={"#fff"}
        />
      }>
      <MotiView
        from={{opacity: 0, translateY: 20}}
        animate={{opacity: 1, translateY: 0}}
        transition={{
          type: "timing",
          duration: 500,
        }}>
        <View style={{alignItems: "center", marginVertical: 12}}>
          <FastImage source={Images.games} style={{width: 320, height: 270}} />
          <Text
            style={{
              fontWeight: "bold",
              fontSize: 28,
              color: "#fff",
            }}>
            {t("game.title")}
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: "#fff",
              marginTop: 6,
            }}>
            {t("game.description")}
          </Text>
        </View>
        <FlatList
          scrollEnabled={false}
          data={gameData||[]}
          renderItem={renderItem}
          keyExtractor={item => item?.id}
          contentContainerStyle={[
            styles.listContainer,
            {paddingBottom: insets.top + 100},
          ]}
        />
      
      </MotiView>
      <View>
       <GameModal
          visible={visible}
          onClose={() => setVisible(false)}
          type={type as GameEnum}
          gameUrl={gameUrl}
          gameId={gameId}
          prizes={prizes}
          leaderBoardData={leaderBoardData?.data?.items}
          currentRank={leaderBoardData?.data?.currentUserRank}
        />
       </View>
    </ScrollView>
  );
};
export default GameScreen;
