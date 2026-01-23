const { AndroidConfig, createRunOncePlugin } = require('@expo/config-plugins')
const pkg = require('react-native-call-detection/package.json')


const withCallDetector = (config) => {
  return config
}

module.exports = createRunOncePlugin(withCallDetector, pkg.name, pkg.version)
