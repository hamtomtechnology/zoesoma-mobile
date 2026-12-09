import { Preferences } from '@capacitor/preferences';

const TOKEN_KEY = 'zoe_soma_mobile_token';
const USER_KEY = 'zoe_soma_mobile_user';
const ONBOARDING_KEY = 'zoe_soma_mobile_onboarding_complete';

export async function getSession() {
  const [{ value: token }, { value: user }] = await Promise.all([
    Preferences.get({ key: TOKEN_KEY }),
    Preferences.get({ key: USER_KEY })
  ]);
  return { token, user: user ? JSON.parse(user) : null };
}

export async function saveSession(token, user) {
  await Promise.all([
    Preferences.set({ key: TOKEN_KEY, value: token }),
    Preferences.set({ key: USER_KEY, value: JSON.stringify(user) })
  ]);
}

export async function clearSession() {
  await Promise.all([Preferences.remove({ key: TOKEN_KEY }), Preferences.remove({ key: USER_KEY })]);
}

export async function getOnboardingComplete() {
  const { value } = await Preferences.get({ key: ONBOARDING_KEY });
  return value === 'true';
}

export async function markOnboardingComplete() {
  await Preferences.set({ key: ONBOARDING_KEY, value: 'true' });
}

export async function clearOnboardingComplete() {
  await Preferences.remove({ key: ONBOARDING_KEY });
}
