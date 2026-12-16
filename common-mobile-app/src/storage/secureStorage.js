import * as Keychain from 'react-native-keychain';

const SERVICE_KEY = 'com.pocketmoney.common.session';

export async function saveSession(session) {
  await Keychain.setGenericPassword('session', JSON.stringify(session), {
    service: SERVICE_KEY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getSession() {
  const credentials = await Keychain.getGenericPassword({ service: SERVICE_KEY });
  if (!credentials) return null;
  try {
    return JSON.parse(credentials.password);
  } catch {
    return null;
  }
}

export async function clearSession() {
  await Keychain.resetGenericPassword({ service: SERVICE_KEY });
}
