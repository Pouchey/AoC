import { parseLines } from '../../utils';

const loadData = (input: string): number[] => {
  const data = parseLines(input, (char: string) => +char, /\s+/);

  return data.flat();
};

export const solve1 = (input: string) => {
  const data = loadData(input);

  const createMap = (data: number[]) => {
    const counts = new Map<number, number>();

    for (const item of data) {
      if (counts.has(item)) {
        counts.set(item, counts.get(item)! + 1);
      } else {
        counts.set(item, 1);
      }
    }

    return counts;
  };

  const counts = createMap(data);

  const sortedCounts = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);

  const threefirst = sortedCounts.slice(0, 3);

  const result = threefirst[0][0] * threefirst[1][0] * threefirst[2][0];

  return result;
};

export const solve2 = (input: string) => {
  const data = loadData(input);

  const createMap = (data: number[]) => {
    const counts = new Map<number, number>();

    for (const item of data) {
      if (counts.has(item)) {
        counts.set(item, counts.get(item)! + 1);
      } else {
        counts.set(item, 1);
      }
    }

    return counts;
  };
  const counts = createMap(data);

  const sortedCounts = Array.from(counts.entries()).sort((a, b) => a[1] - b[1]);

  const threefirst = sortedCounts.slice(0, 3);

  const result = threefirst[0][0] * threefirst[1][0] * threefirst[2][0];

  return result;
};

export const exampleAnswer1 = 186276;
export const exampleAnswer2 = 193050;

export const firstPartCompleted = true;
