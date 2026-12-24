import { ReactNode, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';

const GAP = 14;
// Cards carry an 11px bottom margin, so the vertical space is GAP + 11; columns use the same.
const COLUMN_GAP = GAP + 11;
const ESTIMATE = 300;
// Content width at which two columns fit. With the 220px menu and gutters this is a ~1100px window, so lists go single-column well before the menu collapses at 860px.
const TWO_COLUMN_MIN = 836;

type Props<T> = {
  items: T[];
  keyOf: (item: T) => string;
  render: (item: T) => ReactNode;
};

// Two independent columns; each item goes to the currently shorter column, in order.
export function Masonry<T>({ items, keyOf, render }: Props<T>) {
  const [width, setWidth] = useState(0);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const count = width >= TWO_COLUMN_MIN ? 2 : 1;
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
