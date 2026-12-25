import { ReactNode, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';

import { useIsWideScreen } from '@/hooks/use-is-wide-screen';

const GAP = 14;
// Cards carry an 11px bottom margin, so the vertical space is GAP + 11; columns use the same.
const COLUMN_GAP = GAP + 11;
const ESTIMATE = 300;
// Content width at which two columns fit. With the 220px menu and gutters this is a ~825px window; the side menu collapses at 700px.
const TWO_COLUMN_MIN = 560;

type Props<T> = {
  items: T[];
  keyOf: (item: T) => string;
  render: (item: T) => ReactNode;
};

// Two independent columns; each item goes to the currently shorter column, in order.
export function Masonry<T>({ items, keyOf, render }: Props<T>) {
  const wide = useIsWideScreen();
  const [width, setWidth] = useState(0);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const count = wide && width >= TWO_COLUMN_MIN ? 2 : 1;
  const columns: T[][] = Array.from({ length: count }, () => []);
  const totals = new Array(count).fill(0);
  items.forEach((item) => {
    const target = totals.indexOf(Math.min(...totals));
    columns[target].push(item);
    totals[target] += (heights[keyOf(item)] ?? ESTIMATE) + GAP;
  });

  const measure = (key: string) => (event: LayoutChangeEvent) => {
    const height = Math.round(event.nativeEvent.layout.height);
    setHeights((current) => (current[key] === height ? current : { ...current, [key]: height }));
  };

  return (
    <View
      style={{ flexDirection: 'row', gap: COLUMN_GAP, alignItems: 'flex-start' }}
      onLayout={(event: LayoutChangeEvent) => setWidth(Math.floor(event.nativeEvent.layout.width))}
    >
      {columns.map((column, index) => (
        <View key={index} style={{ flex: 1, minWidth: 0, gap: GAP }}>
          {column.map((item) => (
            <View key={keyOf(item)} onLayout={measure(keyOf(item))}>{render(item)}</View>
          ))}
        </View>
      ))}
    </View>
  );
}
