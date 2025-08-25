import React, {useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  Modal,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '../../constants/colors';

const SupplyModal = ({
  isVisible,
  onClose,
  asset = 'USDT',
  available = 2.82,
  callback,
  isLoading,
  isSuccess,
  handleSuccess,
}) => {
  const borrowRef = useRef<TextInput>(null);
  const [amount, setAmount] = useState('');
  //  () => {
  //   const heath = (Number(amount) * 0.5) / 50;
  // };
  console.log('isSuccess===', isSuccess);
  const health = useMemo(() => {
    // Health Factor = (Giá trị tài sản thế chấp * hệ số thế chấp) / Giá trị khoản vay
    return (Number(amount.replace(',', '.')) * 1.85) / 1;
  }, [amount]);

  const handleAmount = (text: string) => {
    if (Number(text) > Number(available)) {
      setAmount(String(available));
    } else {
      setAmount(text);
    }
  };
  return (
    <Modal visible={isVisible} transparent animationType="fade">
      <TouchableWithoutFeedback
        onPress={() => {
          Keyboard.dismiss();
          // handleSuccess(false);
        }}>
        <View
          //eslint-disable-next-line react-native/no-inline-styles
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            paddingHorizontal: 24,
          }}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <Text style={styles.title}>Supply {asset}</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.close}>✕</Text>
              </TouchableOpacity>
            </View>
            {!isSuccess ? (
              <>
                <View style={styles.amountBox}>
                  <View style={styles.amountRow}>
                    <TextInput
                      ref={borrowRef}
                      value={amount}
                      onChangeText={handleAmount}
                      style={styles.amountInput}
                      placeholder="0.00"
                      // onChangeText={()=>{}}
                      keyboardType="decimal-pad"
                      placeholderTextColor="#888"
                    />
                    <View style={styles.assetInfo}>
                      <Image
                        source={{
                          uri: 'https://cryptologos.cc/logos/tether-usdt-logo.png',
                        }}
                        style={styles.assetIcon}
                      />
                      <Text style={styles.assetText}>{asset}</Text>
                    </View>
                  </View>
                  <Text style={styles.subInfo}>
                    Available {available}{' '}
                    <Text
                      onPress={() => {
                        // onChangeText(available);
                        setAmount(String(available));
                      }}
                      style={styles.max}>
                      MAX
                    </Text>
                  </Text>
                </View>

                <View style={styles.section}>
                  <Text style={styles.label}>Transaction overview</Text>
                  <View style={styles.healthBox}>
                    <Text style={styles.healthLabel}>Health factor</Text>
                    <Text style={styles.healthValue}>
                      ∞
                      {/* {amount && (
                        <Text
                          style={[
                            styles.healthValue,
                            {color: health < 1 ? 'red' : ''},
                          ]}>
                          - {health}
                        </Text>
                      )} */}
                    </Text>
                  </View>
                  <Text style={styles.liquidation}>
                    Liquidation at &lt; 1.0
                  </Text>
                </View>

                <Text style={styles.gasInfo}>
                  ⛽️ ${Math.round(Number(0.00063 * 1800)).toFixed(2)}
                </Text>

                <View style={styles.alertBox}>
                  <Text style={styles.alertTitle}>⚠️ Attention:</Text>
                  <Text style={styles.alertContent}>
                    Parameter changes via governance can alter your account
                    health factor and risk of liquidation. Follow the{' '}
                    <Text style={{textDecorationLine: 'underline'}}>
                      Aave governance forum
                    </Text>{' '}
                    for updates.
                  </Text>
                </View>
              </>
            ) : (
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: 300,
                  maxHeight: 500,
                  width: 350,
                }}>
                <Text
                  style={{
                    color: '#fff',
                  }}>{`Congratution with: ${amount}`}</Text>
              </View>
            )}
            <TouchableOpacity
              // disabled={isLoading}
              style={styles.disabledButton}
              onPress={() => {
                callback(amount);
                if (isSuccess) {
                  handleSuccess(false);
                }
              }}>
              {isLoading && <ActivityIndicator color={'black'} />}
              <Text style={styles.buttonText}> Enter an amount</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    backgroundColor: '#1e2235',
    borderRadius: 12,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {color: '#fff', fontSize: 18, fontWeight: 'bold'},
  close: {color: '#ccc', fontSize: 20},
  amountBox: {marginTop: 20},
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#444',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  amountInput: {
    flex: 1,
    color: '#fff',
    fontSize: 20,
    paddingVertical: 10,
  },
  assetInfo: {flexDirection: 'row', alignItems: 'center'},
  assetIcon: {width: 24, height: 24, marginRight: 4},
  assetText: {color: '#fff', fontSize: 16},
  subInfo: {color: '#888', marginTop: 4, fontSize: 12},
  max: {color: '#6fa8dc', fontWeight: 'bold'},

  section: {marginTop: 24},
  label: {color: '#ccc', fontSize: 14, marginBottom: 6},
  healthBox: {
    backgroundColor: '#2a2e45',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  healthLabel: {color: '#aaa'},
  healthValue: {color: '#0f0', fontWeight: 'bold'},
  liquidation: {color: '#888', fontSize: 12, marginTop: 4},

  gasInfo: {color: '#aaa', marginTop: 16, marginBottom: 12},

  alertBox: {
    backgroundColor: '#0f1d29',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  alertTitle: {color: '#4ec9f0', fontWeight: 'bold'},
  alertContent: {color: '#ccc', marginTop: 4, fontSize: 13},

  disabledButton: {
    backgroundColor: Colors.white,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  buttonText: {color: 'black', fontWeight: 'bold'},
});

export default SupplyModal;
