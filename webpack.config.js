const { withExpo } = require('@expo/webpack-config');
const path = require('path');

module.exports = function (env, argv) {
  const config = withExpo(env, argv);

  config.resolve.alias = {
    ...(config.resolve.alias || {}),
    'react-native-maps': path.resolve(__dirname, 'web', 'shims', 'react-native-maps.js'),
  };

  config.resolve.extensions = [...(config.resolve.extensions || []), '.wasm'];

  config.module.rules.push({
    test: /\.wasm$/,
    type: 'asset/resource',
  });

  config.experiments = {
    ...(config.experiments || {}),
    asyncWebAssembly: true,
  };

  return config;
};