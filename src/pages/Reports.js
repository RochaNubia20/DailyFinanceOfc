import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useTheme from '../hooks/useTheme';
import useTransactions from '../hooks/useTransactions';
import Header from '../components/common/Header/Header';
import {CATEGORIES} from '../constants/types';
import pdfService from '../services/pdfService';
import { PieChart, BarChart } from 'react-native-chart-kit';

import { Dimensions } from 'react-native';
import {
  startOfMonth,
  endOfMonth,
} from 'date-fns';

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing'; 

const screenWidth = Dimensions.get('window').width - 32;

const MONTH_OPTIONS = [
  { id: 0, label: 'Janeiro' },
  { id: 1, label: 'Fevereiro' },
  { id: 2, label: 'Março' },
  { id: 3, label: 'Abril' },
  { id: 4, label: 'Maio' },
  { id: 5, label: 'Junho' },
  { id: 6, label: 'Julho' },
  { id: 7, label: 'Agosto' },
  { id: 8, label: 'Setembro' },
  { id: 9, label: 'Outubro' },
  { id: 10, label: 'Novembro' },
  { id: 11, label: 'Dezembro' },
];

const filterByMonth = (transactions, selectedMonth) => {
  const now = new Date();
  const year = now.getFullYear();

  const start = startOfMonth(new Date(year, selectedMonth, 1));
  const end = endOfMonth(new Date(year, selectedMonth, 1));

  return transactions.filter((tx) => {
    const txDate = new Date(tx.date);
    return txDate >= start && txDate <= end;
  });
};

const getCategoryColor = (categoryId) => {
  const cat = CATEGORIES.find(c => c.id === categoryId);
  return cat ? cat.color : '#999999'; 
};

export default function Reports() {
  const { colors } = useTheme();
  const { transactions } = useTransactions();

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  const filteredTransactions = filterByMonth(transactions, selectedMonth);

  
  const income = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const balance = income - expense;

  
  const byCategory = {};
  filteredTransactions.forEach((tx) => {
    if (!byCategory[tx.category]) {
      byCategory[tx.category] = { income: 0, expense: 0 };
    }
    if (tx.type === 'income') {
      byCategory[tx.category].income += tx.amount;
    } else {
      byCategory[tx.category].expense += Math.abs(tx.amount);
    }
  });

  const categories = Object.keys(byCategory).map((cat) => ({
    id: cat,
    name: cat,
    ...byCategory[cat],
  }));

  
  const summaryData = {
    totalIncome: income,
    totalExpense: expense,
    balance: balance,
    categoriesSummary: categories,
  };


  const handleShare = async () => {
    try {
      const periodLabel = `${MONTH_OPTIONS[selectedMonth].label}/${new Date().getFullYear()}`;

      const htmlContent = pdfService.generateHtmlReport(
        filteredTransactions,
        summaryData,
        periodLabel
      );

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      console.log('PDF gerado em:', uri);

      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { 
            UTI: '.pdf', 
            mimeType: 'application/pdf', 
            dialogTitle: `Relatório - ${periodLabel}`
        });
      } else {
        Alert.alert("Erro", "O compartilhamento de arquivos não está disponível neste dispositivo.");
      }

    } catch (error) {
      console.error('Erro no PDF:', error);
      Alert.alert('Erro', 'Falha ao gerar ou compartilhar o PDF.');
    }
  };




 const pieData = categories
  .filter(cat =>CATEGORIES.map(c => c.id) .includes(cat.id) && cat.expense > 0)
  .map(cat => ({
    name: cat.name,
    population: cat.expense,
    color: cat.color,
    legendFontColor: colors.textPrimary,
    legendFontSize: 12,
  }));




  const barData = {
    labels: ['Ganhos', 'Gastos'],
    datasets: [
      { data: [income, expense] },
    ],
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: 'transparent' }]}>
      <Header title="Relatórios" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Selecionar Mês</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
          <View style={styles.monthSelector}>
            {MONTH_OPTIONS.map(month => (
              <TouchableOpacity
                key={month.id}
                style={[
                  styles.monthButton,
                  {
                    backgroundColor:
                      selectedMonth === month.id ? colors.primary : colors.cardBg, 
                      borderColor: colors.border,
                      borderWidth: 1
                  },
                ]}
                onPress={() => setSelectedMonth(month.id)}
              >
                <Text
                  style={{
                    color:
                      selectedMonth === month.id ? '#fff' : colors.textPrimary,
                    fontWeight: '600',
                  }}
                >
                  {month.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Resumo Financeiro
        </Text>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryBox, { backgroundColor: colors.cardBg, borderColor: colors.border, borderWidth: 1 }]}> 
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Ganhos</Text> 
            <Text style={[styles.summaryValue, { color: colors.success }]}>
              R$ {income.toFixed(2)}
            </Text>
          </View>

          <View style={[styles.summaryBox, { backgroundColor: colors.cardBg, borderColor: colors.border, borderWidth: 1 }]}> 
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Gastos</Text> 
            <Text style={[styles.summaryValue, { color: colors.error }]}>
              R$ {expense.toFixed(2)}
            </Text>
          </View>

          <View style={[styles.summaryBox, { backgroundColor: colors.cardBg, borderColor: colors.border, borderWidth: 1 }]}> 
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Saldo</Text> 
            <Text style={[styles.summaryValue, { color: colors.primary }]}>
              R$ {balance.toFixed(2)}
            </Text>
          </View>
        </View>

        {pieData.length > 0 && (
          <View style={[styles.chartContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginBottom: 10 }]}>
              Distribuição das Despesas
            </Text>
            <PieChart
              data={pieData}
              width={screenWidth - 32} 
              height={220}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              chartConfig={{
                color: (opacity = 1) => colors.textPrimary,
              }}
            />
          </View>
        )}

        <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: 20 }]}>
          Entradas vs Saídas
        </Text>

        <View style={[styles.chartContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <BarChart
            data={barData}
            width={screenWidth - 32}
            height={220}
            fromZero
            yAxisLabel="R$ "
            chartConfig={{
              backgroundGradientFrom: colors.cardBg, 
              backgroundGradientTo: colors.cardBg,   
              fillShadowGradient: colors.primary,    
              fillShadowGradientOpacity: 1,          
              color: (opacity = 1) => colors.textSecondary, 
              labelColor: (opacity = 1) => colors.textPrimary, 
              barPercentage: 0.6,
              decimalPlaces: 0,
            }}
            style={{ borderRadius: 10 }}
          />
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={handleShare}
        >
          <Text style={styles.buttonText}>Exportar PDF</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 100 },

  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },

  monthSelector: {
    flexDirection: 'row',
    gap: 10,
  },

  monthButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20, 
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 8,
  },

  summaryBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },

  summaryValue: {
    fontSize: 16,
    fontWeight: '800',
  },

  chartContainer: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    overflow: 'hidden',
  },

  button: {
    marginTop: 30,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },

  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});