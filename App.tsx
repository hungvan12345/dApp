// import "./global.css";
// import "react-native-reanimated";
import 'node-libs-react-native/globals';
import 'react-native-url-polyfill/auto';
import 'react-native-get-random-values';
import 'react-native-gesture-handler';
import {Provider} from 'react-redux';
import {store} from './src/store';
import React from 'react';
import Navigation from './src/navigation';
import {MetaMaskProvider} from '@metamask/sdk-react';
import { Linking } from 'react-native';
export default function App() {
  let canOpenLink = true;
  return (
    <Provider store={store}>
      <MetaMaskProvider
        sdkOptions={{
          useDeeplink: true,
          dappMetadata: {
            name: 'crysfi',
            url: 'https://example.com',
          },
          // timer: BackgroundTimer,
          logging: {developerMode: true},
          checkInstallationImmediately: false,
          preferDesktop: false,
          openDeeplink: (link: string, _target?: string) => {
            canOpenLink && Linking.openURL(link);
          },
        }}>
        <Navigation />
      </MetaMaskProvider>
    </Provider>
  );
}
