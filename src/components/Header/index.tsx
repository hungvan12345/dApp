import React from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';
import {Images} from '../../assests';
import BaseImage from '../Image';
import {Colors} from '../../constants/colors';
import {useAppSelector} from '../../hooks/useAppSelector';
import {truncateAddress} from '../../utils';
interface Props {
  // walletAddress: string;
  // onSettingsPress?: () => void;
  // onSwitchPress?: () => void;
  // onMenuPress?: () => void;
}

const CommonHeader: React.FC<Props> = (
  {
    // walletAddress,
    // onSettingsPress,
    // onSwitchPress,
    // onMenuPress,
  },
) => {
  // const shortAddress = `${walletAddress.slice(0, 4)}...${walletAddress.slice(
  //   -4,
  // )}`;
  const walletInfo = useAppSelector(state => state.wallet.walletInfo);
  return (
    <View style={styles.container}>
      <Image source={Images.home} style={styles.logo} />

      <View style={styles.rightSection}>
        {/* <TouchableOpacity onPress={()=>{}} style={styles.iconButton}>
          <BaseImage source={Images.home} width={16} height={16} />
        </TouchableOpacity> */}

        <TouchableOpacity onPress={() => {}} style={styles.iconButton}>
          <BaseImage
            source={Images.rank}
            width={16}
            height={16}
            style={{tintColor: Colors.white}}
          />
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.8} style={styles.walletContainer}>
          <View style={styles.avatar} />
          <Text style={styles.address}>
            {!walletInfo?.address
              ? 'Connect Wallet'
              : truncateAddress(walletInfo?.address)}
          </Text>
        </TouchableOpacity>

        {/* <TouchableOpacity onPress={()=>{}} style={styles.iconButton}>
          <BaseImage source={Images.home} width={16} height={16} />
        </TouchableOpacity> */}
      </View>
    </View>
  );
};

export default CommonHeader;

const styles = StyleSheet.create({
  container: {
    height: 56,
    backgroundColor: Colors.base,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    justifyContent: 'space-between',
  },
  logo: {
    // width: 80,
    // height: 24,
    // resizeMode: 'contain',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginHorizontal: 6,
    backgroundColor: Colors.normal,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 4,
  },
  walletContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.normal,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginHorizontal: 6,
  },
  avatar: {
    width: 16,
    height: 16,
    backgroundColor: '#55dd66',
    borderRadius: 8,
    marginRight: 6,
  },
  address: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 14,
  },
});
