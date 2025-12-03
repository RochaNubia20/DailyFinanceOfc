
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useTheme from '../hooks/useTheme';
import useTransactions from '../hooks/useTransactions';
import Header from '../components/common/Header/Header';
import TransactionCard from '../components/common/TransactionCard/TransactionCard';
import { TRANSACTION_TYPES } from '../constants/types';

export default function History() {
  const { colors } = useTheme();
  const { transactions, deleteTransaction, searchTransactions } = useTransactions();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  let filtered = search ? searchTransactions(search) : transactions;
  if (filterType !== 'all') {
    filtered = filtered.filter((tx) => tx.type === filterType);
  }
  
  
  const shadowStyle = {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  };

  return (
    <SafeAreaView 
      
      style={[styles.container, { backgroundColor: 'transparent' }]}
    >
      <Header title="Histórico" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {}
        <View
          style={[
            styles.searchContainer,
            {
              
              backgroundColor: colors.cardBg,
              borderColor: colors.border,
              shadowColor: colors.shadow,
            },
            shadowStyle,
          ]}
        >
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Buscar por título ou categoria..."
            placeholderTextColor={colors.textSecondary}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {}
        <View style={styles.filterContainer}>
          {['all', TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.EXPENSE].map(
            (type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor:
                      filterType === type ? colors.primary : colors.cardBg,
                    borderColor: filterType === type ? colors.primary : colors.border,
                  },
                  filterType !== type && shadowStyle 
                ]}
                onPress={() => setFilterType(type)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    {
                      color:
                        filterType === type ? '#FFF' : colors.textPrimary,
                    },
                  ]}
                >
                  {type === 'all'
                    ? 'Todos'
                    : type === TRANSACTION_TYPES.INCOME
                    ? 'Renda'
                    : 'Despesa'}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {}
        {filtered.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Nenhuma transação encontrada
          </Text>
        ) : (
          <View>
            <Text style={[styles.countText, { color: colors.textSecondary }]}>
              {filtered.length} transação(ões)
            </Text>
            {filtered.map((tx) => (
              <TransactionCard
                key={tx.id}
                transaction={tx}
                onDelete={deleteTransaction}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  searchContainer: {
    borderRadius: 16, 
    borderWidth: 1,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchInput: {
    paddingVertical: 12,
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  countText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    paddingLeft: 4,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 40,
  },
});