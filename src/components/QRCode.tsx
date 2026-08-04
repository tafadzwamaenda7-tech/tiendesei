import React from 'react';
import { View, StyleSheet } from 'react-native';

interface QRCodeProps {
  value: string;
  size?: number;
  color?: string;
  bgColor?: string;
}

function generatePattern(value: string, gridSize: number): boolean[][] {
  const grid: boolean[][] = [];
  let seed = 0;
  for (let i = 0; i < value.length; i++) {
    seed = ((seed << 5) - seed + value.charCodeAt(i)) | 0;
  }
  const pseudoRandom = () => {
    seed = (seed * 16807 + 0) % 2147483647;
    return (seed & 0x7fffffff) / 2147483647;
  };

  for (let y = 0; y < gridSize; y++) {
    grid[y] = [];
    for (let x = 0; x < gridSize; x++) {
      const inTopLeft = x < 7 && y < 7;
      const inTopRight = x >= gridSize - 7 && y < 7;
      const inBottomLeft = x < 7 && y >= gridSize - 7;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const cx = inTopLeft ? 3 : inTopRight ? gridSize - 4 : 3;
        const cy = inTopLeft ? 3 : inTopRight ? 3 : gridSize - 4;
        const dist = Math.max(Math.abs(x - cx), Math.abs(y - cy));
        grid[y][x] = dist <= 2 || dist === 3;
      } else {
        grid[y][x] = pseudoRandom() > 0.5;
      }
    }
  }
  return grid;
}

export function QRCode({ value, size = 200, color = '#000000', bgColor = '#FFFFFF' }: QRCodeProps) {
  const gridSize = 25;
  const grid = generatePattern(value, gridSize);
  const cellSize = size / gridSize;

  return (
    <View style={[styles.container, { width: size, height: size, backgroundColor: bgColor }]}>
      {grid.map((row, y) =>
        row.map((cell, x) =>
          cell ? (
            <View
              key={`${x}-${y}`}
              style={[
                styles.cell,
                {
                  left: x * cellSize,
                  top: y * cellSize,
                  width: cellSize,
                  height: cellSize,
                  backgroundColor: color,
                },
              ]}
            />
          ) : null
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative', borderRadius: 8 },
  cell: { position: 'absolute' },
});
