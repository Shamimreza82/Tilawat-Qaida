import { Image } from 'expo-image';

/** The app logo (tilework star with qaf). Always shown beside the app name, so screen readers skip it. */
export function AppLogo({ size = 88 }: { size?: number }) {
  return (
    <Image
      source={require('@/assets/images/splash-icon.png')}
      style={{ width: size, height: size }}
      contentFit="contain"
      transition={0}
      accessible={false}
    />
  );
}
