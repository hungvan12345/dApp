import {Images} from "@/src/assests";
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useLayoutEffect,
} from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  LayoutRectangle,
} from "react-native";

import {SettingKeyEnum} from "@/src/enums/setting";
import {SettingValueType} from "@/src/interfaces/setting/ISetting";
import {useGetUserSettingQuery} from "@/src/services/user.api";
import {useAppSelector} from "@/src/hooks/useAppSelector";
import {MotiView} from "moti";
import {debounce, formatNumber} from "@/src/utils";

import Text from "@/src/components/Text";
import {
  useGetRewardTreeQuery,
  useHandleWaterRewardTreeMutation,
} from "@/src/services/reward-tree";
import {useHandleTapCoinMutation} from "@/src/services/airdrop";
import ProgressBar from "./components/ProgessBar";
import FastImage from "react-native-fast-image";
import Utility from "./components/Utility";

import {useTranslation} from "react-i18next";
import {showToast} from "@/src/components/Toast/toast";
import {playCoinSound} from "@/src/components/Sound/CoinPressSound";
import {onFishSound} from "@/src/components/Sound/FishPressSound";
import {useIsFocused} from "@react-navigation/native";
import {useLazyGetMeQuery} from "@/src/services/auth.api";
import {setMe} from "@/src/store/slices/authSlice";
import {useDispatch} from "react-redux";
import LinearGradient from "react-native-linear-gradient";

Dimensions.get("window");

const COIN_SIZE = 40;
const SPAWN_BOX_SIZE = 400;

interface Coin {
  id: string;
  x: number;
  y: number;
  fade: Animated.Value;
  color: string;
  flying?: boolean;
}

const AirdropScreen: React.FC = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const user = useAppSelector(state => state.auth.user);
  const sound = useAppSelector(state => state.setting.isSound);
  const [coins, setCoins] = useState<Coin[]>([]);
  const [score, setScore] = useState<number>(user?.pointsBalance);
  const [refreshKey, setRefreshKey] = useState(0);
  const groupCoinRef = useRef<View>(null);
  const spawnBoxRef = useRef<View>(null);
  const [taptap] = useHandleTapCoinMutation();
  const {data: treeData, refetch: refetchTree} = useGetRewardTreeQuery(
    undefined,
    {
      selectFromResult: ({data}) => ({data}),
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    },
  );
  // const isFocused = useIsFocused();
  // useEffect(() => {
  //     if(isFocused){
  //       refetchTree()
  //     }
  //   }, [isFocused, refetchTree]);
  const [getMe] = useLazyGetMeQuery();
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) {
      async function fetchMe() {
        const {data} = await getMe().unwrap();
        dispatch(setMe(data));
      }
      fetchMe();
    }
  }, [isFocused, getMe, dispatch]);
  useLayoutEffect(() => {
    const fetchData = async () => {
      const {data} = await getMe().unwrap();
      dispatch(setMe(data));
    };

    fetchData();
  }, [dispatch, getMe]);
  const {data: userSettings} = useGetUserSettingQuery();
  const [spawnBoxLayout, setSpawnBoxLayout] = useState<LayoutRectangle | null>(
    null,
  );
  const [groupCoinLayout, setGroupCoinLayout] =
    useState<LayoutRectangle | null>(null);
  const [
    waterTree,
    // ,{ data: levelData }
  ] = useHandleWaterRewardTreeMutation({});
  const getSettingValue = useCallback(
    (key: SettingKeyEnum): SettingValueType => {
      const setting = userSettings?.data.find(item => item.key === key);
      return setting?.value ?? "";
    },
    [userSettings],
  );
  const coinsPerTap = getSettingValue(
    SettingKeyEnum.TAP_POINTS_PER_TAP,
  ) as number[];
  const baseCoins = coinsPerTap[treeData?.data?.treeLevel ?? 0];
  const coinTabLevel = user?.doublePointsActive ? baseCoins * 2 : baseCoins;
  const [floatingScores, setFloatingScores] = useState<
    {
      id: string;
      x: number;
      y: number;
      opacity: Animated.Value;
      scale: Animated.Value;
    }[]
  >([]);
  const startGame = useCallback(() => {
    setScore(0);
    setCoins(Array(3).fill(null).map(generateCoin));
  }, []);

  useEffect(() => {
    startGame();
  }, [startGame]);

  const onHandleCoinTap = async (id: string) => {
    console.log("taptap fake");
    setCoins(prev => prev.map(c => (c.id === id ? {...c, flying: true} : c)));
    await handleCoinTap({tapCount: 1}).unwrap();
  };
  const generateCoin = (): Coin => {
    const randomColor = `hsl(${Math.random() * 360}, 100%, 70%)`;

    const randX = Math.random() * (SPAWN_BOX_SIZE - COIN_SIZE);
    const randY = Math.random() * (SPAWN_BOX_SIZE - COIN_SIZE);

    return {
      id: Math.random().toString(),
      x: randX,
      y: randY,
      fade: new Animated.Value(1),
      color: randomColor,
    };
  };
  const handleFlyEnd = (id: string, oldX: number, oldY: number) => {
    setScore(prev => prev + coinTabLevel);

    setFloatingScores(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        x: oldX,
        y: oldY,
        opacity: new Animated.Value(1),
        scale: new Animated.Value(1),
      },
    ]);
    setTimeout(() => {
      setFloatingScores(prev => prev.slice(1));
    }, 700);

    setCoins(prev => {
      const remaining = prev.filter(c => c.id !== id);
      let newCoins: Coin[] = [];
      if (remaining.length <= 2) {
        const randomCount = Math.floor(Math.random() * 3) + 1;
        newCoins = Array(randomCount).fill(null).map(generateCoin);
      }
      return [...remaining, ...newCoins];
    });
  };
  const getGroupCoinCenter = () => {
    if (!groupCoinLayout) return {x: 0, y: 0};
    return {
      x: groupCoinLayout.x + groupCoinLayout.width / 2 - COIN_SIZE / 2,
      y: groupCoinLayout.y + groupCoinLayout.height / 2 - COIN_SIZE / 2,
    };
  };
  const foxState = useMemo(() => {
    if (!treeData?.data) {
      return {
        treeLevel: 0,
        experience: 0,
        waterCountToday: 0,
        shakeCountToday: 0,
      };
    }

    // Create a new object instead of modifying the existing one
    return {
      ...treeData.data,
      treeLevel: treeData.data.treeLevel,
      experience: treeData.data.experience,
      waterCountToday: treeData.data.waterCountToday,
      shakeCountToday: treeData.data.shakeCountToday,
    };
  }, [treeData, refreshKey]);
  const progressPercent = useMemo(() => {
    const maxTreeLevel = getSettingValue(SettingKeyEnum.TREE_LEVEL);
    if (
      typeof maxTreeLevel === "number" &&
      foxState.treeLevel >= maxTreeLevel
    ) {
      return 100;
    }

    const experienceRequirements = getSettingValue(
      SettingKeyEnum.LEVEL_EXPERIENCE_REQUIREMENTS,
    );
    if (Array.isArray(experienceRequirements)) {
      const requirement = experienceRequirements[foxState.treeLevel];
      return Math.min((foxState.experience / requirement) * 100, 100);
    }

    return 0;
  }, [foxState, getSettingValue]);
  useEffect(() => {
    setTimeout(() => {
      if (spawnBoxRef.current) {
        spawnBoxRef.current.measure((x, y, w, h, pageX, pageY) => {
          setSpawnBoxLayout({x: pageX, y: pageY, width: w, height: h});
        });
      }
      if (groupCoinRef.current) {
        groupCoinRef.current.measure((x, y, w, h, pageX, pageY) => {
          setGroupCoinLayout({
            x: pageX - 30,
            y: pageY - 100,
            width: w,
            height: h,
          });
        });
      }
    }, 300);

    setScore(user?.pointsBalance);
  }, [user]);
  const handleCoinTap = (id: string) => {
    console.log("tiptip");
    sound && playCoinSound();
    taptap({tapCount: 1})
      .unwrap()
      .then(res => {
        console.log("9999===", res);
      });
    const coin = coins.find(c => c.id === id);
    if (!coin) return;

    // Cập nhật score
    setScore(prev => prev + coinTabLevel);

    // Tạo animated values riêng cho mỗi coin
    const fade = new Animated.Value(1);
    const scale = new Animated.Value(1);
    const newId = Math.random().toString(); // Đảm bảo mỗi animated score có một ID duy nhất

    // Thêm hiệu ứng vào mảng floatingScores
    setFloatingScores(prev => [
      ...prev,
      {id: newId, x: coin.x, y: coin.y, opacity: fade, scale},
    ]);

    // Animation cho hiệu ứng +8: phóng to và mờ dần
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1.5,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Sau khi animation xong, xóa hiệu ứng +8 khỏi mảng
      setFloatingScores(prev => prev.filter(score => score.id !== newId));
    });

    // Xóa coin khỏi danh sách sau khi bấm vào
    Animated.timing(coin.fade, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setCoins(prev => {
        const remaining = prev.filter(c => c.id !== id);
        let newCoins: Coin[] = [];

        if (remaining.length <= 2) {
          const randomCount = Math.floor(Math.random() * 3) + 3;
          newCoins = Array(randomCount).fill(null).map(generateCoin);
        }

        return [...remaining, ...newCoins];
      });
    });
  };

  const handleWateringCanClick = useCallback(async () => {
    try {
      await waterTree({})
        .unwrap()
        .then(() => {
          sound && onFishSound();
          showToast(t("airdrop.success.water"));
        });
      await refetchTree();
      setRefreshKey(prev => prev + 1);
    } catch (error) {
      // showToast(error?.data?.message);
      showToast(t("airdrop.errors.water.water_failed"));
    } finally {
    }
  }, [refetchTree, sound, t, waterTree]);
  console.log("treeData===", treeData);
  return (
    <View style={styles.container}>
      <ProgressBar progressPercent={progressPercent} />
      <View
        style={{
          marginTop: 16,
          justifyContent: "space-between",
          flex: 1,
          alignItems: "center",
          // backgroundColor:'blue'
        }}>
        <View>
          <View style={styles.groupCoinContainer}>
            {/* <Text style={styles.guide}>+{coinTabLevel} / per tap</Text> */}
            <LinearGradient
              colors={["rgba(143,244,255,0.8)", "rgba(143,244,255,0.8)"]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={{
                borderRadius: 16,
                justifyContent: "center",
                alignItems: "center",
                // paddingHorizontal:6
                marginBottom:8
              }}>
              <Text style={styles.guide}>+{t("airdrop.fox.coin_tap", {coins: coinTabLevel})}</Text>
            </LinearGradient>
          </View>
          <View
            ref={groupCoinRef}
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginEnd:6
            }}>
            <View>
              <FastImage source={Images.coin} style={{width: 40, height: 40,}} />
            </View>
            <View>
              <Text style={styles.score}>{formatNumber(score)}</Text>
            </View>
          </View>
        </View>

        <View style={{}}>
          <View style={styles.spawnBox}>
            <View
              style={
                {
                  // backgroundColor:'pink',
                  // justifyContent:'flex-end',
                  // flexDirection:"column-re",
                }
              }>
              <FastImage
                source={Images.jfox}
                style={{
                  width: Dimensions.get("window").width,
                  height: Dimensions.get("window").width,
                }}
              />
            </View>
            {coins.map(coin => (
              <Animated.View
                key={coin.id}
                style={[
                  styles.coin,
                  {
                    top: coin.y,
                    left: coin.x,
                    opacity: coin.fade,
                  },
                ]}>
                <TouchableOpacity onPress={() => handleCoinTap(coin.id)}>
                  <FastImage
                    source={Images.coin}
                    style={{
                      width: 34,
                      height: 34,
                    }}
                  />
                </TouchableOpacity>
              </Animated.View>
            ))}
            {coins.map(coin => {
              if (!spawnBoxLayout || !groupCoinLayout) return null;

              const fromX = spawnBoxLayout.x + coin.x;
              const fromY = spawnBoxLayout.y + coin.y;
              const to = getGroupCoinCenter();

              return (
                <MotiView
                  key={coin.id}
                  from={{
                    opacity: 1,
                    scale: 1,
                    translateX: coin.flying ? fromX : fromX,
                    translateY: coin.flying ? fromY : fromY,
                  }}
                  animate={{
                    opacity: 1,
                    scale: coin.flying ? 1.2 : 1,
                    translateX: coin.flying ? to.x : fromX,
                    translateY: coin.flying ? to.y : fromY,
                  }}
                  transition={{
                    type: "timing",
                    duration: coin.flying ? 600 : 200,
                  }}
                  style={[
                    styles.coin,
                    {
                      position: "absolute",
                      top: 0,
                      left: 0,
                      zIndex: coin.flying ? 100 : 1,
                      pointerEvents: coin.flying ? "none" : "auto",
                    },
                  ]}
                  pointerEvents={coin.flying ? "none" : "auto"}
                  onDidAnimate={(key, finished) => {
                    if (coin.flying && key === "translateY" && finished) {
                      handleFlyEnd(coin.id, coin.x, coin.y);
                    }
                  }}>
                  <TouchableOpacity
                    disabled={coin.flying}
                    onPress={() => onHandleCoinTap(coin.id)}
                    activeOpacity={0.7}>
                    <FastImage
                      source={Images.coin}
                      style={{width: 34, height: 34}}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </MotiView>
              );
            })}
            {floatingScores.map(fs => (
              <Animated.View
                key={fs.id}
                style={{
                  position: "absolute",
                  top: fs.y,
                  left: fs.x,
                  opacity: fs.opacity,
                  transform: [{scale: fs.scale}],
                }}>
                <Text
                  style={{
                    color: "yellow",
                    fontSize: 20,
                    fontWeight: "bold",
                    textShadowColor: "#000",
                    textShadowOffset: {width: 1, height: 1},
                    textShadowRadius: 2,
                  }}>
                  +{coinTabLevel}
                </Text>
              </Animated.View>
            ))}
          </View>
          {/* <Text style={styles.score}>Điểm: {score}</Text> */}
          <View style={[styles.utility, {}]}>
            <Utility
              handleWateringCanClick={debounce(
                () => handleWateringCanClick(),
                700,
              )}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // justifyContent: "center",
    alignItems: "center",
  },
  coin: {
    width: COIN_SIZE,
    height: COIN_SIZE,
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    // flexDirection:'row'
  },
  coinIcon: {
    fontSize: 26,
  },
  score: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  utility: {
    // position: 'absolute',
    // bottom: 50,
    // left: 0,
    // right: 0,
    flexDirection: "row",
    // backgroundColor:'green'
  },
  spawnBox: {
    width: Dimensions.get("screen").width,
    height: Dimensions.get("screen").width,
    // justifyContent: "center",
    // alignItems: "center",
  },
  groupCoinContainer: {
    flexDirection: "row",
    // gap: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  guide: {
    textAlign: "center",
    color: "#00481F",
    fontSize: 14,
    fontWeight: "600",
    // marginBottom: 10,
    paddingHorizontal:12,

    paddingVertical:4
    
  },
});

export default AirdropScreen;
