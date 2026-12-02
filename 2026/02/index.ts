import { parseLines } from '../../utils';
import memoize from '../../utils/memoize';

const loadData = (input: string) => {
  const data = parseLines(input);

  return data.flat();
};

export const solve1 = (input: string) => {
  const data = loadData(input);

  const sequence = 'roygbv';
  const dataLength = sequence.length;

  const countToNext = memoize((current: string, next: string) => {
    const currentIndex = sequence.indexOf(current) + 1;
    const nextIndex = sequence.indexOf(next) + 1;
    if (currentIndex === nextIndex) return dataLength;

    if (currentIndex > nextIndex) return dataLength - (currentIndex - nextIndex);

    return nextIndex - currentIndex;
  });

  const result = data.reduce(
    (acc, curr) => {
      console.log(acc.last, curr, acc.count);
      return {
        last: curr,
        count: acc.count + countToNext(acc.last, curr)
      };
    },
    {
      last: 'r',
      count: 0
    }
  );

  return result.count;
};

export const solve2 = (input: string) => {
  const data = loadData(input);
  const dataLength = data.length;

  const sequence = 'roygbv';
  const occurences = data.reduce(
    (acc, curr) => {
      acc[curr] = (acc[curr] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const countToNext = memoize((current: string, next: string) => {
    const currentIndex = sequence.indexOf(current) + 1;
    const nextIndex = sequence.indexOf(next) + 1;
    if (currentIndex === nextIndex) return dataLength;

    if (currentIndex > nextIndex) return dataLength - (currentIndex - nextIndex);

    return nextIndex - currentIndex;
  });

  const lastOccurence = 'r';
  const sortedOccurences = sequence
    .split('')
    .filter((c) => occurences[c])
    .sort((a, b) => {
      return countToNext(lastOccurence, b) - countToNext(lastOccurence, a);
    });

  const sortedData = sortedOccurences.map((c) => c.repeat(occurences[c])).join('');

  const result = solve1(sortedData);

  return result;
};

export const exampleAnswer1 = 16;
export const exampleAnswer2 = 32;

export const firstPartCompleted = true;
