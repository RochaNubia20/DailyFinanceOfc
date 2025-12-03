import React from 'react';
import { Dimensions, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width - 32;

function sanitizeData(raw) {
  const data = Array.isArray(raw) ? raw.map((v) => Number(v) || 0) : [];
  if (data.length === 0) return [0];

  const cleaned = data.map((v) => (Number.isFinite(v) ? v : 0));
  const min = Math.min(...cleaned);
  const max = Math.max(...cleaned);
  if (max - min === 0) {

    return cleaned.map((v, i) => v + i * 0.0001);
  }
  return cleaned;
}

export default function SimpleChart({ data = [0, 10, 5, 20, 10, 30] }) {
  const safeData = sanitizeData(data);

  return (
    <View style={{ paddingHorizontal: 16 }}>
      <LineChart
        data={{ datasets: [{ data: safeData }] }}
        width={screenWidth}
        height={160}
        chartConfig={{
          backgroundGradientFrom: '#fff',
          backgroundGradientTo: '#fff',
          color: (opacity = 1) => `rgba(11,92,255, ${opacity})`,
          strokeWidth: 2,
        }}
        bezier
      />
    </View>
  );
}
