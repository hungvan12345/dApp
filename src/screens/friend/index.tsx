import React, {useCallback, useEffect, useState} from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  ScrollView,
  Share,
  Platform,
} from "react-native";
import Clipboard from "@react-native-clipboard/clipboard";
import {MotiView} from "moti";
import {LinearGradient} from "react-native-linear-gradient";
import {BOT_URL} from "@/src/constants/env";
import {Images} from "@/src/assests";
import {
  useAddReferralMutation,
  useGetReferralListQuery,
  useGetReferralQuery,
} from "@/src/services/referral";
import {IFilter} from "@/src/interfaces/IFilter";
import {useGetUserSettingQuery} from "@/src/services/user.api";
import {SettingKeyEnum} from "@/src/enums/setting";
import {SettingValueType} from "@/src/interfaces/setting/ISetting";
import {getInitials, getRandomColor} from "@/src/utils/randomColor";
import Text from "@/src/components/Text";
import {showToast} from "@/src/utils/toast";
import AntDesign from "react-native-vector-icons/AntDesign";
import {useTranslation} from "react-i18next";
import {useAppSelector} from "@/src/hooks/useAppSelector";

const FriendScreen = () => {
  const {t} = useTranslation();
  const {user} = useAppSelector(state => state.auth);
  const [modalVisible, setModalVisible] = useState(false);
  const [referralUrl, setReferralUrl] = useState("");
  const [clipboard, setClipboard] = useState(user.referralCode);
  const [combinedData, setCombinedData] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<IFilter>({
    limit: 5,
    page: 1,
  });
  const {
    data: referralData,
    isLoading: referralDataLoading,
    isError: referralDataError,
  } = useGetReferralQuery({});
  const {
    data: referralList,
    isLoading: referralListLoading,
    isError: referralListError,
    isFetching,
    refetch: refetchReferralList,
  } = useGetReferralListQuery(filter);
  const [addReferral, {isLoading}] = useAddReferralMutation({});
  const {data: userSettings} = useGetUserSettingQuery();
  const getSettingValue = useCallback(
    (key: SettingKeyEnum): SettingValueType => {
      const setting = userSettings?.data.find(item => item.key === key);
      return setting?.value ?? "";
    },
    [userSettings],
  );
  useEffect(() => {
    if (referralList?.data?.items && referralList.data.items.length > 0) {
      const formattedData = referralList&& referralList.data.items?.map((item:any) => ({
        id: item.id || item._id,
        name:
          item.referee?.name ||
          `${item.referee?.firstName || ""} ${
            item.referee?.lastName || ""
          }`.trim() ||
          "Unknown User",
        avatar: item.referee?.avatar,
        joined: new Date(item.createdAt).toLocaleDateString(),
        status: item.status,
        points: item.referrerPoints,
        isPremium: item.referee?.isTelegramPremium,
      }));
      setCombinedData(formattedData);
      setHasMore(formattedData.length < (referralList.data.total || 0));
    } else if (
      referralList?.data?.items &&
      referralList.data.items.length === 0
    ) {
      setCombinedData([]);
      setHasMore(false);
    }
  }, [referralList]);

  const inviteFriendsContents = [
    {
      imgContent: Images.b_coin,
      title: t("friends.add.title"),
      content: `+${getSettingValue(
        SettingKeyEnum.REFERRAL_FIXED_POINTS_REFERRER,
      ).toLocaleString()} ${t("friends.add.description")}`,
    },
    {
      imgContent: Images.crown,
      title: t("friends.add_premium.title"),
      content: `+${getSettingValue(
        SettingKeyEnum.REFERRAL_FIXED_POINTS_TELEGRAM_PREMIUM,
      ).toLocaleString()} ${t("friends.add.description")}`,
    },
  ];

  if (referralDataError || referralListError)
    return <View className="flex-1">Error loading data.</View>;
  const clipboards = referralData?.data?.split("startapp=")[1] || "";

  const handleInviteFriend = async () => {
    try {
      // Make sure we have a valid referral code
      const inviteLink = referralData?.data;
      // Create the message with proper formatting
      const message = `Hey! Join me on JuniperFox Lottery and get bonus points! Use my referral code: ${clipboards} or click this link: ${inviteLink}`;

      // Check if we can use custom share options
      if (Platform.OS === "android") {
        try {
          // Use standard share if custom options aren't available
          const result = await Share.share(
            {
              message: message,
              title: "Join JuniperFox Lottery",
            },
            {
              dialogTitle: "Share JuniperFox Lottery Referral",
              subject: "Join JuniperFox Lottery with my referral code",
            },
          );

          if (result.action === Share.sharedAction) {
            if (result.activityType) {
              console.log(`Shared with ${result.activityType}`);

              // Show platform-specific success message
              if (result.activityType.includes("telegram")) {
                showToast("Shared successfully via Telegram!");
              } else if (
                result.activityType.includes("twitter") ||
                result.activityType.includes("x")
              ) {
                showToast("Shared successfully via X (Twitter)!");
              } else {
                showToast("Shared successfully!");
              }
            } else {
              console.log("Shared successfully");
              showToast("Shared successfully!");
            }
          } else if (result.action === Share.dismissedAction) {
            console.log("Share dismissed");
          }
        } catch (err) {
          // Fallback to standard share
          const result = await Share.share({message});
          console.log("Used fallback sharing");
        }
      } else {
        // iOS or other platforms - use standard share
        const result = await Share.share({
          message: message,
          title: "Join JuniperFox Lottery",
          url: inviteLink, // iOS can use URL
        });

        if (result.action === Share.sharedAction) {
          showToast("Shared successfully!");
        }
      }
    } catch (error) {
      // console.error("Share error:", error?.message);
      showToast("Failed to share referral link");
    }
  };

  // Enhanced copy function with Clipboard API
  const handleCopy = async () => {
    try {
      const fullUrl = `${BOT_URL}?startapp=${clipboards}`;
      Clipboard.setString(fullUrl);
      setClipboard("Copied!");
      showToast("Referral link copied to clipboard!");

      setTimeout(() => {
        setClipboard(user?.referralCode);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy: ", error);
      showToast("Failed to copy referral link");
    }
  };

  const handleSubmit = () => {
    console.log("Referral URL submitted:", referralUrl);
    setModalVisible(false);
  };

  const handleRefetchReferralList = () => {
    setRefreshing(true);
    refetchReferralList()
      .then(() => {
        showToast("Friend list refreshed");
      })
      .catch(error => {
        console.error("Error refreshing list:", error);
        showToast("Failed to refresh friend list");
      })
      .finally(() => {
        setRefreshing(false);
      });
  };

  const loadMore = () => {
    if (hasMore && !isFetching) {
      setFilter(prev => ({
        ...prev,
        page: prev.page || 1 + 1,
      }));
    }
  };

  const ContentListItem = ({item}) => (
    <View style={styles.listItem}>
      <View style={styles.listItemLeft}>
        {item.avatar ? (
          <Image source={{uri: item.avatar}} style={styles.avatar} />
        ) : (
          <View
            style={[
              styles.avatarPlaceholder,
              {backgroundColor: getRandomColor(item.name)},
            ]}>
            <Text style={styles.avatarInitials}>{getInitials(item.name)}</Text>
          </View>
        )}
        <View style={styles.listItemInfo}>
          <Text style={styles.listItemText}>{item.name}</Text>
          <Text style={styles.listItemSubText}>{item.joined}</Text>
        </View>
      </View>
      <View style={styles.listItemRight}>
        {item.isPremium && (
          <View style={styles.premiumBadge}>
            <AntDesign name="star" size={12} color="#FFD700" />
          </View>
        )}
        <Text
          style={[
            styles.statusText,
            item.status === "active"
              ? styles.statusActive
              : item.status === "pending"
                ? styles.statusPending
                : styles.statusInactive,
          ]}>
          {item.status === "active"
            ? t("active")
            : item.status === "pending"
              ? t("pending")
              : t("inactive")}
        </Text>
        {item.points > 0 && (
          <Text style={styles.pointsText}>+{item.points}</Text>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <Image source={Images.bg_friends} style={styles.bgImage} />
          <Text style={styles.title}>{t("friends.title")}</Text>
          <Text style={styles.description}>{t("friends.description")}</Text>

          <TouchableOpacity
            onPress={handleInviteFriend}
            style={styles.inviteContainer}>
            <Image source={Images.invite_btn} style={styles.inviteImage} />
            <View
              // onPress={handleInviteFriend}
              style={styles.inviteButton}>
              <AntDesign name="adduser" size={24} color="#00481F" />
              <Text style={styles.inviteButtonText}>
                {t("friends.add.title")}
              </Text>
            </View>
          </TouchableOpacity>
          <View style={styles.infoContainer}>
            {inviteFriendsContents.map((item, index) => (
              <LinearGradient
                key={index}
                colors={[
                  "#1594B8",
                  "#47C3E695",
                  "#32BAE095",
                  "#1594B895",
                  "#13A0C895",
                  "#24E6F395",
                ]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.card}>
                <View style={{flexDirection: "row", padding: 10}}>
                  <View style={{width: "70%"}}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardDesc}>{item.content}</Text>
                  </View>
                  <Image
                    source={item.imgContent}
                    style={styles.cardImage}
                    resizeMode="cover"
                  />
                </View>
              </LinearGradient>
            ))}
          </View>

          <View style={styles.copyContainer}>
            <TouchableOpacity onPress={handleCopy} style={styles.copyButton}>
              <Text style={styles.copyButtonText}>{clipboard}</Text>
              <AntDesign name="copy1" size={20} color="white" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            style={styles.referralButton}>
            <Text style={styles.referralButtonText}>
              {t("friends.become_referral_btn")}
            </Text>
            <AntDesign name="link" size={20} color="#005387" />
          </TouchableOpacity>

          <View style={styles.friendsListContainer}>
            <View style={styles.listHeader}>
              <View style={styles.listTitleContainer}>
                <Image source={Images.star} style={styles.starIcon} />
                <Text style={styles.listTitle}>
                  {t("friends.list_friends.title")}
                </Text>
              </View>
              <MotiView
                animate={{rotate: refreshing ? "360deg" : "0deg"}}
                transition={{
                  type: "timing",
                  duration: 1000,
                  loop: refreshing,
                }}>
                <TouchableOpacity
                  onPress={handleRefetchReferralList}
                  style={styles.refreshButton}>
                  <AntDesign name="reload1" size={12} color="#B7F8FF" />
                </TouchableOpacity>
              </MotiView>
            </View>

            {referralListLoading && combinedData.length === 0 ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading friends...</Text>
              </View>
            ) : combinedData.length === 0 ? (
              <View style={styles.noFriendsContainer}>
                <Text style={styles.noFriendsText}>
                  {t("friends.list_friends.no_friends_invited")}
                </Text>
              </View>
            ) : (
              <LinearGradient
                colors={[
                  "#1594B8",
                  "#47C3E695",
                  "#32BAE095",
                  "#1594B895",
                  "#13A0C895",
                  "#24E6F395",
                ]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.flatList}>
                <FlatList
                  data={combinedData}
                  renderItem={({item}) => <ContentListItem item={item} />}
                  keyExtractor={item => item?.id as string}
                  onEndReached={loadMore}
                  onEndReachedThreshold={0.3}
                  ListFooterComponent={
                    isFetching ? (
                      <View style={styles.loadingFooter}>
                        <Text style={styles.loadingText}>
                          Loading more friends...
                        </Text>
                      </View>
                    ) : hasMore ? (
                      <TouchableOpacity
                        style={styles.loadMoreButton}
                        onPress={loadMore}>
                        <Text style={styles.loadMoreText}>Load more</Text>
                      </TouchableOpacity>
                    ) : null
                  }
                  contentContainerStyle={styles.flatListContent}
                  scrollEnabled={false}
                  initialNumToRender={5}
                  maxToRenderPerBatch={5}
                  windowSize={5}
                />
              </LinearGradient>
            )}
          </View>
        </View>
      </ScrollView>
      <View>
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {t("friends.referral.title")}
              </Text>
              <Text style={styles.modalDescription}>
                {t("friends.referral.description")}
              </Text>
              <TextInput
                value={referralUrl}
                onChangeText={setReferralUrl}
                allowFontScaling={false}
                style={styles.modalInput}
                placeholder="https://t.me/Jfox"
                placeholderTextColor="gray"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                onPress={handleSubmit}
                style={styles.modalSubmitButton}>
                <Text style={styles.modalSubmitText}>
                  {t("friends.referral.add_btn")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.modalCloseButton}>
                <AntDesign name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: 0,
  },
  container: {
    flex: 1,
    alignItems: "center",
    padding: 0,
  },
  bgImage: {
    width: "100%",
    height: 250 * (Dimensions.get("window").width / 450),
    resizeMode: "contain",
    marginTop: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: "600",
    marginTop: 0,
    color: "#fff",
  },
  description: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 4,
    color: "#fff",
    marginBottom: 0,
  },
  inviteContainer: {
    position: "relative",
    marginTop: 0,
    width: "70%",
    alignItems: "center",
  },
  inviteImage: {
    width: "100%",
    height: 100 * (Dimensions.get("window").width / 380),
    resizeMode: "contain",
  },
  inviteButton: {
    position: "absolute",
    top: "50%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    transform: [{translateY: "-50%"}],
  },
  inviteButtonText: {
    color: "#00481F",
    fontWeight: "600",
    marginLeft: 8,
    fontSize: 16,
  },
  infoContainer: {
    flexDirection: "row",
    padding: 10,
  },
  card: {
    width: "45%",
    borderRadius: 8,
    flexDirection: "row",
    marginHorizontal: 6,
  },
  cardImage: {
    width: "30%",
    height: 50,
    borderRadius: 4,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#fff",
  },
  cardDesc: {
    fontSize: 14,
    color: "#fff",
  },
  copyContainer: {
    width: "100%",
    paddingHorizontal: 24,
    marginTop: 0,
  },
  copyButton: {
    paddingVertical: 16,
    borderColor: "#50D7EE",
    borderRadius: 9999,
    marginHorizontal: 16,
    backgroundColor: "#1B5194",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  copyButtonText: {
    color: "white",
    marginRight: 8,
    fontSize: 16,
    fontWeight: "500",
  },
  referralButton: {
    width: "80%",
    paddingVertical: 16,
    borderRadius: 9999,
    backgroundColor: "#B7F8FF",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  referralButtonText: {
    color: "#005387",
    fontWeight: "600",
    marginRight: 8,
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "90%",
    padding: 24,
    backgroundColor: "white",
    borderRadius: 16,
    alignItems: "center",
    position: "relative",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
  },
  modalDescription: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 16,
    color: "gray",
  },
  modalInput: {
    padding: 12,
    borderRadius: 9999,
    backgroundColor: "#071240B2",
    textAlign: "center",
    marginTop: 32,
    width: "100%",
    color: "white",
  },
  modalSubmitButton: {
    marginTop: 16,
    padding: 16,
    borderRadius: 9999,
    backgroundColor: "#B7F8FF",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  modalSubmitText: {
    color: "#005387",
    fontWeight: "600",
    marginRight: 8,
    fontSize: 16,
  },
  modalCloseButton: {
    position: "absolute",
    top: 12,
    right: 12,
    padding: 8,
  },
  friendsListContainer: {
    width: "100%",
    marginTop: 24,
    flex: 1,
    paddingHorizontal: 15,
    marginBottom: 100,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  listTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  starIcon: {
    width: 24,
    height: 24,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
    color: "#fff",
  },
  refreshButton: {
    padding: 10,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#B7F8FF",
    backgroundColor: "transparent",
  },
  flatList: {
    width: "90%",
    marginLeft: "5%",
    backgroundColor: "transparent",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#24E6F3",
  },
  flatListContent: {
    paddingVertical: 8,
  },
  listItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#24E6F3",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listItemText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#fff",
  },
  listItemSubText: {
    fontSize: 14,
    color: "#fff",
  },
  // noFriendsContainer: {
  //   alignItems: "center",
  //   marginTop: 20,
  //   backgroundColor: "#f9f9f9",
  //   padding: 32,
  //   borderRadius: 12,
  //   width: "100%",
  // },
  // noFriendsText: {
  //   color: "gray",
  //   fontSize: 16,
  // },
  loadingFooter: {
    padding: 16,
    alignItems: "center",
  },
  loadingText: {
    color: "gray",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitials: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  listItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  listItemInfo: {
    flex: 1,
  },
  listItemRight: {
    alignItems: "flex-end",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 4,
  },
  statusActive: {
    backgroundColor: "#4CAF50",
    color: "white",
  },
  statusPending: {
    backgroundColor: "#FFC107",
    color: "#333",
  },
  statusInactive: {
    backgroundColor: "#F44336",
    color: "white",
  },
  pointsText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  premiumBadge: {
    position: "absolute",
    top: -10,
    right: -5,
    backgroundColor: "#1B5194",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  loadingContainer: {
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 12,
  },
  loadMoreButton: {
    padding: 12,
    alignItems: "center",
    backgroundColor: "rgba(183, 248, 255, 0.2)",
    margin: 10,
    borderRadius: 8,
  },
  loadMoreText: {
    color: "#B7F8FF",
    fontWeight: "600",
  },
  noFriendsContainer: {
    alignItems: "center",
    marginTop: 20,
    backgroundColor: "rgba(0,0,0,0.2)",
    padding: 32,
    borderRadius: 12,
    width: "100%",
    borderWidth: 1,
    borderColor: "#24E6F3",
  },
  noFriendsText: {
    color: "#B7F8FF",
    fontSize: 16,
  },
});

export default FriendScreen;
