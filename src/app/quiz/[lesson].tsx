import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ArabicTappable } from '@/components/arabic/ArabicTappable';
import { Ar, Bn } from '@/components/ui/Text';
import { Button, Card, Empty, ProgressBar, Screen, SectionTitle } from '@/components/ui/kit';
import { MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { getQuizStats, recordQuizAnswer, type QuizStat } from '@/database/queries';
import { useSettings, useTheme } from '@/hooks/useSettings';
import { useLanguage, useT } from '@/i18n';
import { audio, useAudioState } from '@/services/audio';
import { hasAudio } from '@/services/content/assets';
import { lessonItems } from '@/services/content/items';
import { lessonIn } from '@/services/content/translate';
import { buildQuestion, canQuiz, pickTargets, quizPool, type Question } from '@/services/practice/quiz';
import type { Element } from '@/types/content';

/**
 * "শুনে চিনুন": hear a recorded item, pick it from the written options. Answers are stored per item
 * (quiz_stats); two right answers in a row count as mastered. Only recorded items are asked.
 */
export default function Quiz() {
  const { lesson: lessonId } = useLocalSearchParams<{ lesson: string }>();
  const db = useSQLiteContext();
  const t = useTheme();
  const tr = useT();
  const lang = useLanguage();
  const styles = useMemo(() => createStyles(t), [t]);
  const { fontScale } = useSettings();
  const lesson = lessonIn(lessonId, lang);

  const pool = useMemo(
    () =>
      quizPool(
        lessonItems(lessonId).map((i) => i.el),
        hasAudio,
      ),
    [lessonId],
  );

  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<Element | null>(null);
  const [missed, setMissed] = useState<Element[]>([]);
  const [score, setScore] = useState(0);

  // A new round: read the stats once (unmastered items first), then fix the questions.
  useEffect(() => {
    let alive = true;
    getQuizStats(db)
      .catch(() => ({}) as Record<string, QuizStat>)
      .then((stats) => {
        if (!alive) return;
        setQuestions(pickTargets(pool, stats).map((target) => buildQuestion(target, pool)));
        setIndex(0);
        setChosen(null);
        setMissed([]);
        setScore(0);
      });
    return () => {
      alive = false;
    };
  }, [db, pool, round]);

  const q = questions?.[index];
  const finished = questions !== null && index >= questions.length;

  const playTarget = useCallback(() => {
    if (q) audio.playClip(q.target.audioId);
  }, [q]);

  // Each new question plays its sound once by itself.
  useEffect(() => {
    if (q && !chosen) playTarget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => () => audio.stopClip(), []);

  const choose = (opt: Element) => {
    if (!q) return;
    if (chosen) {
      // After answering, options can be heard to compare sounds.
      audio.playClip(opt.audioId);
      return;
    }
    const right = opt.audioId === q.target.audioId;
    setChosen(opt);
    if (right) setScore((s) => s + 1);
    else {
      setMissed((m) => [...m, q.target]);
      audio.playClip(q.target.audioId); // hear the right one again
    }
    recordQuizAnswer(db, q.target.audioId, right).catch(() => {});
  };

  const next = () => {
    setChosen(null);
    setIndex((i) => i + 1);
  };

  if (!lesson || !canQuiz(pool)) {
    return (
      <Screen>
        <Stack.Screen options={{ title: tr.screens.quiz }} />
        <Empty
          icon="microphone-off"
          text={tr.quiz.notEnough}
        />
      </Screen>
    );
  }

  const title = tr.quiz.title(lesson.label);

  if (finished) {
    const total = questions.length;
    return (
      <Screen>
        <Stack.Screen options={{ title }} />
        <Card style={{ alignItems: 'center' }}>
          <MaterialCommunityIcons name={score === total ? 'trophy-outline' : 'star-circle-outline'} size={48} color={t.gold} />
          <Bn size={20} bold align="center">
            {tr.quiz.result(score, total)}
          </Bn>
          <ProgressBar value={score / total} color={t.green} />
          <Bn size={13} color={t.muted} align="center">
            {score === total ? tr.quiz.allRight : tr.quiz.tryAgain}
          </Bn>
        </Card>

        {missed.length > 0 ? (
          <>
            <SectionTitle>{tr.quiz.missed}</SectionTitle>
            <View style={styles.missed}>
              {missed.map((el) => (
                <ArabicTappable key={el.audioId} el={el} size={Math.round(28 * fontScale)} variant="inline" />
              ))}
            </View>
          </>
        ) : null}

        <Button label={tr.quiz.playAgain} icon="refresh" onPress={() => setRound((r) => r + 1)} />
        <Button label={tr.common.back} icon="arrow-left" variant="ghost" onPress={() => router.back()} />
      </Screen>
    );
  }

  if (!q) {
    return (
      <Screen>
        <Stack.Screen options={{ title }} />
      </Screen>
    );
  }

  const short = q.options.every((o) => o.ar.length <= 6);

  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      <View style={{ gap: 4 }}>
        <Bn size={13} color={t.muted}>
          {tr.quiz.status(index + 1, questions!.length, score)}
        </Bn>
        <ProgressBar value={index / questions!.length} color={t.green} />
      </View>

      <Card style={{ alignItems: 'center', gap: space.md }}>
        <Bn size={15} bold align="center">
          {tr.quiz.prompt}
        </Bn>
        <ListenButton onPress={playTarget} />
      </Card>

      <View style={short ? styles.grid : styles.list}>
        {q.options.map((opt) => {
          const isTarget = opt.audioId === q.target.audioId;
          const state = !chosen ? 'idle' : isTarget ? 'right' : opt === chosen ? 'wrong' : 'idle';
          return (
            <Pressable
              key={opt.audioId}
              onPress={() => choose(opt)}
              accessibilityRole="button"
              accessibilityLabel={opt.ar}
              accessibilityState={{ selected: opt === chosen }}
              style={({ pressed }) => [
                styles.option,
                short && styles.optionHalf,
                state === 'right' && { backgroundColor: t.greenSoft, borderColor: t.green },
                state === 'wrong' && { backgroundColor: t.pendingBg, borderColor: t.danger },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Ar size={Math.round((short ? 40 : 28) * fontScale)}>{opt.ar}</Ar>
              {state !== 'idle' ? (
                <MaterialCommunityIcons
                  name={state === 'right' ? 'check-circle' : 'close-circle'}
                  size={22}
                  color={state === 'right' ? t.green : t.danger}
                  style={styles.mark}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {chosen ? (
        <>
          <Bn size={14} bold align="center" color={chosen.audioId === q.target.audioId ? t.green : t.danger}>
            {chosen.audioId === q.target.audioId ? tr.quiz.right : tr.quiz.wrong}
          </Bn>
          <Bn size={12} color={t.muted} align="center">
            {tr.quiz.compare}
          </Bn>
          <Button
            label={index + 1 < questions!.length ? tr.quiz.next : tr.quiz.results}
            icon="arrow-right"
            onPress={next}
          />
        </>
      ) : null}
    </Screen>
  );
}

function ListenButton({ onPress }: { onPress: () => void }) {
  const t = useTheme();
  const tr = useT();
  const styles = useMemo(() => createStyles(t), [t]);
  const playing = useAudioState((s) => s.clip.status === 'playing');
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={tr.quiz.listenAgain} style={styles.listen}>
      <MaterialCommunityIcons name={playing ? 'volume-high' : 'volume-medium'} size={40} color={t.onPrimary} />
      <Bn size={12.5} bold color={t.onPrimary}>
        {tr.quiz.listenAgain}
      </Bn>
    </Pressable>
  );
}

const createStyles = (t: Palette) =>
  StyleSheet.create({
    listen: {
      width: 112,
      height: 112,
      borderRadius: 56,
      backgroundColor: t.green,
      alignItems: 'center',
      justifyContent: 'center',
    },
    grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: space.md },
    list: { gap: space.md },
    option: {
      minHeight: MIN_TOUCH + 32,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.card,
      borderColor: t.border,
      borderWidth: 2,
      borderRadius: radius.lg,
      paddingHorizontal: space.md,
    },
    optionHalf: { width: '47%', flexGrow: 1 },
    mark: { position: 'absolute', top: 6, left: 6 },
    missed: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'center' },
  });
