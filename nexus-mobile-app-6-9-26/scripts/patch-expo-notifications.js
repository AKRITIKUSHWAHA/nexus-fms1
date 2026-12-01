const fs = require('fs');
const path = require('path');

const baseBuild = path.join(__dirname, '..', 'node_modules', 'expo-notifications', 'build');
const baseSrc = path.join(__dirname, '..', 'node_modules', 'expo-notifications', 'src');

function patchWarnOfExpoGo(filePath) {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('throw new Error(message);')) {
      content = content.replace('throw new Error(message);', 'didWarn = true;\n            console.warn(message);');
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('[patch-expo-notifications] Patched warnOfExpoGo:', filePath);
    }
  }
}

function patchTopicSubscription(filePath) {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes("requireNativeModule('ExpoTopicSubscriptionModule')")) {
      content = `import { requireOptionalNativeModule } from 'expo-modules-core';
const fallback = {
    addListener: () => { },
    removeListeners: () => { },
    subscribeToTopicAsync: () => Promise.resolve(null),
    unsubscribeFromTopicAsync: () => Promise.resolve(null),
};
export default requireOptionalNativeModule('ExpoTopicSubscriptionModule') || fallback;
`;
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('[patch-expo-notifications] Patched TopicSubscriptionModule:', filePath);
    }
  }
}

function patchPushTokenManager(filePath) {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes("requireNativeModule('ExpoPushTokenManager')")) {
      content = `import { requireOptionalNativeModule } from 'expo-modules-core';
const fallback = {
    addListener: () => { },
    removeListeners: () => { },
    getDevicePushTokenAsync: () => Promise.resolve(null),
};
export default requireOptionalNativeModule('ExpoPushTokenManager') || fallback;
`;
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('[patch-expo-notifications] Patched PushTokenManager:', filePath);
    }
  }
}

function patchServerRegistration(filePath) {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes("requireNativeModule('NotificationsServerRegistrationModule')")) {
      content = `import { requireOptionalNativeModule } from 'expo-modules-core';
const fallback = {
    getRegistrationInfoAsync: () => Promise.resolve(null),
    setRegistrationInfoAsync: () => Promise.resolve(null),
};
export default requireOptionalNativeModule('NotificationsServerRegistrationModule') || fallback;
`;
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('[patch-expo-notifications] Patched ServerRegistrationModule:', filePath);
    }
  }
}

patchWarnOfExpoGo(path.join(baseBuild, 'warnOfExpoGoPushUsage.js'));
patchWarnOfExpoGo(path.join(baseSrc, 'warnOfExpoGoPushUsage.ts'));
patchTopicSubscription(path.join(baseBuild, 'TopicSubscriptionModule.android.js'));
patchPushTokenManager(path.join(baseBuild, 'PushTokenManager.native.js'));
patchServerRegistration(path.join(baseBuild, 'ServerRegistrationModule.native.js'));
