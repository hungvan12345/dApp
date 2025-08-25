import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Button,
  FlatList,
  SafeAreaView,
} from 'react-native';
import {borrowableAssets} from '../../mock-data';
import FastImage from 'react-native-fast-image';

const DiscoverScreen: React.FC = () => {
  const handleBorrow = (item: any) => {};
  return (
    <SafeAreaView>
      <FlatList
        data={borrowableAssets}
        keyExtractor={item => item.symbol}
        renderItem={({item}) => (
          <View style={styles.card}>
            <FastImage source={{uri: item.icon}} style={styles.icon} />
            <View>
              <Text>{item.symbol}</Text>
              <Text>
                Tối đa vay: {item.maxBorrow} {item.symbol}
              </Text>
              <Text>Lãi suất: {item.interestRate}% APR</Text>
            </View>
            <Button title="Vay" onPress={() => handleBorrow(item)} />
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
    elevation: 3, // Android shadow
  },
  icon: {
    width: 40,
    height: 40,
    marginRight: 16,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
});

export default DiscoverScreen;
