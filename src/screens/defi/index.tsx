/* eslint-disable react-native/no-inline-styles */
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Pressable,
} from 'react-native';
import CommonHeader from '../../components/Header';
import {Colors} from '../../constants/colors';
import BaseImage from '../../components/Image';
import {Images} from '../../assests';
import BorrowList from './components/BorrowList';
import BaseModal from '../../components/Modal/BaseModal';
import {useAppSelector} from '../../hooks/useAppSelector';
import SupplyModal from '../../components/Modal/SupplyModal';
import {ethers} from 'ethers';
import {useSDK} from '@metamask/sdk-react';
import {contractABI, contractAddress} from '../../constants/contract';
// const assets = [
//   {
//     id: '1',
//     name: 'Ethereum',
//     symbol: 'ETH',
//     apy: '1.85%',
//     balance: 0,
//     image: Images.eth,
//     collateral: true,
//   },
//   {
//     id: '2',
//     name: 'Ethereum',
//     symbol: 'ETH',
//     apy: '1.85%',
//     balance: 0,
//     image: Images.eth,
//     collateral: true,
//   },
// ];
const DefiScreen: React.FC = () => {
  const {account, sdk, provider} = useSDK();
  const [visible, setVisible] = useState(false);
  const [isShow, setIsShow] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectAsset, setSelectAsset] = useState({});
  const [yourSupplied, setYourSupplied] = useState<string | null>(null);
  const [tabs, setTabs] = useState('Supply');
  const supplyArray = useAppSelector(state => state.wallet.supplyList);
  const supplieds = useAppSelector(state => state.wallet.yourSupplied);

  useEffect(() => {
    if (supplieds) {
      setYourSupplied(supplieds);
      console.log('supplieds=====', supplieds);
    } else if (yourSupplied && supplieds) {
      console.log('yourSupplied=====', yourSupplied);
      const newSupplied = Number(supplieds) + Number(yourSupplied);
      setYourSupplied(String(newSupplied));
    }
  }, [supplieds, yourSupplied]);
  // useEffect(() => {
  //   const initializeMetaMask = async () => {
  //     try {
  //       const METAMASK_MESSAGE = 'Connect Meta Mask';
  //       const sign = await sdk?.connectAndSign({msg: METAMASK_MESSAGE});
  //       console.log('123===>>>', sign);
  //       const web3Provider = new ethers.providers.Web3Provider(provider as any);
  //       const signer = web3Provider.getSigner();

  //       // Khởi tạo contract
  //       const contract = new ethers.Contract(
  //         contractAddress,
  //         contractABI,
  //         signer,
  //       );
  //       const [supplied, borrowed] = await contract.getMyStatus();
  //       console.log('Your supplied5656565655656565656 ETH:', ethers.utils.formatEther(supplied));
  //       console.log('Your borrowed ETH:', ethers.utils.formatEther(borrowed));
  //       setYourSupplied(supplied);
  //     } catch (error) {
  //       console.error('Error restoring MetaMask connection:', error);
  //     } finally {
  //     }
  //   };
  //   initializeMetaMask();
  // }, [provider, sdk]);
  // const signer = useAppSelector(state => state.wallet.signer);
  // console.log('supplyArray===', supplyArray);
  // const handleSupply = useCallback(async () => {
  //   try {
  //     if (sdk && account) {
  //       console.log('account======', account);
  //       const web3Provider = new ethers.providers.Web3Provider(provider as any);
  //       console.log('web3Provider===', web3Provider);
  //       // Kiểm tra xem ví đã kết nối đúng chưa
  //       if (provider && account) {
  //         const contract = new ethers.Contract(
  //           '0x83244af0965651898756F788e08ddeE2E65795Fd',
  //           contractABI,
  //           web3Provider, // Dùng provider
  //         );

  //         const [supplied, borrowed] = await contract.getMyStatus();
  //         console.log(
  //           'Your supplied11111 ETH:',
  //           ethers.utils.formatEther(supplied),
  //         );
  //         console.log(
  //           'Your borrowed111111111 ETH:',
  //           ethers.utils.formatEther(borrowed),
  //         );
  //       } else {
  //         console.log('Ví chưa được kết nối đúng.');
  //       }
  //     }
  //   } catch (error) {
  //     console.error('❌ Lỗi kết nối ví:', error);
  //   }
  // }, [sdk, account, provider]);

  const handleSupply = useCallback(
    async (amount: string) => {
      try {
        if (!provider || !sdk || !account) {
          throw new Error('Ví MetaMask chưa được kết nối.');
        }
        // sdk?.connect();
        setIsLoading(true);
        // Khởi tạo Web3 provider và signer
        console.log('Bat dau Start===========>>>>');
        const web3Provider = new ethers.providers.Web3Provider(provider as any);
        const signer = web3Provider.getSigner();

        // Khởi tạo contract
        const contract = new ethers.Contract(
          contractAddress,
          contractABI,
          signer,
        );

        // Parse amount sang wei (giả sử amount là ETH)
        const parsedAmount = ethers.utils.parseEther(amount.replace(',', '.'));

        // Gọi hàm supply với amount
        const tx = await contract.supply({
          value: parsedAmount, // Gửi ETH cùng giao dịch
          gasLimit: 200000, // Điều chỉnh gas nếu cần
        });

        // Đợi giao dịch hoàn tất
        const receipt = await tx.wait();
        console.log('Transaction successful:', receipt);
        if (receipt) {
          setIsLoading(false);
          setIsSuccess(true);
        }
        // Cập nhật trạng thái sau khi supply
        const [supplied, borrowed] = await contract.getMyStatus();
        console.log('Your supplied33 ETH:', ethers.utils.formatEther(supplied));
        console.log('Your borrowed ETH:', ethers.utils.formatEther(borrowed));

        // Thông báo thành công
        // return {
        //   success: true,
        //   transactionHash: receipt.transactionHash,
        // };
      } catch (error) {
        setIsLoading(false);
        console.error('Error in supply transaction:', error);
        throw new Error(
          error.message || 'Giao dịch supply thất bại. Vui lòng thử lại.',
        );
      }
    },
    [provider, sdk, account],
  );

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: Colors.base}}>
      <CommonHeader />
      <ScrollView style={styles.container}>
        {/* Header Section */}
        <View style={styles.headerRow}>
          <View style={styles.marketTitle}>
            <BaseImage source={Images.eth} width={30} height={30} />
            <Text style={styles.titleText}>Core Market</Text>
            <View style={styles.versionBadge}>
              <Text style={styles.versionText}>V3</Text>
            </View>
            {/* <Icon name="chevron-down" size={16} color="#fff" /> */}
          </View>
          <Text style={styles.description}>
            Main Ethereum market with the largest selection of assets and yield
            options
          </Text>
        </View>

        {/* Net Worth & APY */}
        <View style={styles.netContainer}>
          <View>
            <Text style={styles.netLabel}>Net worth</Text>
            <Text style={styles.netValue}>$0</Text>
          </View>
          <View>
            <Text style={styles.netLabel}>Net APY</Text>
            <Text style={styles.netValue}>--</Text>
          </View>
        </View>

        {/* Supply / Borrow Tabs */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabButton, tabs === 'Supply' && styles.activeTab]}
            onPress={() => setTabs('Supply')}>
            <Text
              style={
                tabs === 'Supply'
                  ? styles.activeTabText
                  : styles.inactiveTabText
              }>
              Supply
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, tabs === 'Borrow' && styles.activeTab]}
            onPress={() => setTabs('Borrow')}>
            <Text
              style={
                tabs === 'Borrow'
                  ? styles.activeTabText
                  : styles.inactiveTabText
              }>
              Borrow
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.viewBtn}>
          <Text style={styles.viewText}>VIEW TRANSACTIONS</Text>
        </TouchableOpacity>
        {tabs === 'Borrow' ? (
          <BorrowList
            callback={item => {
              setSelectAsset(item);
              setVisible(true);
            }}
          />
        ) : (
          <>
            {/* Your Supplies */}
            <View style={[styles.card, {padding: 8, borderRadius: 4}]}>
              <Text style={styles.cardTitle}>Your supplies</Text>
              {yourSupplied ? (
                <Text
                  style={styles.cardSub}>{`Balance: ${yourSupplied} ETH`}</Text>
              ) : (
                <Text style={styles.cardSub}>Nothing supplied yet</Text>
              )}
            </View>

            {/* Assets to Supply */}
            <View style={{backgroundColor: Colors.normal, padding: 8}}>
              <View style={styles.assetHeader}>
                <Text style={styles.cardTitle}>Assets to supply</Text>
                <TouchableOpacity>
                  {/* <Text style={styles.hideText}>Hide <Icon name="chevron-up" size={14} /></Text> */}
                </TouchableOpacity>
              </View>
              <View style={styles.warningBox}>
                {/* <Icon name="info" size={14} color="#00bcd4" /> */}
                <Text style={styles.warningText}>
                  Your Ethereum wallet is empty. Purchase or transfer assets.
                </Text>
              </View>
            </View>

            {/* <View style={styles.card}>
              <View
                style={{
                  padding: 12,
                  borderBottomWidth: 0.5,
                  borderBottomColor: 'gray',
                }}>
                <View
                  style={{
                    padding: 4,
                  }}>
                  <View style={styles.assetRow}>
                    <BaseImage source={Images.eth} width={32} height={32} />
                    <View style={styles.assetInfo}>
                      <Text style={styles.assetName}>Ethereum</Text>
                      <Text style={styles.assetSub}>ETH</Text>
                    </View>
                    <View style={{marginLeft: 'auto'}}>
                      <Text style={styles.assetDetail}>Supply balance: 0</Text>
                      <Text style={styles.assetDetail}>Supply APY: 1.85%</Text>
                      <Text style={styles.assetDetail}>
                        Can be collateral ✅
                      </Text>
                    </View>
                  </View>
                  <View style={{flexDirection: 'row'}}>
                    <TouchableOpacity
                      style={{
                        backgroundColor: Colors.normal,
                        padding: 8,
                        paddingHorizontal: 14,
                        borderRadius: 4,
                        marginTop: 8,
                      }}>
                      <Text style={{color: Colors.white}}>{'Supply'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
              <View
                style={{
                  padding: 12,
                  borderBottomWidth: 0.5,
                  borderBottomColor: 'gray',
                }}>
                <View
                  style={{
                    padding: 4,
                  }}>
                  <View style={styles.assetRow}>
                    <BaseImage source={Images.eth} width={32} height={32} />
                    <View style={styles.assetInfo}>
                      <Text style={styles.assetName}>Ethereum</Text>
                      <Text style={styles.assetSub}>ETH</Text>
                    </View>
                    <View style={{marginLeft: 'auto'}}>
                      <Text style={styles.assetDetail}>Supply balance: 0</Text>
                      <Text style={styles.assetDetail}>Supply APY: 1.85%</Text>
                      <Text style={styles.assetDetail}>
                        Can be collateral ✅
                      </Text>
                    </View>
                  </View>
                  <View style={{flexDirection: 'row'}}>
                    <TouchableOpacity
                      style={{
                        backgroundColor: Colors.normal,
                        padding: 8,
                        paddingHorizontal: 14,
                        borderRadius: 4,
                        marginTop: 8,
                      }}>
                      <Text style={{color: Colors.white}}>{'Supply'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View> */}
            <FlatList
              scrollEnabled={false}
              data={supplyArray}
              keyExtractor={item => item.id}
              renderItem={({item}) => (
                <View style={styles.card}>
                  <View style={{padding: 8}}>
                    <View style={styles.assetRow}>
                      <BaseImage source={item.image} width={32} height={32} />
                      <View style={styles.assetInfo}>
                        <Text style={styles.assetName}>{item.name}</Text>
                        <Text style={styles.assetSub}>{item.symbol}</Text>
                      </View>
                      <View style={{marginLeft: 'auto'}}>
                        <Text style={styles.assetDetail}>
                          Wallet balance: {item.balance}
                        </Text>
                        <Text style={styles.assetDetail}>
                          Supply APY: {item.apy}
                        </Text>
                        <Text style={styles.assetDetail}>
                          Can be collateral {item.collateral ? '✅' : '❌'}
                        </Text>
                      </View>
                    </View>
                    <View style={{flexDirection: 'row'}}>
                      <Pressable
                        onPress={() => {
                          setSelectAsset(item);
                          setIsShow(true);
                          // console.log('da supply===>>>');
                          // handleSupply();
                        }}
                        style={styles.supplyButton}>
                        <Text style={{color: Colors.white}}>Supply</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              )}
              // ListHeaderComponent={renderHeader}
              contentContainerStyle={{}}
            />
          </>
        )}
      </ScrollView>
      <BaseModal
        isVisible={visible}
        onClose={() => setVisible(false)}
        asset={selectAsset.symbol}
      />
      <SupplyModal
        isVisible={isShow}
        onClose={() => setIsShow(false)}
        asset={selectAsset.symbol}
        isLoading={isLoading}
        isSuccess={isSuccess}
        handleSuccess={setIsSuccess}
        available={selectAsset.balance}
        callback={async (amount: string) => {

          if (isSuccess) {
            const web3Provider = new ethers.providers.Web3Provider(
              provider as any,
            );
            const signer = web3Provider.getSigner();
            const contract = new ethers.Contract(
              contractAddress,
              contractABI,
              signer,
            );
            const [supplied, borrowed] = await contract.getMyStatus();
            console.log(
              'Your supplied ETH:',
              ethers.utils.formatEther(supplied),
            );
            setYourSupplied(ethers.utils.formatEther(supplied));
          }else{
          handleSupply(amount);
          }
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e2f',
    padding: 16,
  },
  headerRow: {
    marginBottom: 16,
  },
  marketTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  titleText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  versionBadge: {
    backgroundColor: '#7b61ff',
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  versionText: {
    color: '#fff',
    fontSize: 12,
  },
  description: {
    color: '#ccc',
    marginTop: 4,
  },
  netContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  netLabel: {
    color: '#aaa',
    fontSize: 12,
  },
  netValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: 12,
    backgroundColor: Colors.normal,
    borderRadius: 6,
  },
  activeTab: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  inactiveTab: {
    flex: 1,
    borderColor: '#444',
    // borderWidth: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginLeft: 8,
  },
  activeTabText: {
    color: '#000',
    fontWeight: 'bold',
  },
  inactiveTabText: {
    color: '#aaa',
  },
  viewBtn: {
    alignSelf: 'flex-end',
    marginBottom: 12,
  },
  viewText: {
    color: '#aaa',
    fontSize: 12,
  },
  card: {
    backgroundColor: '#2b2b3d',
    // padding: 16,
    // borderRadius: 12,
    marginBottom: 16,
  },
  cardTitle: {
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  cardSub: {
    color: '#aaa',
  },
  assetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.normal,
  },
  hideText: {
    color: '#aaa',
    fontSize: 12,
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#102a33',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  warningText: {
    color: '#00bcd4',
    fontSize: 12,
    flex: 1,
  },
  assetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    // backgroundColor:'red'
  },
  assetInfo: {
    marginLeft: 12,
  },
  assetName: {
    color: '#fff',
    fontWeight: '600',
  },
  assetSub: {
    color: '#aaa',
    fontSize: 12,
  },
  assetDetail: {
    color: '#ccc',
    fontSize: 12,
    marginTop: 2,
  },
  tabButton: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  supplyButton: {
    backgroundColor: Colors.normal,
    padding: 8,
    paddingHorizontal: 14,
    borderRadius: 4,
    marginTop: 8,
  },
});

export default DefiScreen;
