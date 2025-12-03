
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import useTheme from '../../../hooks/useTheme';
import { formatCurrency, formatDate } from '../../../utils/formatters';
import CategoryBadge from '../CategoryBadge/CategoryBadge'; 
import { CATEGORIES } from '../../../constants/types';

export default function TransactionCard({ transaction, onDelete, onEdit }) {
  const { colors } = useTheme();

  if (!transaction) return null;

  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? colors.success : colors.error;
  const categoryMeta = CATEGORIES.find((c) => c.id === transaction.category);

  return (
    <TouchableOpacity
      style={[
        styles.card, 
        { 
          
          backgroundColor: colors.cardBg, 
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
        styles.shadowStyle,
      ]}
      onPress={() => onEdit && onEdit(transaction)}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {transaction.title || 'Transação'}
          </Text>
          {}
          <CategoryBadge
            label={categoryMeta ? categoryMeta.name : transaction.category}
            icon={categoryMeta ? categoryMeta.icon : undefined}
            color={categoryMeta ? categoryMeta.color : colors.primaryLight}
          />
        </View>
        <Text style={[styles.amount, { color: amountColor }]}>
          {isIncome ? '+' : '-'}
          {formatCurrency(Math.abs(transaction.amount))}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.date, { color: colors.textTertiary }]}>
          {formatDate(transaction.date)}
        </Text>
        {onDelete && (
          <TouchableOpacity
            style={[styles.deleteBtn, { backgroundColor: colors.errorLight }]}
            onPress={() => onDelete(transaction.id)}
          >
            <Text style={[styles.deleteBtnText, { color: colors.error }]}>Deletar</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16, 
    borderWidth: 1,
    marginVertical: 8, 
    paddingHorizontal: 16,
    paddingVertical: 16, 
  },
  
  shadowStyle: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleSection: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 16, 
    fontWeight: '700',
    marginBottom: 4,
  },
  
  
  
  amount: {
    fontSize: 17,
    fontWeight: '800', 
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    borderTopWidth: 1, 
    borderTopColor: 'rgba(0,0,0,0.05)', 
    paddingTop: 8,
  },
  date: {
    fontSize: 12,
  },
  deleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  deleteBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});