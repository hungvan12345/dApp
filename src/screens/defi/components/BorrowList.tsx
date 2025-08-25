import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {borrowAssets} from '../../../mock-data';

const BorrowList = ({callback}) => {
  return (
    <FlatList
      scrollEnabled={false}
      data={borrowAssets}
      keyExtractor={item => item.symbol}
      contentContainerStyle={styles.container}
      // eslint-disable-next-line react/no-unstable-nested-components
      ListHeaderComponent={() => (
        <Text style={styles.title}>Assets to borrow</Text>
      )}
      renderItem={({item}) => (
        <View style={styles.row}>
          <Image source={item.icon} style={styles.icon} />
          <View style={styles.assetInfo}>
            <Text style={styles.symbol}>{item.symbol}</Text>
            <Text style={styles.available}>Available: {item.available}</Text>
          </View>
          <Text style={styles.apy}>
            {item.apyRange ? `${item.apyRange}%` : `${item.apy}%`}
          </Text>
          <TouchableOpacity style={styles.button} onPress={()=>{
            callback(item);
          }}>
            <Text style={styles.buttonText}>Borrow</Text>
          </TouchableOpacity>
          {/* <TouchableOpacity style={[styles.button, {backgroundColor: '#555'}]}>
            <Text style={styles.buttonText}>Details</Text>
          </TouchableOpacity> */}
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: {padding: 16, backgroundColor: '#0d111c'},
  title: {fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 12},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1c2030',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  icon: {width: 32, height: 32, marginRight: 10},
  assetInfo: {flex: 1},
  symbol: {color: '#fff', fontWeight: '600', fontSize: 16},
  available: {color: '#aaa', fontSize: 12},
  apy: {color: '#fff',  textAlign: 'right'},
  button: {
    marginLeft: 8,
    backgroundColor: '#2e6ddf',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  buttonText: {color: '#fff', fontWeight: 'bold', fontSize: 12},
});

export default BorrowList;
