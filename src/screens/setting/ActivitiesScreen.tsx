import React, {useEffect, useState, useCallback, useMemo} from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import {Images} from "@/src/assests";
import {useGetNotificationsQuery} from "@/src/services/transactions";
import {IFilter} from "@/src/interfaces/IFilter";
import CustomBottomSheetWithSnaps from "@/src/components/BottomSheet";
import Text from "@/src/components/Text";
import {TransactionTypeEnum} from "@/src/enums/transactions";
import FastImage from "react-native-fast-image";
import {useTranslation} from "react-i18next";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import Ionicons from "react-native-vector-icons/Ionicons";
// Initialize dayjs plugins
dayjs.extend(relativeTime);

interface INotificationsContentsProps {
  index: number;
  imgContent: string;
  title: string;
  content: React.ReactNode;
  originalData: any;
}

const {width} = Dimensions.get("window");

const formatRelativeTime = (date: string | Date) => {
  if (!date) return "";
  return dayjs(date).fromNow();
};

const ActivitiesScreen = () => {
  const {t} = useTranslation();
  const [allNotifications, setAllNotifications] = useState<any[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [filter, setFilter] = useState<IFilter>({
    orderField: "createdAt",
    orderDirection: "DESC",
    limit: 50,
    page: 1,
  });
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);

  const {data, isLoading, isFetching, isError} =
    useGetNotificationsQuery(filter);

  useEffect(() => {
    // console.log('API Response:', data);

    if (data?.items) {
      // Direct access to items array
      setAllNotifications(prev => {
        // Reset list if page = 1
        if (filter.page === 1) {
          return data.items || [];
        }
        // Remove duplicates based on ID
        const newNotifications = (data.items || []).filter(
          (newItem: any) => !prev.some(item => item?.id === newItem?.id),
        );
        return [...prev, ...newNotifications];
      });

      // Calculate if there are more pages using total
      const totalItems = data.total || data.items?.length || 0;
      const totalPages = Math.ceil(totalItems / (filter.limit || 50));
      setHasMore((filter.page || 1) < totalPages);
      setIsLoadingMore(false);
    } else if (data?.data?.items) {
      // Nested data.data.items structure
      setAllNotifications(prev => {
        // Reset list if page = 1
        if (filter.page === 1) {
          return data.data.items || [];
        }
        // Remove duplicates based on ID
        const newNotifications = (data.data.items || []).filter(
          (newItem: any) => !prev.some(item => item?.id === newItem?.id),
        );
        return [...prev, ...newNotifications];
      });

      // Calculate if there are more pages
      const totalItems =
        data.data.total || data.data.totalItems || data.data.items?.length || 0;
      const totalPages =
        data.data.totalPages || Math.ceil(totalItems / (filter.limit || 50));
      setHasMore((filter.page || 1) < totalPages);
      setIsLoadingMore(false);
    } else {
      // No data or error case
      if (filter.page === 1) {
        setAllNotifications([]);
      }
      setIsLoadingMore(false);
      setHasMore(false);
    }
  }, [data, filter.page, filter.limit]);

  const loadMore = useCallback(() => {
    if (hasMore && !isFetching && !isLoadingMore) {
      console.log("Loading more data, current page:", filter.page);
      setIsLoadingMore(true);
      setFilter(prev => ({...prev, page: (prev.page || 1) + 1}));
    }
  }, [hasMore, isFetching, isLoadingMore]);

  const getNotificationTitle = useCallback(
    (type: string) => {
      switch (type) {
        case TransactionTypeEnum.TASK_REWARD:
          return t("notifications.taskReward");
        case TransactionTypeEnum.REFERRAL_BONUS:
          return t("notifications.referralBonus");
        case TransactionTypeEnum.LOTTERY_ENTRY:
          return t("notifications.lotteryEntry");
        case TransactionTypeEnum.SPINNER_REWARD:
          return t("notifications.spinnerReward");
        case TransactionTypeEnum.TREE_SHAKE_REWARD:
          return t("notifications.treeShakeReward");
        case TransactionTypeEnum.SWAP:
          return t("notifications.swap");
        case TransactionTypeEnum.GAME_ENTRY:
          return t("notifications.default");
        case TransactionTypeEnum.GAME_LEADERBOARD_REWARD:
          return t("notifications.default");
        default:
          return t("notifications.default");
      }
    },
    [t],
  );

  const openNotificationDetails = useCallback((notification: any) => {
    if (!notification) return;
    setSelectedNotification(notification);
    setBottomSheetVisible(true);
  }, []);

  const closeNotificationDetails = useCallback(() => {
    setBottomSheetVisible(false);
    setSelectedNotification(null);
  }, []);

  const notifications: INotificationsContentsProps[] = useMemo(() => {
    if (!allNotifications || !allNotifications.length) return [];

    return allNotifications.map((notification: any, index: number) => {
      if (!notification)
        return {
          index,
          imgContent: Images.bell,
          title: "Unknown Notification",
          content: <View />,
          originalData: {},
        };

      // Get title from different sources
      let title = "";

      if (notification.type === "task_reward" && notification.metadata?.title) {
        title = notification.metadata.title;
      } else if (notification.metadata?.prize?.prizeName) {
        title = notification.metadata.prize.prizeName;
      } else {
        title = getNotificationTitle(notification.type);
      }

      return {
        index,
        imgContent: Images.bell,
        title: title || "Notification",
        content: (
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>
              {formatRelativeTime(notification.createdAt)}
            </Text>
          </View>
        ),
        originalData: notification,
      };
    });
  }, [allNotifications, getNotificationTitle]);

  const renderNotificationItem = useCallback(
    ({item}: {item: INotificationsContentsProps}) => {
      if (!item || !item.originalData) return null;

      return (
        <TouchableOpacity
          style={styles.notificationItem}
          onPress={() => openNotificationDetails(item.originalData)}
          activeOpacity={0.7}>
          <View style={styles.notificationContent}>
            <FastImage
              source={Images.bell}
              style={styles.notificationIcon}
              resizeMode="cover"
            />
            <View style={styles.notificationTextContainer}>
              <Text style={styles.notificationTitle}>{item.title}</Text>
              {item.content}
            </View>
          </View>
          <FontAwesome name="chevron-right" size={16} color="#24E6F3" />
        </TouchableOpacity>
      );
    },
    [openNotificationDetails],
  );

  const EmptyNotifications = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="notifications-outline" size={52} color="#9e9e9e" />
      <Text style={styles.emptyText}>{t("notifications.empty")}</Text>
    </View>
  );

  const renderFooter = () => {
    if (!isFetching && !isLoadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#24E6F3" />
      </View>
    );
  };

  if (isLoading && filter.page === 1) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#24E6F3" />
      </View>
    );
  }

  if (isError && filter.page === 1) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          Failed to load notifications. Please try again.
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      {/* <StatusBar style="light" /> */}
      {/* <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} /> */}

      {notifications && notifications.length > 0 ? (
        <FlatList
          data={notifications}
          renderItem={renderNotificationItem}
          keyExtractor={item =>
            `notification-${
              item?.originalData?.id || item?.index || Math.random().toString()
            }`
          }
          contentContainerStyle={styles.listContent}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={<EmptyNotifications />}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
          // ListHeaderComponent={() => {
          //   return (
          //     <View
          //       style={{
          //         alignItems: "center",
          //       }}
          //     >
          //       <Text
          //         style={{
          //           fontSize: 26,
          //           fontWeight: "bold",
          //           color: "#fff",
          //           marginBottom: 24,
          //         }}
          //       >
          //         {"Activities"}
          //       </Text>
          //     </View>
          //   );
          // }}
          removeClippedSubviews={true}
        />
      ) : (
        <EmptyNotifications />
      )}

      <CustomBottomSheetWithSnaps
        isVisible={bottomSheetVisible}
        onClose={closeNotificationDetails}
        notification={selectedNotification}
        getNotificationTitle={getNotificationTitle}
      />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    paddingTop: 24,
    marginTop: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#FF4444",
    fontSize: 16,
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    // paddingTop: 16,
    paddingBottom: 100,
  },
  notificationItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(5, 162, 198, 0.8)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(36, 230, 243, 0.6)",
  },
  notificationContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  notificationTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  notificationTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
  timeContainer: {
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    color: "#E0E0E0",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    marginTop: 12,
    color: "#9e9e9e",
    fontSize: 16,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: "center",
  },
});

export default ActivitiesScreen;
