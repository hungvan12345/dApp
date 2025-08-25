import {DefaultTheme, NavigationContainer} from '@react-navigation/native';
import RootStack from './RootStack';
import React from 'react';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
  },
};

export default function Navigation() {
  const linking = {
    prefixes: ['jfoxapp://open'],
    config: {
      screens: {
        // RankScreen: 'rank',
        // Overview: 'onSignMessage',
        // Profile: 'profile/:userId',
      },
    },
  };

  return (
    <NavigationContainer theme={navTheme} linking={linking}>
      <RootStack />
    </NavigationContainer>
  );
}
