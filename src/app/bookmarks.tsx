import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Bn } from '@/components/ui/Text';
import { Button, Card, Empty, Screen } from '@/components/ui/kit';
import { bnNum, fonts, MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { getBookmarks, setBookmarkNote, toggleBookmark } from '@/database/queries';
import { useTheme } from '@/hooks/useSettings';
import { useUserQuery } from '@/hooks/useUserQuery';
import { getLesson, getPage, printedFromId } from '@/services/content/pages';
import type { PageId } from '@/types/content';

/** Ready-made labels; the learner can also type their own. */
const LABELS = ['আমার দুর্বল হরফ', 'আবার পড়ব', 'উস্তাদকে জিজ্ঞেস করব', 'মুখস্থ করব'];
const MAX_NOTE = 80;

export default function Bookmarks() {
  const db = useSQLiteContext();
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  const marks = useUserQuery(getBookmarks, []);
  const [editing, setEditing] = useState<PageId | null>(null);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<string | null>(null);

  if (marks.length === 0) {
    return (
      <Screen>
        <Empty icon="bookmark-outline" text={'কোনো বুকমার্ক নেই।\nপড়ার সময় উপরের বুকমার্ক চিহ্নে চাপুন।'} />
      </Screen>
    );
  }

  const notes = [...new Set(marks.map((m) => m.note).filter(Boolean))];
  // A filter whose last bookmark lost that note falls back to "all".
  const active = filter && notes.includes(filter) ? filter : null;
  const shown = active ? marks.filter((m) => m.note === active) : marks;

  const startEdit = (id: PageId, note: string) => {
    setEditing(id);
    setDraft(note);
  };
  const save = (id: PageId, note: string) => {
    setBookmarkNote(db, id, note.slice(0, MAX_NOTE)).catch(() => {});
    setEditing(null);
  };

  return (
    <Screen>
      {notes.length > 0 ? (
        <View style={styles.chips}>
          <Chip label="সব" on={active === null} onPress={() => setFilter(null)} />
          {notes.map((n) => (
            <Chip key={n} label={n} on={active === n} onPress={() => setFilter(active === n ? null : n)} />
          ))}
        </View>
      ) : null}

      {shown.map((m) => {
        const n = printedFromId(m.page_id);
        const lesson = getLesson(getPage(n).lessonId);
        const isEditing = editing === m.page_id;
        return (
          <Card key={m.page_id} style={{ gap: space.xs, padding: space.md }}>
            <View style={styles.row}>
              <Pressable
                onPress={() => router.push({ pathname: '/reader/[page]', params: { page: String(n) } })}
                accessibilityRole="button"
                accessibilityLabel={`পৃষ্ঠা ${bnNum(n)} খুলুন`}
                style={styles.open}
              >
                <MaterialCommunityIcons name="bookmark" size={22} color={t.green} />
                <View style={{ flex: 1 }}>
                  <Bn size={15.5} bold>
                    পৃষ্ঠা {bnNum(n)}
                  </Bn>
                  <Bn size={13} color={t.muted}>
                    {lesson?.label}
                  </Bn>
                  {m.note && !isEditing ? (
                    <View style={styles.noteTag}>
                      <MaterialCommunityIcons name="tag-outline" size={13} color={t.gold} />
                      <Bn size={12.5} color={t.inkSoft}>
                        {m.note}
                      </Bn>
                    </View>
                  ) : null}
                </View>
              </Pressable>
              <IconBtn
                icon={isEditing ? 'close' : 'tag-edit-outline'}
                label={isEditing ? 'নোট লেখা বাতিল' : `পৃষ্ঠা ${bnNum(n)}-এ নোট লিখুন`}
                onPress={() => (isEditing ? setEditing(null) : startEdit(m.page_id, m.note))}
              />
              <IconBtn icon="delete-outline" label={`পৃষ্ঠা ${bnNum(n)} বুকমার্ক থেকে সরান`} onPress={() => toggleBookmark(db, m.page_id)} />
            </View>

            {isEditing ? (
              <View style={{ gap: space.sm }}>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="নিজের নোট লিখুন…"
                  placeholderTextColor={t.muted}
                  maxLength={MAX_NOTE}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={() => save(m.page_id, draft)}
                  style={styles.input}
                  accessibilityLabel="বুকমার্কের নোট"
                />
                <View style={styles.chips}>
                  {LABELS.map((l) => (
                    <Chip key={l} label={l} on={draft === l} onPress={() => setDraft(l)} />
                  ))}
                </View>
                <View style={{ flexDirection: 'row', gap: space.sm }}>
                  <View style={{ flex: 1 }}>
                    <Button label="সংরক্ষণ" icon="check" onPress={() => save(m.page_id, draft)} />
                  </View>
                  {m.note ? (
                    <View style={{ flex: 1 }}>
                      <Button label="নোট মুছুন" icon="tag-remove-outline" variant="ghost" onPress={() => save(m.page_id, '')} />
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}
          </Card>
        );
      })}
    </Screen>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const styles = useMemo(() => createStyles(t), [t]);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[styles.chip, on && { backgroundColor: t.green, borderColor: t.green }]}
    >
      <Bn size={12.5} color={on ? t.onPrimary : t.green}>
        {label}
      </Bn>
    </Pressable>
  );
}

function IconBtn({ icon, label, onPress }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}
    >
      <MaterialCommunityIcons name={icon} size={22} color={t.muted} />
    </Pressable>
  );
}

const createStyles = (t: Palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center' },
    open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: MIN_TOUCH },
    noteTag: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
    chip: {
      minHeight: 34,
      justifyContent: 'center',
      paddingHorizontal: space.md,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.cardAlt,
    },
    input: {
      minHeight: MIN_TOUCH,
      borderWidth: 1,
      borderColor: t.borderStrong,
      borderRadius: radius.md,
      paddingHorizontal: space.md,
      fontFamily: fonts.bengali,
      fontSize: 15,
      color: t.ink,
      backgroundColor: t.card,
    },
  });
