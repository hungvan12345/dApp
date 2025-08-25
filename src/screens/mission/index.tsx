import React, {useEffect, useMemo, useState} from "react";
import {
  View,
  FlatList,
  Pressable,
  RefreshControl,
  Linking,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import {styles} from "./styles";
import {
  useClaimTaskMutation,
  useGetEarnTaskQuery,
  useStartTaskMutation,
} from "@/src/services/mission.api";
import {
  Images,
  Logo_Instagram,
  Logo_Site,
  Logo_Telegram,
  Logo_X,
  Logo_Ytb_Watch,
} from "@/src/assests";
import {EarnTaskItem} from "@/src/services/type";
import {ReferralType, SocialType, TaskStatus} from "@/src/constants/enum";
import {LinearGradient} from "react-native-linear-gradient";
import Loading from "@/src/components/Loading";
import {MotiView} from "moti";
import {debounce, formatNumber} from "@/src/utils";
import {useTranslation} from "react-i18next";
import Text from "@/src/components/Text";
import {MissionModal} from "@/src/components/Modal";
import {fontFamily} from "@/src/constants/font";
import FastImage from "react-native-fast-image";
import {getLanguage} from "@/src/translates/translateManager";
import i18n from "@/src/translates";
import {MissionTypeEnum} from "@/src/enums/mission";
import {useNavigation} from "@react-navigation/native";
import {useAppSelector} from "@/src/hooks/useAppSelector";
import {setLanguage} from "@/src/store/slices/settingSlice";
import {useAppDispatch} from "@/src/hooks/useAppDispatch";

enum TabType {
  DAILY = "daily",
  EVENTS = "events",
}
const MissionScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const language = useAppSelector(state => state.setting.language);
  const {t} = useTranslation();
  const TABS = [TabType.DAILY, TabType.EVENTS];
  const [visible, setVisible] = useState(false);
  const [selectedTab, setSelectedTab] = useState<string>(TabType.DAILY);
  const [taskItem, setTaskItem] = useState<EarnTaskItem | null>(null);
  const [startTask] = useStartTaskMutation();
  const [claimTaskRequest] = useClaimTaskMutation();
  const {data, isLoading, refetch, isFetching} = useGetEarnTaskQuery({
    page: 1,
    limit: 50,
    lang: language || "vi",
  });
  useEffect(() => {
    const fetchLanguage = () => {
      const lng = getLanguage();

      if (lng) {
        dispatch(setLanguage(lng));
        i18n.changeLanguage(lng);
      }
    };
    fetchLanguage();
  }, [dispatch, language]);
  const handlePress = (tab: string) => {
    setSelectedTab(tab);
  };
  const taskData = useMemo(() => {
    if (data) {
      if (selectedTab === TabType.DAILY) {
        return data?.data?.items.filter(o => o.frequency === TabType.DAILY);
      } else {
        return data?.data?.items.filter(o => o.frequency === "permanent");
      }
    }
  }, [data, selectedTab]);
  const countDailyBage = useMemo(() => {
    return data?.data?.items.filter(
      o => o.frequency === TabType.DAILY && o.status === "open",
    ).length;
  }, [data]);
  const countEventBage = useMemo(() => {
    if (data) {
      return data?.data?.items.filter(
        o => o.frequency === "permanent" && o.status === "open",
      ).length;
    }
  }, [data]);
  const renderItem = ({item, index}: {item: EarnTaskItem; index: number}) => {
    const handlePress = debounce(() => {
      setTaskItem(item);
      setVisible(true);
    }, 500);

    const renderRight = () => {
      switch (item.status) {
        case TaskStatus.PENDING:
          return (
            <TouchableOpacity style={styles.reward} onPress={handlePress}>
              <Text style={styles.pending}>
                {t("missions.action_btn.pending")}
              </Text>
            </TouchableOpacity>
          );

        case TaskStatus.CLAIM:
          return (
            <TouchableOpacity
              onPress={handlePress}
              style={{overflow: "hidden", borderRadius: 16}}>
              <LinearGradient
                colors={["#9CFF8F", "#92FDB9", "#83FEE4"]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}>
                <View style={styles.claimButton}>
                  <Text style={styles.claimText}>
                    {t("missions.action_btn.claim")}
                  </Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          );

        case TaskStatus.OPEN:
          return (
            <TouchableOpacity style={styles.reward} onPress={handlePress}>
              <FastImage source={Images.coin} style={{width: 24, height: 24}} />
              <Text style={styles.rewardText}>
                {" +" + formatNumber(item.pointsReward)}
              </Text>
            </TouchableOpacity>
          );

        case TaskStatus.COMPLETED:
          return (
            <TouchableOpacity style={styles.reward} onPress={handlePress}>
              <Text style={styles.rewardText}>
                {t("missions.action_btn.completed")}
              </Text>
            </TouchableOpacity>
          );

        default:
          return null;
      }
    };

    const renderTaskIcon = (iconName: string) => {
      const commonSize = {width: 38, height: 38};

      if (
        [
          SocialType.YouTubeWatch,
          SocialType.YoutubeLike,
          SocialType.YoutubeComment,
          SocialType.YoutubeSubscribe,
        ].includes(iconName as SocialType)
      ) {
        return <Logo_Ytb_Watch {...commonSize} />;
      }

      if (
        [
          SocialType.InstagramFollow,
          SocialType.InstagramComment,
          SocialType.InstagramLike,
        ].includes(iconName as SocialType)
      ) {
        return <Logo_Instagram />;
      }

      if (
        [
          SocialType.XComment,
          SocialType.XLike,
          SocialType.XFollow,
          SocialType.XShare,
        ].includes(iconName as SocialType)
      ) {
        return <Logo_X {...commonSize} />;
      }

      if (
        [
          SocialType.TikTokWatch,
          SocialType.TikTokComment,
          SocialType.TikTokLike,
          "tiktok_share",
        ].includes(iconName as SocialType)
      ) {
        return (
          <FastImage
            source={Images.logo_tiktok}
            style={{width: commonSize.width, height: commonSize.height}}
          />
        );
      }

      if (
        [
          ReferralType.Invite_5,
          ReferralType.Invite_10,
          ReferralType.Invite_20,
        ].includes(iconName as ReferralType)
      ) {
        return <Logo_Site {...commonSize} />;
      }

      if (iconName === SocialType.TelegramJoin) {
        return <Logo_Telegram />;
      }

      return <FastImage source={Images.policy} style={commonSize} />;
    };

    const isFirst = index === 0;
    const isLast = taskData && index === taskData.length - 1;

    return (
      <View
        style={[
          styles.itemContainer,
          {
            borderTopLeftRadius: isFirst ? 12 : 0,
            borderTopRightRadius: isFirst ? 12 : 0,
            borderBottomLeftRadius: isLast ? 12 : 0,
            borderBottomRightRadius: isLast ? 12 : 0,
            borderTopWidth: isFirst ? 1.5 : 0,
            borderBottomWidth: 1.5,
            borderLeftWidth: 1.5,
            borderRightWidth: 1.5,
            borderTopColor: "#24E6F3",
            borderBottomColor: "#24E6F3",
            borderLeftColor: "#24E6F3",
            borderRightColor: "#24E6F3",
          },
        ]}>
        <View style={{marginRight: 10}}>
          {renderTaskIcon(
            (item.task?.socialTaskType ||
              item.task?.referralTaskType) as string,
          )}
        </View>
        <View style={{flex: 1}}>
          <Text style={styles.title}>{item.task.title}</Text>
          <View style={{flexDirection: "row", alignItems: "center"}}>
            <FastImage source={Images.coin} style={{width: 24, height: 24}} />
            <Text style={styles.rewardText}>
              {"+" + formatNumber(item.pointsReward)}
            </Text>
          </View>
        </View>
        {renderRight()}
      </View>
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
      }
      style={{flex: 1, backgroundColor: "transparents"}}>
      <MotiView
        from={{opacity: 0, translateY: 20}}
        animate={{opacity: 1, translateY: 0}}
        transition={{
          type: "timing",
          duration: 500,
        }}
        style={{flex: 1, backgroundColor: "transparents"}}>
        <View>
          <View style={{alignItems: "center", marginBottom: 24}}>
            <FastImage
              source={Images.mission_fox}
              style={{width: 320, height: 270}}
            />
            <Text
              style={{
                fontSize: 32,
                color: "white",
                fontFamily: fontFamily.bold,
                textAlign: "center",
                fontWeight: "bold",
              }}>
              {t("missions.title")}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "white",
                marginTop: 12,
                textAlign: "center",
              }}>
              {t("missions.description")}
            </Text>
          </View>
          <View style={styles.tabContainer}>
            {TABS.map(tab => {
              const isActive = selectedTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => handlePress(tab)}
                  style={[styles.tab, isActive && styles.activeTab]}>
                  <Text
                    style={[styles.tabText, isActive && styles.activeTabText]}>
                    {tab === TabType.DAILY
                      ? t("missions.tab_missions.daily")
                      : t("missions.tab_missions.community")}
                  </Text>
                  {tab === TabType.DAILY && Number(countDailyBage) > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{countDailyBage}</Text>
                    </View>
                  )}
                  {tab === TabType.EVENTS && Number(countEventBage) > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{countEventBage}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 8,
              marginHorizontal: 20,
            }}>
            <FastImage
              source={Images.diamond}
              style={{width: 30, height: 30}}
            />
            <Text
              style={{
                fontFamily: fontFamily.bold,
                fontSize: 18,
                marginBottom: 2,
                color: "#fff",
                marginStart: 4,
              }}>
              {t("missions.tab_missions.tasks")}
            </Text>
          </View>
        </View>
        <FlatList
          scrollEnabled={false}
          data={taskData || []}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={[styles.listContainer, {paddingBottom: 100}]}
        />
      </MotiView>
      <View>
        <MissionModal
          visible={visible}
          onClose={() => setVisible(false)}
          title={taskItem?.task?.title ?? ""}
          description={taskItem?.task?.description ?? ""}
          pointsReward={String(taskItem?.pointsReward) ?? ""}
          icon={Images.coin}
          actionText={taskItem?.status as string}
          status={taskItem?.status as TaskStatus}
          onActionPress={debounce(async () => {
            if (!taskItem?.id) return;

            const {id, status, task} = taskItem;

            switch (status) {
              case TaskStatus.OPEN:
                await startTask({userTaskId: id});
                await refetch();
                task.type === MissionTypeEnum.REFERRAL
                  ? navigation.navigate("Friends" as never)
                  : task.type === MissionTypeEnum.OTHER
                    ? navigation.navigate("HomeStack", {
                        screen: "Profile",
                      } as never)
                    : Linking.openURL(task.actionUrl);
                break;
              case TaskStatus.PENDING:
              case TaskStatus.COMPLETED:
                await refetch();
                task.type === MissionTypeEnum.REFERRAL
                  ? navigation.navigate("Friends" as never)
                  : task.type === MissionTypeEnum.OTHER
                    ? navigation.navigate("HomeStack", {
                        screen: "Profile",
                      } as never)
                    : Linking.openURL(task.actionUrl);
                break;
              case TaskStatus.CLAIM:
                await claimTaskRequest({userTaskId: id});
                // setVisible(false);
                await refetch();
                break;
              default:
                await refetch();
                task.type === MissionTypeEnum.REFERRAL
                  ? navigation.navigate("Friends" as never)
                  : task.type === MissionTypeEnum.OTHER
                    ? navigation.navigate("HomeStack", {
                        screen: "Profile",
                      } as never)
                    : Linking.openURL(task.actionUrl);
                break;
            }

            setVisible(false);
          }, 500)}
        />
      </View>
    </ScrollView>
  );
};

export default MissionScreen;
