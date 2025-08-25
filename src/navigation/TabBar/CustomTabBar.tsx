import React from 'react';
import {View, TouchableOpacity, Text, StyleSheet} from 'react-native';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import DashboardScreen from '../../screens/dashboard';
import DefiScreen from '../../screens/defi';
import WalletScreen from '../../screens/wallet';
import DiscoverScreen from '../../screens/discover';

const icons = {
  dashboard: () => <DashboardScreen />,
  defi: () => <DefiScreen />,
  wallet: () => <WalletScreen />,
  discover: () => <DiscoverScreen />,
};
interface Props extends BottomTabBarProps {}
export default function CustomTabBar({state, navigation}: Props) {
  return (
    <View style={[styles.tabContainer]}>
      {state.routes.map((route, index) => {
        const label = route.name;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const IconComponent = icons[route.name as keyof typeof icons];
        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={[styles.tabButton, isFocused && styles.activeTab]}>
            <View>{IconComponent()}</View>

            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              allowFontScaling={false}
              style={[styles.label, isFocused && {color: '#fff'}]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    marginHorizontal: 16,
    flexDirection: 'row',
    backgroundColor: '#4cc9f0',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  tabButton: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    minWidth: 64,
    borderRadius: 16,
  },
  activeTab: {
    backgroundColor: '#40B5DB',
  },
  label: {
    fontSize: 12,
    color: '#fff',
  },
});
