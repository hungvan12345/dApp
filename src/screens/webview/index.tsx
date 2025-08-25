import { useRoute } from '@react-navigation/native';
import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const WebViewScreen: React.FC<any> = () => {
  const url = useRoute()?.params?.url;
  console.log('Webviewwwwww', url);
  return (
    <SafeAreaView style={styles.container}>
      <WebView 
        source={{ uri: url }} 
        style={{ flex: 1 }} 
        scrollEnabled={true}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:'black',
    marginTop:60
  },
});

export default WebViewScreen;