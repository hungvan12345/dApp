import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Alert,
  Linking,
  Animated,
  RefreshControl,
} from "react-native";
import Modal from "react-native-modal";
import {MotiView} from "moti";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import {LinearGradient} from "react-native-linear-gradient";
import Text from "@/src/components/Text";
import {Images} from "@/src/assests";
import {useAppSelector} from "@/src/hooks/useAppSelector";
import ConnectWalletModal from "@/src/components/Modal/ConnectWalletModal";
import {SocialTypeEnum} from "@/src/constants/enum";
import {
  useLazyGetMeQuery,
  useUnsyncSocialMutation,
} from "@/src/services/auth.api";
import {
  useConnectWalletMutation,
  useGetWalletsQuery,
} from "@/src/services/user.api";
import {getSearchParamFromURL, truncateAddress} from "@/src/utils";
import {getToken} from "@/src/services/tokenManager";
import {useTranslation} from "react-i18next";

import FastImage from "react-native-fast-image";
import {useDispatch} from "react-redux";
import {setMe} from "@/src/store/slices/authSlice";
import {getInitials, getRandomColor} from "@/src/utils/randomColor";
import ErrorModal from "@/src/components/Modal/ErrorModal";

const {width} = Dimensions.get("window");

const ProfileScreen = () => {
  const {t} = useTranslation();
  const assets = {
    totalCoins: {
      imgContent: Images.b_coin,
      title: t("profile.total_coin.title"),
    },
    transactions: {
      imgContent: Images.transaction,
      title: t("profile.transactions.title"),
    },
    achievements: {
      imgContent: Images.cup,
      title: t("profile.achievements.title"),
    },
    friends: {imgContent: Images.star, title: t("profile.friends.title")},
    social_icon: Images.social,
    wallet: Images.wallet,
    x: {
      imgContent: "https://cdn-icons-png.flaticon.com/512/5969/5969020.png",
      title: t("profile.wallet.title", {wallet: "X"}),
    },
    google: {
      imgContent: "https://cdn-icons-png.flaticon.com/512/2991/2991148.png",
      title: `${t("profile.wallet.title", {wallet: "Google"})}`,
    },
    instagram: {
      imgContent: "https://cdn-icons-png.flaticon.com/512/3955/3955024.png",
      title: `${t("profile.wallet.title", {wallet: "Instagram"})}`,
    },
    facebook: {
      imgContent: "https://cdn-icons-png.flaticon.com/512/5968/5968764.png",
      title: `${t("profile.wallet.title", {wallet: "Facebook"})}`,
    },
    metamask: {imgContent: Images.metamask, title: "Connect to Metamask"},
    phantom: {imgContent: Images.phantom, title: "Connect to Phantom"},
  };
  const user = useAppSelector(state => state.auth.user);
  const [selectedProvider, setSelectedProvider] =
    useState<SocialTypeEnum | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [msg, setMgs] = useState("");
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [selectWallet, setSelectWallet] = useState<SocialTypeEnum | null>(null);
  const [unsyncSocial] = useUnsyncSocialMutation();
  const [connectWallet] = useConnectWalletMutation();
  const {data: walletList} = useGetWalletsQuery({});
  const [showAlert, setShowAlert] = useState(false);
  // const glowAnim = useRef(new Animated.Value(1)).current;
  const redirectUri = "jfoxapp://";
  const token = getToken();
  const isSocialConnected = (socialType: SocialTypeEnum): boolean => {
    return !!user?.socials?.some(s => s.socialType === socialType);
  };
  const dispatch = useDispatch();
  const [getMe] = useLazyGetMeQuery();
  useLayoutEffect(() => {
    const fetchData = async () => {
      const {data} = await getMe().unwrap();
      dispatch(setMe(data));
    };

    fetchData();
  }, [dispatch, getMe]);
  const profileContents = [
    {
      imgContent: assets.totalCoins.imgContent,
      title: assets.totalCoins.title,
      content: user?.pointsBalance || 0,
    },
    {
      imgContent: assets.transactions.imgContent,
      title: assets.transactions.title,
      content: user.transactionCount,
    },
    {
      imgContent: assets.achievements.imgContent,
      title: assets.achievements.title,
      content: user?.achievementCount,
    },
    {
      imgContent: assets.friends.imgContent,
      title: assets.friends.title,
      content: 0,
    },
  ];
  const {firstName, lastName, avatar} = user || {};
  const wallets = {
    metamask: {
      type: SocialTypeEnum.Metamask,
      imgContent: assets.metamask.imgContent,
      title:
        truncateAddress(
          walletList?.data?.filter(
            (o: any) => o.provider === SocialTypeEnum.Metamask,
          )[0]?.walletAddress,
        ) || assets.metamask.title,
      isConnected: false,
    },
    phantom: {
      type: SocialTypeEnum.Phantom,
      imgContent: assets.phantom.imgContent,
      title:
        truncateAddress(
          walletList?.data?.filter(
            (o: any) => o.provider === SocialTypeEnum.Phantom,
          )[0]?.walletAddress,
        ) || assets.phantom.title,
      isConnected: false,
    },
  };

  const socialList = [
    {
      type: SocialTypeEnum.X,
      imgContent: assets.x.imgContent,
      title: assets.x.title,
      colors: ["#000000", "#333333"],
    },
    {
      type: SocialTypeEnum.Google,
      imgContent: assets.google.imgContent,
      title: assets.google.title,
      colors: ["#FFFFFF", "#F5F5F5"],
      textColor: "#333333",
    },
    {
      type: SocialTypeEnum.Instagram,
      imgContent: assets.instagram.imgContent,
      title: assets.instagram.title,
      colors: ["#833AB4", "#FD1D1D", "#FCAF45"],
    },
    {
      type: SocialTypeEnum.Facebook,
      imgContent: assets.facebook.imgContent,
      title: assets.facebook.title,
      colors: ["#1877F2", "#0e6edf"],
    },
  ];

  const profileBgColors = [
    ["#24E6F3", "#05A2C6", "#54a2c9"],
    ["#AE77F4", "#A25BFD", "#C19EFF"],
    ["#91E647", "#53B815", "#83E032"],
    ["#FFEB8C", "#DFC33C", "#FFEA83"],
  ];
  useEffect(() => {
    const subscription = Linking.addEventListener("url", async event => {
      const url = event.url;
      console.log("Redirected URL:", url);

      const error_message = getSearchParamFromURL(url, "error_message");
      if (error_message) {
        setShowAlert(true);
        const fixedMessage = error_message.replace(/\+/g, " ");
        setMgs(fixedMessage);
      } else {
        Alert.alert("Success!" as string);
        const {data} = await getMe().unwrap();
        dispatch(setMe(data));
      }
      // const parsed = Linking.parse(url);
      // console.log(parsed);
      // if (parsed?.path === "redirect") {
      //   const error_message = parsed.queryParams?.error_message;
      //   if(error_message){
      //     Alert.alert(error_message as string)
      //   }
      // }
    });

    return () => {
      subscription.remove();
    };
  }, []);
  const handleSyncSocial = (provider: SocialTypeEnum) => {
    console.log(`Syncing with ${provider}`);
    if (
      provider === SocialTypeEnum.Metamask ||
      provider === SocialTypeEnum.Phantom
    ) {
      setSelectWallet(provider);
      setIsModalVisible(true);
    } else {
      Linking.openURL(
        `https://lottery-jfox.bamboosoft.io/api/auth/login/${provider}?state=${redirectUri}&action=sync&token=${token}&prompt=consent`,
      );
    }
  };

  const handleUnsyncSocial = async (provider: SocialTypeEnum) => {
    console.log(`Unsyncing from ${provider}`);
    const social = user?.socials?.find(s => s.socialType === provider);
    if (social?.socialId) {
      await unsyncSocial({
        socialId: social.socialId,
        socialType: provider,
      }).then((r)=>{
        if (r?.error) {
          setShowAlert(true);
          setMgs(r.error.data.message);
        }
      });
    } else {
      console.warn(`No social account found for provider: ${provider}`);
    }
  };

  const handleConfirmUnsync = () => {
    if (selectedProvider) {
      handleUnsyncSocial(selectedProvider);
    }
    setIsConfirmDialogOpen(false);
  };
  const glowAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [glowAnim]);

  const AvatarComponent = ({imageUrl, userName, size = 100}) => (
    <Animated.View
      style={{
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 40,
      }}>
      <Animated.View
        style={[
          styles.glow,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            transform: [{scale: glowAnim}],
          },
        ]}>
        {imageUrl ? (
          <View
            style={[
              styles.avatarWrapper,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 1.5,
                borderColor: "#BF40BF",
                shadowOpacity: 0.6,
              },
            ]}>
            <FastImage
              source={{uri: imageUrl}}
              style={{width: "100%", height: "100%"}}
              resizeMode="cover"
            />
          </View>
        ) : (
          <View
            style={[
              styles.avatarWrapper,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 1.5,
                borderColor: "#BF40BF",
                shadowOpacity: 0.6,
              },
              {backgroundColor: getRandomColor(firstName)},
            ]}>
            <Text style={{fontSize: 40}}>{getInitials(firstName)}</Text>
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );

  const ConfirmDialog = () => (
    <View>
      <Modal
        isVisible={isConfirmDialogOpen}
        onBackdropPress={() => setIsConfirmDialogOpen(false)}
        backdropOpacity={0.5}
        animationIn="fadeIn"
        animationOut="fadeOut">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Confirm Unsync</Text>
          <Text style={styles.modalDescription}>
            Are you sure you want to unsync your {selectedProvider} account?
          </Text>
          <View style={styles.modalButtonContainer}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setIsConfirmDialogOpen(false)}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.confirmButton]}
              onPress={handleConfirmUnsync}>
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );

  const WalletButtons = () => (
    <View style={styles.walletButtonsContainer}>
      {Object.values(wallets).map((wallet, index) => (
        <TouchableOpacity
          key={index}
          style={styles.walletButton}
          onPress={() => {
            if (isSocialConnected(wallet.type)) {
              setSelectedProvider(wallet.type);
              setIsConfirmDialogOpen(true);
            } else {
              handleSyncSocial(wallet.type);
            }
          }}>
          <LinearGradient
            colors={
              index === 0 ? ["#FFA24B", "#dbb692"] : ["#877BEA", "#9c93eb"]
            }
            style={styles.walletGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}>
            <View style={styles.walletButtonContent}>
              <FastImage
                source={wallet.imgContent}
                style={styles.walletIcon}
                resizeMode="cover"
              />
              <Text style={styles.walletButtonText}>{wallet.title}</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          tintColor={"#fff"}
          refreshing={false}
          onRefresh={async () => {
            const {data} = await getMe().unwrap();
            dispatch(setMe(data));
          }}
        />
      }>
      <MotiView
        from={{opacity: 0, translateY: 30}}
        animate={{opacity: 1, translateY: 0}}
        transition={{type: "timing", duration: 800}}
        style={styles.content}>
        <AvatarComponent
          imageUrl={user?.avatar}
          userName={`${user?.firstName} ${user?.lastName}`}
          size={112}
        />

        <View style={styles.nameContainer}>
          <Text style={styles.nameText}>
            {user?.firstName && user?.lastName
              ? `${user.firstName} ${user.lastName}`
              : user?.name}
          </Text>
        </View>

        <Text style={styles.heroText}>Be come to Hero</Text>

        <View
          style={{
            flexWrap: "wrap",
            flexDirection: "row",
            justifyContent: "center",
            marginVertical: 16,
          }}>
          {profileContents.map((profile, index) => (
            <LinearGradient
              key={index}
              colors={profileBgColors[index]}
              style={{margin: 6, borderRadius: 12, width: "40%"}}
              start={{x: 0, y: 0}}
              end={{x: 0, y: 1}}>
              <View style={{margin: 10}}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}>
                  <Text style={{color: "#fff", fontWeight: "600"}}>
                    {profile.title}
                  </Text>
                  <FastImage
                    // source={{ uri: profile.imgContent }}
                    source={profile.imgContent}
                    style={styles.statIcon}
                    resizeMode="cover"
                  />
                </View>
                <Text style={{color: "#fff", fontSize: 18, fontWeight: "bold"}}>
                  {profile.content}
                </Text>
              </View>
            </LinearGradient>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <FastImage
            source={assets.social_icon}
            style={styles.sectionIcon}
            resizeMode="cover"
          />
          <Text style={styles.sectionTitle}>
            {t("profile.titles.connect_social")}
          </Text>
        </View>

        <View style={styles.socialButtonsContainer}>
          {socialList.map((social, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                if (isSocialConnected(social.type)) {
                  setSelectedProvider(social.type);
                  setIsConfirmDialogOpen(true);
                } else {
                  handleSyncSocial(social.type);
                }
              }}
              style={styles.socialButtonWrapper}>
              <LinearGradient
                colors={social.colors}
                style={styles.socialButton}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}>
                <View style={styles.socialButtonContent}>
                  <FastImage
                    source={{uri: social.imgContent}}
                    style={styles.socialIcon}
                    resizeMode="cover"
                  />
                  <Text
                    style={[
                      styles.socialButtonText,
                      social.type === SocialTypeEnum.Google && styles.darkText,
                    ]}>
                    {social.title}
                  </Text>
                </View>
                <View
                  style={[
                    styles.connectionIndicator,
                    isSocialConnected(social.type)
                      ? styles.connectedIndicator
                      : styles.disconnectedIndicator,
                  ]}>
                  {isSocialConnected(social.type) ? (
                    <MaterialCommunityIcons
                      name="connection"
                      size={16}
                      color="#4CAF50"
                    />
                  ) : (
                    <MaterialCommunityIcons
                      name="connection"
                      size={16}
                      color="#F44336"
                    />
                  )}
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <FastImage
            source={assets.wallet}
            style={styles.sectionIcon}
            resizeMode="cover"
          />
          <Text
            style={
              styles.sectionTitle
            }>{`${t("profile.wallet.title", {wallet: "Wallets"})}`}</Text>
        </View>
        <WalletButtons />
        <View style={{height: 60}} />
        <ConfirmDialog />
      </MotiView>
      <View>
        <ConnectWalletModal
          visible={isModalVisible}
          type={selectWallet}
          onClose={() => setIsModalVisible(false)}
          onConnect={async (address: string) => {
            console.log("Wallet Address:", address);
            await connectWallet({
              walletAddress: address,
              provider: selectWallet as SocialTypeEnum,
            }).then(r => {
              if (r?.error) {
                setShowAlert(true);
                setMgs(r.error.data.message);
              }
            });
            setIsModalVisible(false);
          }}
        />
      </View>
      <View>
        <ErrorModal
          visible={showAlert}
          onClose={() => setShowAlert(false)}
          message={msg}
        />
      </View>
      <View style={{height: 100}} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
    paddingTop: 100,
  },
  content: {
    alignItems: "center",
    // paddingVertical: 40,
    paddingHorizontal: 16,
  },
  nameContainer: {
    marginTop: 32,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    paddingHorizontal: 20,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  nameText: {
    fontSize: 24,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  heroText: {
    fontSize: 16,
    color: "#fff",
    marginTop: 4,
  },
  statsGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginVertical: 10,
  },
  statCard: {
    // width: (width - 40) / 2,
    // minHeight: 20,
    // borderRadius: 12,
    // // paddingVertical: 16,
    // // paddingHorizontal: 6,
    // marginBottom: 8,
    // borderWidth: 2,
    // borderColor: "rgba(255, 255, 255, 0.2)",
  },
  statCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 40,
  },
  statTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: 500,
  },
  statIcon: {
    width: 40,
    height: 40,
  },
  statValue: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 8,
  },
  sectionHeader: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
  },
  sectionIcon: {
    width: 32,
    height: 32,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
    paddingTop: 8,
  },
  socialButtonsContainer: {
    width: "100%",
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 12,
  },
  socialButtonWrapper: {
    marginBottom: 8,
  },
  socialButton: {
    height: 48,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  socialButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  socialIcon: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  darkText: {
    color: "#333333",
  },
  connectionIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginEnd: 40,
  },
  connectedIndicator: {
    backgroundColor: "rgba(76, 175, 80, 0.2)",
  },
  disconnectedIndicator: {
    backgroundColor: "rgba(244, 67, 54, 0.2)",
  },
  walletButtonsContainer: {
    width: "100%",
    paddingHorizontal: 16,
  },
  walletButton: {
    marginBottom: 8,
  },
  walletGradient: {
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  walletButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  walletIcon: {
    width: 32,
    height: 32,
    marginRight: 8,
  },
  walletButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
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
  glow: {
    position: "absolute",
    backgroundColor: "#BF40BF",
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
    shadowColor: "#BF40BF",
    shadowOffset: {width: 4, height: 4},
  },
  avatarWrapper: {
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ProfileScreen;
