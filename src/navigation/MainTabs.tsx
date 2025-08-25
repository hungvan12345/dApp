import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
// import CustomTabBar from './TabBar/CustomTabBar';
import DashboardScreen from '../screens/dashboard';
import DefiScreen from '../screens/defi';
import WalletScreen from '../screens/wallet';
import DiscoverScreen from '../screens/discover';
import FastImage from 'react-native-fast-image';
import {Image, StyleSheet, View} from 'react-native';
import {Images} from '../assests';

const Tab = createBottomTabNavigator();

// const renderCustomTabBar = (props: any) => <CustomTabBar {...props} />;
const getIcon = (name: string) => {
  const icons: any = {
    dashboard: Images.home,
    defi: Images.pig,
    wallet: Images.wallet,
    discover: Images.discover,
  };

  return icons[name];
};
export default function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="dashboard"
      screenOptions={({route}) => ({
        headerShown: false,
        // eslint-disable-next-line react/no-unstable-nested-components
        tabBarIcon: ({focused, size}) => {
          return (
            <View
              style={[
                styles.iconContainer,
                focused && styles.activeBackground,
              ]}>
              <Image
                source={getIcon(route.name)}
                style={{width: size * 0.8, height: size * 0.8, tintColor:focused ? '#fff' : 'blue'}}
                resizeMode="contain"

              />
            </View>
          );
        },
        tabBarShowLabel: false,
      })}>
      <Tab.Screen name="dashboard" component={DashboardScreen} />
      <Tab.Screen name="defi" component={DefiScreen} />
      <Tab.Screen name="wallet" component={WalletScreen} />
      <Tab.Screen name="discover" component={DiscoverScreen} />
    </Tab.Navigator>
  );
}
const styles = StyleSheet.create({
  iconContainer: {
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  activeBackground: {
    backgroundColor: '#007AFF',
  },
});
