const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts } = defaultConfig.resolver;

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const nodeLibs = require('node-libs-react-native');
const config = {
  transformer: {
    // babelTransformerPath: require.resolve(
    //   'react-native-svg-transformer/react-native',
    // ),
    experimentalImportSupport: false,
    inlineRequires: true,
  },
  resolver: {
    extraNodeModules: {
      ...nodeLibs,
      // ...monorepoMetroTools.extraNodeModules,
     'node:crypto': nodeLibs.crypto,
    },
    // assetExts: assetExts.filter(ext => ext !== 'svg'),
    // sourceExts: [...sourceExts, 'svg'],
  },
};

module.exports = mergeConfig(defaultConfig, config);
