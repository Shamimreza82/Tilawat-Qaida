import { createContext, useContext, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { ArabicTappable } from '@/components/arabic/ArabicTappable';
import { Ar, Bn } from '@/components/ui/Text';
import { arabicSize, MIN_TOUCH, radius, space, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useSettings';
import { useT } from '@/i18n';
import type {
  Element,
  GridSection,
  GroupRowsSection,
  Run,
  Section,
  TableSection,
  VerseSection,
} from '@/types/content';

/** Reader-wide options (font scale, tap tracking) without prop drilling. */
export const ReaderContext = createContext<{ scale: number; onTap?: (el: Element) => void }>({ scale: 1 });
const useReader = () => useContext(ReaderContext);

function useThemedStyles() {
  const t = useTheme();
  return useMemo(() => createStyles(t), [t]);
}

// ---------------------------------------------------------------------------
// Runs (mixed Bengali / Arabic lines)

const isBreak = (r: Run) => 'bn' in r && r.bn === '\n';
const arabicOnly = (runs: Run[]) => runs.length > 0 && runs.every((r) => 'ar' in r);

const hasBengaliLetters = (r: Run) => 'bn' in r && /[ঀ-৿]/.test(r.bn);

type RunItem = { run: Run; i: number } | { rtl: { run: Run; i: number }[] };

/**
 * Arabic inside a Bengali line must still read right-to-left. Consecutive Arabic runs ("ق ط ب ج د")
 * become one right-to-left group; a whole line without Bengali words ("ء - اَ اِ اُ اْ", or a table
 * cell "اَقْ ↑") is one right-to-left group, punctuation included.
 */
function groupRtl(runs: Run[]): RunItem[] {
  const items: RunItem[] = [];
  let line: { run: Run; i: number }[] = [];
  const flushLine = () => {
    if (line.length > 0 && line.some((x) => 'ar' in x.run) && !line.some((x) => hasBengaliLetters(x.run))) {
      items.push({ rtl: line });
    } else {
      let open = false; // the last item is a right-to-left group that may still grow
      line.forEach((x, k) => {
        const last = items[items.length - 1];
        const group = open && last && 'rtl' in last ? last : null;
        const next = line[k + 1];
        if ('ar' in x.run) {
          if (group) group.rtl.push(x);
          else items.push({ rtl: [x] });
          open = true;
        } else if (group && !hasBengaliLetters(x.run) && next && 'ar' in next.run) {
          // Punctuation between Arabic runs ("ي ر م ل و ن = يَرْمَلُونَ") reads with them.
          group.rtl.push(x);
        } else {
          items.push(x);
          open = false;
        }
      });
    }
    line = [];
  };
  runs.forEach((run, i) => {
    if (isBreak(run)) {
      flushLine();
      items.push({ run, i });
    } else line.push({ run, i });
  });
  flushLine();
  return items;
}

export function Runs({ runs, size = 16, bold, align = 'left' }: { runs: Run[]; size?: number; bold?: boolean; align?: 'left' | 'center' }) {
  const { scale, onTap } = useReader();
  const styles = useThemedStyles();
  const bnSize = Math.round(size * scale);
  // Pure-Arabic content reads right-to-left.
  const rtl = arabicOnly(runs);
  const render = (r: Run, i: number) => {
    if (isBreak(r)) return <View key={i} style={styles.break} />;
    if ('bn' in r)
      return (
        <Bn key={i} size={bnSize} bold={bold} align={align}>
          {r.bn}
        </Bn>
      );
    if (r.el) return <ArabicTappable key={r.el.id} el={r.el} size={Math.round(arabicSize.md * scale)} variant="inline" onTap={onTap} />;
    return (
      <Ar key={i} size={Math.round(arabicSize.md * scale)} bold={bold}>
        {r.ar}
      </Ar>
    );
  };
  return (
    <View style={[styles.runs, rtl && styles.runsRtl, align === 'center' && styles.center]}>
      {rtl
        ? runs.map(render)
        : groupRtl(runs).map((item) =>
            'rtl' in item ? (
              item.rtl.length === 1 ? (
                render(item.rtl[0].run, item.rtl[0].i)
              ) : (
                <View key={`g${item.rtl[0].i}`} style={styles.rtlGroup}>
                  {item.rtl.map((x) => render(x.run, x.i))}
                </View>
              )
            ) : (
              render(item.run, item.i)
            ),
          )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Grid

function chunk<T>(items: T[], lengths: number[]): T[][] {
  const out: T[][] = [];
  let i = 0;
  for (const n of lengths) {
    out.push(items.slice(i, i + n));
    i += n;
  }
  return out;
}

function GridView({ s }: { s: GridSection }) {
  const { scale, onTap } = useReader();
  const t = useTheme();
  const tr = useT();
  const styles = useThemedStyles();
  const rows = chunk(
    s.cells,
    s.rowLengths ?? Array.from({ length: Math.ceil(s.cells.length / s.columns) }, () => s.columns),
  );
  const size = Math.round(arabicSize[s.size ?? 'lg'] * scale);
  const scroll = s.columns > 8;
  const cellWidth = scroll ? MIN_TOUCH + 4 : undefined;
  const scrollRef = useRef<ScrollViewInstance>(null);

  const body = (
    <View style={[styles.grid, scroll && { width: cellWidth! * s.columns }]}>
      {rows.map((row, r) => (
        <View key={r} style={[styles.gridRow, r === rows.length - 1 && styles.lastRow]}>
          {row.map((el) => (
            <View
              key={el.id}
              style={[styles.gridCell, scroll ? { width: cellWidth } : { width: `${100 / s.columns}%` }]}
            >
              <ArabicTappable el={el} size={size} onTap={onTap} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );

  return (
    <View>
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator
          // Start at the right edge: the book is read right-to-left.
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
      {s.caption ? <Bn size={14 * scale} color={t.inkSoft} align="center">{s.caption}</Bn> : null}
      {scroll ? (
        <Bn size={12} color={t.muted} align="center">
          {tr.reader.scrollSideways}
        </Bn>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Labelled rows of letters (p006 groups)

function GroupsView({ s }: { s: GroupRowsSection }) {
  const { scale, onTap } = useReader();
  const t = useTheme();
  const styles = useThemedStyles();
  const size = Math.round(arabicSize.lg * scale);
  return (
    <View style={styles.grid}>
      {s.rows.map((row, i) => (
        <View key={row.id} style={[styles.groupRow, i === s.rows.length - 1 && styles.lastRow]}>
          <View style={styles.groupLabel}>
            <Bn size={14 * scale} color={t.inkSoft}>
              {row.label}
            </Bn>
          </View>
          <View style={styles.groupCells}>
            {row.cells.map((el) => (
              <View key={el.id} style={styles.groupCell}>
                <ArabicTappable el={el} size={size} onTap={onTap} />
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Table

function TableView({ s }: { s: TableSection }) {
  const t = useTheme();
  const styles = useThemedStyles();
  const widths = s.widths ?? (s.rows[0]?.cells.map(() => 1) || []);
  const renderCell = (cell: Run[], key: number, header = false, rowWidths = widths) => (
    <View key={key} style={[styles.tableCell, { flex: rowWidths[key] ?? 1 }, header && styles.tableHead]}>
      <Runs runs={cell} size={header ? 15 : 13.5} bold={header} align={arabicOnly(cell) || header ? 'center' : 'left'} />
    </View>
  );
  return (
    <View style={styles.grid}>
      {s.header ? <View style={styles.tableRow}>{s.header.map((h, i) => renderCell(h, i, true))}</View> : null}
      {s.rows.map((row, r) => (
        <View
          key={row.id}
          style={[styles.tableRow, r % 2 === 1 && { backgroundColor: t.cardAlt }, r === s.rows.length - 1 && styles.lastRow]}
        >
          {row.cells.map((c, i) => renderCell(c, i, false, row.widths ?? widths))}
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Verse (Quranic / dua lines)

function VerseView({ s }: { s: VerseSection }) {
  const { scale, onTap } = useReader();
  const t = useTheme();
  const styles = useThemedStyles();
  const size = Math.round(arabicSize.md * scale);
  return (
    <View style={styles.verse}>
      {s.lines.map((line, i) => (
        <View key={i} style={styles.verseLine}>
          {line.map((el, j) => {
            // The printed mark after this segment (row-reverse: it sits to the segment's left).
            const mark = s.marks ? s.marks[i]?.[j] : j < line.length - 1 ? (s.separator ?? '○') : '';
            return (
              <View key={el.id} style={styles.verseSeg}>
                <ArabicTappable el={el} size={size} variant="inline" onTap={onTap} />
                {mark ? (
                  <Ar size={size * (mark.startsWith('۝') ? 0.8 : 0.6)} color={t.gold}>
                    {mark}
                  </Ar>
                ) : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------

export function SectionView({ s }: { s: Section }) {
  const { scale } = useReader();
  const t = useTheme();
  const styles = useThemedStyles();
  switch (s.kind) {
    case 'banner':
      return (
        <View style={styles.bannerWrap}>
          <View style={styles.banner}>
            {s.bn ? (
              <Bn size={17 * scale} bold color={t.onPrimary} align="center">
                {s.bn}
              </Bn>
            ) : null}
            {s.ar ? (
              <Ar size={22 * scale} color={t.goldSoft}>
                {s.ar}
              </Ar>
            ) : null}
          </View>
        </View>
      );
    case 'heading':
      return (
        <View style={styles.heading}>
          <Runs runs={s.runs} size={18} bold align="center" />
        </View>
      );
    case 'paragraph':
      return (
        <View style={[styles.para, s.style === 'note' && styles.note, s.style === 'numbered' && styles.numbered]}>
          <Runs runs={s.runs} size={15} />
        </View>
      );
    case 'grid':
      return <GridView s={s} />;
    case 'groups':
      return <GroupsView s={s} />;
    case 'table':
      return <TableView s={s} />;
    case 'verse':
      return <VerseView s={s} />;
    case 'exercise':
      return (
        <View style={styles.exercise}>
          <Runs runs={s.prompt} size={15.5} bold />
          {s.body?.map((b) => (
            <View key={b.id} style={{ marginTop: space.sm }}>
              <SectionView s={b} />
            </View>
          ))}
        </View>
      );
  }
}

const hair = StyleSheet.hairlineWidth;
const createStyles = (t: Palette) =>
  StyleSheet.create({
    runs: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
    runsRtl: { flexDirection: 'row-reverse', justifyContent: 'center' },
    rtlGroup: { flexDirection: 'row-reverse', flexWrap: 'wrap', alignItems: 'center', flexShrink: 1 },
    center: { justifyContent: 'center' },
    break: { width: '100%', height: 2 },

    grid: {
      borderWidth: 1,
      borderColor: t.borderStrong,
      borderRadius: radius.md,
      overflow: 'hidden',
      backgroundColor: t.card,
    },
    gridRow: { flexDirection: 'row-reverse', borderBottomWidth: hair, borderBottomColor: t.borderStrong },
    lastRow: { borderBottomWidth: 0 },
    gridCell: { borderLeftWidth: hair, borderLeftColor: t.border },

    groupRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: hair,
      borderBottomColor: t.borderStrong,
    },
    groupLabel: { flex: 1, paddingHorizontal: space.sm, paddingVertical: space.xs },
    groupCells: { flex: 2.2, flexDirection: 'row-reverse', flexWrap: 'wrap' },
    groupCell: { width: '20%', borderRightWidth: hair, borderRightColor: t.border },

    tableRow: { flexDirection: 'row', borderBottomWidth: hair, borderBottomColor: t.borderStrong },
    tableCell: {
      paddingHorizontal: 6,
      paddingVertical: 6,
      borderRightWidth: hair,
      borderRightColor: t.border,
      justifyContent: 'center',
    },
    tableHead: { backgroundColor: t.greenSoft },

    verse: { alignItems: 'center', gap: space.xs },
    verseLine: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
    // flexShrink + maxWidth let a long segment (a whole printed line) wrap instead of running off-screen.
    verseSeg: { flexDirection: 'row-reverse', alignItems: 'center', flexShrink: 1, maxWidth: '100%' },

    bannerWrap: { alignItems: 'center' },
    banner: {
      backgroundColor: t.green,
      borderRadius: radius.pill,
      paddingHorizontal: space.xl,
      paddingVertical: space.xs,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: t.gold,
    },
    heading: { paddingVertical: space.xs },
    para: { paddingHorizontal: space.xs },
    note: {
      backgroundColor: t.goldTint,
      borderLeftWidth: 4,
      borderLeftColor: t.gold,
      borderRadius: radius.sm,
      padding: space.md,
    },
    numbered: { backgroundColor: t.cardAlt, borderRadius: radius.md, padding: space.md, borderWidth: hair, borderColor: t.border },
    exercise: {
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: radius.lg,
      padding: space.md,
      backgroundColor: t.cardAlt,
    },
  });
