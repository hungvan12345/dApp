/* eslint-disable react-native/no-inline-styles */
import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {Images} from '../../assests';
import {useSDK} from '@metamask/sdk-react';
import {ethers, utils} from 'ethers';
import BaseModal from '../../components/Modal/BaseModal';
import {useAppDispatch} from '../../hooks/useAppDispatch';
import {
  setSigner,
  setSupplyList,
  setWalletInfo,
  setYourSupplied,
} from '../../store/slices/walletSlice';
import {contractABI} from '../../constants/contract';
import {truncateAddress} from '../../utils';
import {useAppSelector} from '../../hooks/useAppSelector';

const METAMASK_MESSAGE = 'Connect Meta Mask';

const WalletScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const walletInfo = useAppSelector(state => state.wallet.walletInfo);
  const {account, chainId, sdk, provider} = useSDK();
  const [signMetaMask, setSignMetaMask] = useState<string | null>(null);
  const [ethBalance, setEthBalance] = useState<string | null>(null);
  const [isloading, setIsLoading] = useState(false);
  const connectWallet = useCallback(async () => {
    setIsLoading(true);
    const sign = await sdk?.connectAndSign({msg: METAMASK_MESSAGE});
    console.log('sign===', sign);
    setSignMetaMask(sign);
  }, [sdk]);

  const fetchEthBalance = useCallback(async () => {
    if (account && sdk) {
      try {
        const balanceHex = await provider?.request({
          method: 'eth_getBalance',
          params: [account, 'latest'],
        });
        const balanceEth = utils.formatEther(balanceHex);
        setEthBalance(balanceEth);
        const web3Provider = new ethers.providers.Web3Provider(provider as any);
        const signer = web3Provider.getSigner();
        console.log('signer===', signer);
        const address = await signer.getAddress();
        console.log('📬 Address:', address);
        const contract = new ethers.Contract(
          '0x83244af0965651898756F788e08ddeE2E65795Fd',
          contractABI,
          signer,
        );
        console.log('contract===', contract);
        const [supplied, borrowed] = await contract.getMyStatus();
        console.log('Your supplied ETH:', ethers.utils.formatEther(supplied));
        console.log('Your borrowed ETH:', ethers.utils.formatEther(borrowed));
        // dispatch(setSigner(JSON.stringify(signer)));
        dispatch(
          setWalletInfo({
            balance: ethBalance,
            address: account,
            chainId: chainId,
            // sign: sign,
          }),
        );
        dispatch(setYourSupplied(ethers.utils.formatEther(supplied)));
        dispatch(
          setSupplyList([
            {
              // symbol: 'ETH',
              // name:'Ethereum',
              // balance: balanceEth,
              // apy:'1.85%',
              id: '1',
              name: 'Ethereum',
              symbol: 'ETH',
              apy: '1.85%',
              image: Images.eth,
              balance: balanceEth,
              collateral: true,
            },
          ]),
        );
        setIsLoading(false);
        console.log('finish setSupplyList ==>>>');
      } catch (error) {
        setIsLoading(false);
        console.error('Failed to fetch balance:', error);
      }
    }
  }, [account, chainId, dispatch, ethBalance, provider, sdk]);

  useEffect(() => {
    if (account) {
      console.log('account===', account);
      fetchEthBalance();
    }
  }, [account, fetchEthBalance]);

  return (
    <View style={styles.container}>
      <View
        style={{
          backgroundColor: '#292e41',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 12,
          borderRadius: 8,
          width: Dimensions.get('screen').width - 40,
        }}>
        <Image
          source={walletInfo ? Images.metamask : Images.ghost}
          style={
            walletInfo
              ? {
                  width: 200,
                  height: 160,
                  marginBottom: 12,
                }
              : styles.image
          }
          resizeMode="contain"
        />
        {!walletInfo ? (
          <>
            <Text style={styles.title}>Please, connect your wallet</Text>
            <Text style={styles.description}>
              Please connect your wallet to see your supplies, borrowings, and
              open positions.
            </Text>
            <TouchableOpacity
              onPress={connectWallet}
              style={[
                styles.button,
                {
                  marginBottom: 10,
                  backgroundColor: '#31A7FF',
                },
              ]}>
              {isloading && (
                <View style={{justifyContent: 'center', paddingLeft: 6}}>
                  <ActivityIndicator color={'#fff'} size={18} />
                </View>
              )}
              {/* <LinearGradient
                colors={['#31A7FF', '#B620E0']}
                style={styles.button}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}> */}

              <Text
                style={[styles.buttonText, {paddingLeft: isloading ? 6 : 12}]}>
                Connect wallet
              </Text>
              {/* </LinearGradient> */}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.title}>Wallet Connected</Text>
            <TouchableOpacity
              onPress={() => {
                if (walletInfo) {
                  provider?.handleDisconnect({terminate: true});
                  dispatch(setWalletInfo(null));
                }
              }}
              style={{
                marginBottom: 10,
              }}>
              <LinearGradient
                colors={['#31A7FF', '#B620E0']}
                style={styles.button}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}>
                <Text style={styles.buttonText}>
                  {truncateAddress(walletInfo?.address)}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
            <Text style={styles.description}>
              ETH: {ethBalance ?? 'Loading...'}
              {'\n'}
              {ethBalance && '$: ' + Number(ethBalance) * 1800}
            </Text>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1f24',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  image: {
    width: 240,
    height: 200,
    marginBottom: 12,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  button: {
    borderRadius: 6,
    flexDirection: 'row',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
    padding: 12,
  },
});

export default WalletScreen;
