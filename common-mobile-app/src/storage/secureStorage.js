import * as Keychain from 'react-native-keychain';

const SERVICE_KEY = 'com.pocketmoney.common.session';
let cachedSession;

export async function saveSession(session) {
  cachedSession = session;
  await Keychain.setGenericPassword('session', JSON.stringify(session), {
    service: SERVICE_KEY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getSession() {
  if (cachedSession !== undefined) {
    return cachedSession;
  }
  try {
    const credentials = await Keychain.getGenericPassword({ service: SERVICE_KEY });
    if (!credentials) {
      cachedSession = null;
      return null;
    }
    cachedSession = JSON.parse(credentials.password);
    return cachedSession;
  } catch {
    cachedSession = null;
    return null;
  }
}

export async function clearSession() {
  cachedSession = null;
  await Keychain.resetGenericPassword({ service: SERVICE_KEY });
}
