import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import useTheme from '../../../hooks/useTheme';

const screenWidth = Dimensions.get('window').width - 32;

export default function SimpleChart({ data = { labels: [], datasets: [{ data: [] }] }, height = 220 }) {
  const { colors } = useTheme();

  if (!data || !data.datasets || data.datasets.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={{ color: colors.textSecondary }}>Sem dados para exibir o gráfico.</Text>
      </View>
    );
  }

  const chartConfig = {
    backgroundGradientFrom: colors.cardBg,
    backgroundGradientTo: colors.cardBg,
    decimalPlaces: 2,
    color: (opacity = 1) => colors.textPrimary,
    labelColor: (opacity = 1) => colors.textSecondary,
    style: { borderRadius: 16 },
  };

  return (
    <View style={styles.container}>
      <BarChart
        data={data}
        width={screenWidth}
        height={height}
        chartConfig={chartConfig}
        verticalLabelRotation={0}
        fromZero
        showValuesOnTopOfBars
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    width: '100%',
  },
  empty: {
    padding: 20,
    alignItems: 'center',
  },
});
