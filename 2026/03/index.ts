import { defaultTransform, parseLines } from '../../utils';

enum EForest {
  Empty = '.',
  Tree = '#'
}

const loadData = (input: string) => {
  const data = parseLines(input, defaultTransform<EForest>);

  return data;
};

export const solve1 = (input: string) => {
  const data = loadData(input);

  const searchTreesPositonsByRow = (data: EForest[][]): Map<number, [number, number][]> => {
    const map = new Map<number, [number, number][]>();
    for (let i = 0; i < data.length; i++) {
      const positions: [number, number][] = [];
      for (let j = 0; j < data[i].length; j++) {
        if (data[i][j] === EForest.Tree) {
          positions.push([i, j]);
        }
      }
      map.set(i, positions);
    }
    return map;
  };

  const treePositions = searchTreesPositonsByRow(data);

  const treesPair: [number, number][][] = [];

  for (const trees of treePositions.values()) {
    if (trees.length > 1) {
      for (let i = 0; i < trees.length - 1; i++) {
        for (let j = i + 1; j < trees.length; j++) {
          if (trees[j][1] > trees[i][1]) {
            treesPair.push([trees[i], trees[j]]);
          }
        }
      }
    }
  }

  const countSquares = treesPair.reduce((acc, pair) => {
    const [row, col] = pair;
    const sideLenght = col[1] - row[1];

    const corner1: [number, number] = [row[0] + sideLenght, row[1]];
    const corner2: [number, number] = [col[0] + sideLenght, col[1]];

    if (
      treePositions.has(corner1[0]) &&
      treePositions.get(corner1[0])?.some((p) => p[1] === corner1[1]) &&
      treePositions.has(corner2[0]) &&
      treePositions.get(corner2[0])?.some((p) => p[1] === corner2[1])
    ) {
      return acc + 1;
    }

    return acc;
  }, 0);

  const result = countSquares;

  return result;
};

export const solve2 = (input: string) => {
  const data = loadData(input);

  const searchAllTreesPositions = (data: EForest[][]): [number, number][] => {
    const positions: [number, number][] = [];
    for (let i = 0; i < data.length; i++) {
      for (let j = 0; j < data[i].length; j++) {
        if (data[i][j] === EForest.Tree) {
          positions.push([i, j]);
        }
      }
    }
    return positions;
  };

  const allTreesPositions = searchAllTreesPositions(data);

  const allTreePairs: [number, number][][] = [];
  for (let i = 0; i < allTreesPositions.length - 1; i++) {
    for (let j = i + 1; j < allTreesPositions.length; j++) {
      allTreePairs.push([allTreesPositions[i], allTreesPositions[j]]);
    }
  }

  const countSquares = allTreePairs.reduce((acc, pair) => {
    const [row, col] = pair;

    const dr = col[0] - row[0];
    const dc = col[1] - row[1];

    const rotateCorner1: [number, number] = [row[0] + dc, row[1] - dr];
    const rotateCorner2: [number, number] = [col[0] + dc, col[1] - dr];

    const isAfter = (p: number[], a: number[]) => p[0] > a[0] || (p[0] === a[0] && p[1] > a[1]);

    if (!isAfter(rotateCorner1, row) || !isAfter(rotateCorner2, row)) {
      return acc;
    }

    if (
      allTreesPositions.some((p) => p[0] === rotateCorner1[0] && p[1] === rotateCorner1[1]) &&
      allTreesPositions.some((p) => p[0] === rotateCorner2[0] && p[1] === rotateCorner2[1])
    ) {
      return acc + 1;
    }

    return acc;
  }, 0);

  const result = countSquares;

  return result;
};

export const exampleAnswer1 = 30;
export const exampleAnswer2 = 196;

export const firstPartCompleted = true;
