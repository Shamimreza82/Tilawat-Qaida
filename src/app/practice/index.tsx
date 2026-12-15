import { router } from 'expo-router';

import { Bn } from '@/components/ui/Text';
import { Row, Screen } from '@/components/ui/kit';
import { bnNum, colors } from '@/constants/theme';
import { LESSONS, isCurated, pagesOfLesson } from '@/services/content/pages';

/** Choose a lesson to practise. Only lessons with digitized pages have tappable items yet. */
export default function PracticeIndex() {
  return (
    <Screen>
      <Bn size={14} color={colors.inkSoft}>
        পাঠ বেছে নিন। প্রতিটি হরফ চাপুন, মনোযোগ দিয়ে শুনুন, তারপর নিজে বলুন।
      </Bn>
      {LESSONS.map((l) => {
        const ready = pagesOfLesson(l.id).filter(isCurated).length;
        return (
          <Row
            key={l.id}
            icon={ready ? 'gesture-tap' : 'progress-clock'}
            title={l.label}
            subtitle={ready ? `${bnNum(ready)}টি ডিজিটাল পৃষ্ঠা থেকে` : 'ডিজিটাইজেশন চলছে'}
            onPress={ready ? () => router.push({ pathname: '/practice/[lesson]', params: { lesson: l.id } }) : undefined}
          />
        );
      })}
    </Screen>
  );
}
