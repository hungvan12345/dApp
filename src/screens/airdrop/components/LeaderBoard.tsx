import React, {useEffect, useState} from "react";
import {
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Dimensions,
  ImageBackground,
} from "react-native";
import Text from "@/src/components/Text";
import {useGetLeaderBoardQuery} from "@/src/services/user.api";
import {IFilter} from "@/src/interfaces/IFilter";
import {useGetMeQuery} from "@/src/services/auth.api";
import {useGetRewardTreeQuery} from "@/src/services/reward-tree";
import FastImage from "react-native-fast-image";
import {Images} from "@/src/assests";
import {formatCompactNumber, formatCompactUser} from "@/src/utils";
import {getInitials, getRandomColor} from "@/src/utils/randomColor";
import { useTranslation } from "react-i18next";

interface IUserContentsProps {
  index: number;
  imgContent: string;
  title: string;
  content: React.ReactNode;
  dialog: React.ReactNode;
}
interface IUserProps {
  firstName: string;
  lastName: string;
  avatar?: string;
  pointsBalance?: number | string;
  level?: number | string;
}

const {width} = Dimensions.get("window");

const createUserContent = (
  coins?: number | string,
  level?: number | string,
) => (
  <View style={styles.userContentContainer}>
    <FastImage source={Images.coin} style={styles.coinIcon} />
    <Text style={styles.coinsText}>
      {typeof coins === "number" ? formatCompactNumber(coins) : coins}
    </Text>
    {typeof level === "number" && (
      <>
        <Text style={styles.levelLabel}>LVL</Text>
        <View style={styles.levelContainer}>
          <Text style={styles.levelText}>{level}</Text>
        </View>
      </>
    )}
  </View>
);

const UserInfo = ({
  firstName,
  lastName,
  avatar,
  pointsBalance,
  level,
}: IUserProps) => {
  function getRandomColor(
    firstName: string,
  ): import("react-native").ColorValue | undefined {
    throw new Error("Function not implemented.");
  }
   
  return (
    <View style={styles.userListItem}>
      <View style={styles.userListItemLeft}>
        {avatar ? (
          <FastImage source={{uri: avatar}} style={styles.userAvatar} />
        ) : (
          <View
            style={[
              styles.avatarFallback,
              {backgroundColor: getRandomColor(firstName)},
            ]}>
            <Text style={styles.avatarFallbackText}>
              {getInitials(firstName)}
            </Text>
          </View>
        )}
         {
          lastName?(
            <View style={styles.userListItemRight}>
            <Text style={styles.userName}>{firstName+ " "+ lastName}</Text>
            {createUserContent(pointsBalance, level)}
          </View>
          ):(
            <View style={styles.userListItemRight}>
            <Text style={styles.userName}>{firstName}</Text>
            {createUserContent(pointsBalance, level)}
          </View>
          )
         }
      </View>
    </View>
  );
};

const getRankDisplay = (index: number) => {
  const rankImages = {
    1: Images.rank1,
    2: Images.rank2,
    3: Images.rank3,
  };

  if (index <= 3) {
    return (
      <FastImage
        source={rankImages[index as keyof typeof rankImages]}
        style={styles.rankImage}
      />
    );
  }
  return <Text style={styles.rankText}>{`#${index}`}</Text>;
};

const UserListItem = ({item}: {item: IUserContentsProps}) => {
  return (
    <View style={styles.userListItem}>
      <View style={styles.userListItemLeft}>
        {item.imgContent ? (
          <FastImage
            source={{uri: item.imgContent}}
            style={styles.userAvatar}
          />
        ) : (
          <View
            style={[
              styles.avatarFallback,
              {backgroundColor: getRandomColor(item.title)},
            ]}>
            <Text style={styles.avatarFallbackText}>
              {getInitials(item.title)}
            </Text>
          </View>
        )}

        <View style={styles.userListItemRight}>
          <Text style={styles.userName}>{item.title}</Text>
          {item.content}
        </View>
      </View>
      <View style={styles.userListItemRight}>
        <View style={styles.rankContainer}>{getRankDisplay(item.index)}</View>
      </View>
    </View>
  );
};

const ContentList = ({
  contents,
  isLoading,
}: {
  contents: IUserContentsProps[];
  isLoading: boolean;
}) => {
  if (isLoading) {
    return (
      <ActivityIndicator size="large" color="#05A2C6" style={styles.loader} />
    );
  }

  return (
    <View style={styles.contentListContainer}>
      <FlatList
        showsVerticalScrollIndicator={false}
        data={contents}
        renderItem={({item}) => <UserListItem item={item} />}
        keyExtractor={item => item.index.toString()}
        contentContainerStyle={styles.flatListContent}
      />
    </View>
  );
};

const leaderBoardFilter: IFilter = {
  limit: 10,
  page: 1,
};

const LeaderBoardScreen = () => {
  const { t } = useTranslation();
  const {data, isLoading, isError} = useGetLeaderBoardQuery(leaderBoardFilter);
  const [currUsers, setCurrUsers] = useState<string>(
    formatCompactUser(Number(data?.data?.total ?? 0)),
  );
  const {data: userInfo} = useGetMeQuery(undefined, {refetchOnFocus: true});
  const {data: rewardInfo} = useGetRewardTreeQuery(undefined, {
    refetchOnFocus: true,
  });

  const {firstName, lastName, avatar, pointsBalance,name} = userInfo?.data || {};
  const lv = rewardInfo?.data?.treeLevel ?? 0;
  // Simulate API call
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrUsers(formatCompactUser(Number(data?.data?.total ?? 0)));
    }, 1500);

    return () => clearTimeout(timer);
  }, [data?.data?.total]);

  const users: IUserContentsProps[] = React.useMemo(() => {
    if (!data?.data?.items) return [];

    return data.data.items.map((user: any, i: number) => ({
      index: i + 1,
      imgContent: user.avatar,
      title:
        `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
        user.name ||
        user.username ||
        "Anonymous",
      content: createUserContent(user.pointsBalance, user.level),
      dialog: (
        <View style={styles.dialogContainer}>
          <View style={styles.dialogRankContainer}>
            {getRankDisplay(i + 1)}
          </View>
        </View>
      ),
    }));
  }, [data?.data?.items]);

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{"Error loading leaderboard"}</Text>
      </View>
    );
  }

  if (!isLoading && !data?.data?.items?.length) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{"No users found"}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <ImageBackground
          source={Images.bg_leaderboard_left}
          style={styles.leaderboardBg}
          imageStyle={styles.bgImage}>
          <UserInfo
            firstName={firstName||name}
            lastName={lastName}
            avatar={avatar}
            pointsBalance={pointsBalance}
            level={lv}
          />
        </ImageBackground>

        <ImageBackground
          source={Images.bg_leaderboard_right}
          style={styles.trophyBg}
          imageStyle={styles.bgImage}>
          <FastImage source={Images.cup} style={styles.trophyImage} />
        </ImageBackground>
      </View>

      <View style={styles.rankingHeader}>
        <View style={styles.rankingTitleContainer}>
          <FastImage source={Images.ranking_icon} style={styles.rankingIcon} />
          <Text style={styles.rankingTitle}>{t("leaderboard.userRanking")}</Text>
        </View>
        <Text style={styles.totalUsersText}>
          <Text>{currUsers}</Text>
          <Text> {t("leaderboard.totalUsers")}</Text>
        </Text>
      </View>

      <ContentList isLoading={isLoading} contents={users} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
    padding: 1,
    marginTop: 60,
    marginHorizontal: 10,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  leaderboardBg: {
    width: width * 0.55,
    height: 80,
    justifyContent: "center",
    borderRadius: 8,
    overflow: "hidden",
    marginRight: 10,
  },
  trophyBg: {
    width: width * 0.3,
    height: 48,
    alignItems: "center",
    borderRadius: 8,
    overflow: "visible",
  },
  bgImage: {
    borderRadius: 8,
  },
  trophyImage: {
    width: 80,
    height: 80,
    position: "absolute",
    top: -32,
    zIndex: 10,
  },
  rankingHeader: {
    marginVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rankingTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  rankingIcon: {
    width: 24,
    height: 24,
  },
  rankingTitle: {
    marginLeft: 8,
    color: "#FFFFFF",
    fontWeight: "500",
    fontSize: 16,
  },
  totalUsersText: {
    fontSize: 14,
    color: "#CCCCCC",
  },
  contentListContainer: {
    flex: 1,
    backgroundColor: "rgba(5, 162, 198, 0.8)",
    borderWidth: 1,
    borderColor: "rgba(36, 230, 243, 0.6)",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 80,
  },
  flatListContent: {
    paddingVertical: 8,
  },
  userListItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  userListItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  userName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
  userListItemRight: {
    flexDirection: "column",
  },
  rankContainer: {
    marginLeft: 12,
  },
  rankImage: {
    width: 40,
    height: 40,
  },
  rankText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
    paddingRight: 10,
  },
  userContentContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  coinIcon: {
    width: 24,
    height: 24,
  },
  coinsText: {
    color: "#F0F0F0",
    fontSize: 14,
    marginLeft: 4,
  },
  levelLabel: {
    color: "#AAAAAA",
    fontSize: 12,
    marginLeft: 4,
  },
  levelContainer: {
    backgroundColor: "#24E6F3",
    width: 16,
    height: 16,
    borderRadius: 2,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 4,
  },
  levelText: {
    color: "#333333",
    fontSize: 10,
    fontWeight: "600",
  },
  plusSign: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  dialogContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  dialogRankContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  userInfoContainer: {
    paddingLeft: 16,
  },
  userInfoText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#AAAAAA",
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: "#AAAAAA",
    fontSize: 16,
  },
  loader: {
    marginVertical: 20,
  },

  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarFallbackText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default LeaderBoardScreen;
