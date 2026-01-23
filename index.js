/*
* @providesModule react-native-call-detection
*/
import {
  NativeModules,
  NativeEventEmitter,
  Platform,
  PermissionsAndroid
} from 'react-native'
export const permissionDenied = 'PERMISSION DENIED'

// Use the new registerCallableModule API that works with both old bridge and New Architecture (Bridgeless)
// This fixes "BatchedBridge.registerCallableModule is not a function" error on React Native 0.79+
const registerCallableModule = require('react-native/Libraries/Core/registerCallableModule').default

const NativeCallDetector = NativeModules.CallDetectionManager
const NativeCallDetectorAndroid = NativeModules.CallDetectionManagerAndroid

var CallStateUpdateActionModule = require('./CallStateUpdateActionModule')
registerCallableModule('CallStateUpdateActionModule', CallStateUpdateActionModule)

// https://stackoverflow.com/questions/13154445/how-to-get-phone-number-from-an-incoming-call : Amjad Alwareh's answer.
const requestPermissionsAndroid = (permissionMessage) => {
  const requiredPermission = Platform.constants.Release >= 9
    ? PermissionsAndroid.PERMISSIONS.READ_CALL_LOG
    : PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE
  return PermissionsAndroid.check(requiredPermission)
    .then((gotPermission) => gotPermission
      ? true
      : PermissionsAndroid.request(requiredPermission, permissionMessage)
        .then((result) => result === PermissionsAndroid.RESULTS.GRANTED)
    )
}

class CallDetectorManager {

  subscription;
  callback
  constructor(callback, readPhoneNumberAndroid = false, permissionDeniedCallback = () => { }, permissionMessage = {
    title: 'Phone State Permission',
    message: 'This app needs access to your phone state in order to react and/or to adapt to incoming calls.'
  }) {
    this.callback = callback
    if (Platform.OS === 'ios') {
      NativeCallDetector && NativeCallDetector.startListener()
      this.subscription = new NativeEventEmitter(NativeCallDetector)
      this.subscription.addListener('PhoneCallStateUpdate', callback);
    }
    else {
      if (NativeCallDetectorAndroid) {
        // Always request READ_PHONE_STATE permission on Android since TelephonyManager requires it
        // This prevents crashes on Android 10+ where the permission must be granted at runtime
        requestPermissionsAndroid(permissionMessage)
          .then((permissionGrantedReadState) => {
            if (permissionGrantedReadState) {
              // Only start the listener if permission was granted
              NativeCallDetectorAndroid.startListener();
            } else {
              permissionDeniedCallback(permissionDenied)
            }
          })
          .catch(permissionDeniedCallback)
      }
      CallStateUpdateActionModule.callback = callback
    }
  }

  dispose() {
    NativeCallDetector && NativeCallDetector.stopListener()
    NativeCallDetectorAndroid && NativeCallDetectorAndroid.stopListener()
    CallStateUpdateActionModule.callback = undefined
    if (this.subscription) {
      this.subscription.removeAllListeners('PhoneCallStateUpdate');
      this.subscription = undefined
    }
  }
}
export default module.exports = CallDetectorManager;
