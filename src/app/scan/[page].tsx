import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SCAN_ASPECT } from '@/components/reader/PageView';
import { Bn } from '@/components/ui/Text';
import { bnNum, colors, space } from '@/constants/theme';
import { scanFor } from '@/services/content/assets';
import { FIRST_PAGE, isValidPage } from '@/services/content/pages';

const MIN = 1;
const MAX = 5;

/** Original book page, full screen, pinch to zoom (1×–5×), drag to move, double-tap to zoom in/out. */
export default function ScanViewer() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const n = isValidPage(Number(page)) ? Number(page) : FIRST_PAGE;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const savedTx = useSharedValue(0);
  const savedTy = useSharedValue(0);

  // Image box (contain) — used to stop panning past the edges.
  const imgW = Math.min(width, height * SCAN_ASPECT);
  const imgH = imgW / SCAN_ASPECT;

  const clamp = (v: number, lim: number) => {
    'worklet';
    return Math.max(-lim, Math.min(lim, v));
  };

  const pinch = usePinchGesture({
    onUpdate: (e) => {
      scale.value = Math.max(MIN * 0.9, Math.min(MAX, savedScale.value * e.scale));
    },
    onDeactivate: () => {
      const s = Math.max(MIN, Math.min(MAX, scale.value));
      scale.value = withTiming(s);
      savedScale.value = s;
      if (s === 1) {
        tx.value = withTiming(0);
        ty.value = withTiming(0);
        savedTx.value = 0;
        savedTy.value = 0;
      }
    },
  });

  const pan = usePanGesture({
    onUpdate: (e) => {
      const limX = Math.max(0, (imgW * scale.value - width) / 2);
      const limY = Math.max(0, (imgH * scale.value - height) / 2);
      tx.value = clamp(savedTx.value + e.translationX, limX);
      ty.value = clamp(savedTy.value + e.translationY, limY);
    },
    onDeactivate: () => {
      savedTx.value = tx.value;
      savedTy.value = ty.value;
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onDeactivate: () => {
      const next = scale.value > 1.2 ? 1 : 2.5;
      scale.value = withTiming(next);
      savedScale.value = next;
      if (next === 1) {
        tx.value = withTiming(0);
        ty.value = withTiming(0);
        savedTx.value = 0;
        savedTy.value = 0;
      }
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);

  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }));

  return (
    <View style={styles.root}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.stage, animated]}>
          <Image
            source={scanFor(n)}
            style={{ width: imgW, height: imgH }}
            contentFit="contain"
            accessibilityLabel={`মূল বইয়ের পৃষ্ঠা ${bnNum(n)}`}
          />
        </Animated.View>
      </GestureDetector>

      <View style={[styles.top, { paddingTop: insets.top + space.sm }]}>
        <Bn size={15} bold color={colors.white}>
          মূল বই — পৃষ্ঠা {bnNum(n)}
        </Bn>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="বন্ধ করুন" style={styles.close}>
          <MaterialCommunityIcons name="close" size={26} color={colors.white} />
        </Pressable>
      </View>
      <View style={[styles.hint, { paddingBottom: insets.bottom + space.md }]} pointerEvents="none">
        <Bn size={12} color="#ddd" align="center">
          দুই আঙুলে বড়-ছোট করুন • দুইবার চাপ দিলে জুম
        </Bn>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  hint: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});
