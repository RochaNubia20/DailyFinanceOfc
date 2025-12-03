
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatCurrency } from '../../../utils/formatters';
import useTheme from '../../../hooks/useTheme';

export default function BalanceSummary({ balance = 0 }) {
  const { colors } = useTheme(); 

  return (
    <View
      style={[
        styles.container,
        
        { 
          backgroundColor: colors.cardBg, 
          borderColor: colors.border,
          shadowColor: colors.shadow, 
        },
        styles.shadowStyle, 
      ]}
    >
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        Saldo Total
      </Text>
      <Text
        style={[
          styles.amount,
          { color: colors.textPrimary },
        ]}
      >
        {formatCurrency(balance)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20, 
    borderRadius: 16, 
    marginVertical: 12,
    borderWidth: 1, 
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  amount: {
    fontSize: 34, 
    fontWeight: '800',
  },
  
  shadowStyle: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8, 
  },
});