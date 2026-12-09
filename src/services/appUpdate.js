import { Capacitor } from '@capacitor/core';
import { AppUpdate, AppUpdateAvailability, FlexibleUpdateInstallStatus } from '@capawesome/capacitor-app-update';

let updateCheckStarted = false;

/**
 * Ask Google Play to check for a newer Android build once per app launch.
 * Browser/Vite runs and development builds are intentionally ignored because
 * Google Play in-app updates only work for Play-distributed Android builds.
 */
export async function checkForPlayUpdate() {
  if (updateCheckStarted || Capacitor.getPlatform() !== 'android') return;
  updateCheckStarted = true;

  try {
    const info = await AppUpdate.getAppUpdateInfo();

    if (info.installStatus === FlexibleUpdateInstallStatus.DOWNLOADED) {
      await AppUpdate.completeFlexibleUpdate();
      return;
    }

    if (info.updateAvailability !== AppUpdateAvailability.UPDATE_AVAILABLE) return;

    // Critical/high-priority Play releases can use the blocking flow. Normal
    // releases download in the background and restart once Play has finished.
    if (info.updatePriority >= 4 && info.immediateUpdateAllowed) {
      await AppUpdate.performImmediateUpdate();
      return;
    }

    if (info.flexibleUpdateAllowed) {
      const listener = await AppUpdate.addListener('onFlexibleUpdateStateChange', async ({ installStatus }) => {
        if (installStatus === FlexibleUpdateInstallStatus.DOWNLOADED) {
          await listener.remove();
          await AppUpdate.completeFlexibleUpdate();
        }
      });
      await AppUpdate.startFlexibleUpdate();
    }
  } catch (error) {
    // Update availability must never prevent the user from opening the app.
    console.warn('[app-update] Google Play update check failed', error);
  }
}
