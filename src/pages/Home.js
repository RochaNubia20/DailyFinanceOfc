import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useTheme from '../hooks/useTheme';
import useTransactions from '../hooks/useTransactions';
import Header from '../components/common/Header/Header';
import TransactionCard from '../components/common/TransactionCard/TransactionCard';
import nlpService from '../services/nlpService';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function Home() {
  const { colors } = useTheme();
  const { transactions, addTransaction, deleteTransaction, getBalance, getGroupedTransactions } =
    useTransactions();

  const [nlpInput, setNlpInput] = useState('');
  const [showNLPModal, setShowNLPModal] = useState(false);
  const [nlpResult, setNlpResult] = useState(null);

  const handleNLPParse = () => {
    if (!nlpInput.trim()) return;
    const result = nlpService.parseInput(nlpInput);
    setNlpResult(result);
  };

  const handleConfirmNLP = () => {
    if (nlpResult && nlpResult.success) {
      addTransaction(nlpResult.data);
      setNlpInput('');
      setNlpResult(null);
      setShowNLPModal(false);
    }
  };

  const grouped = getGroupedTransactions();
  const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b) - new Date(a));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: 'transparent'}]}>
      <Header title="Daily Finance" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={[styles.cardSection, { backgroundColor: colors.primary }]}>
          <Text style={[styles.sectionLabel, { color: colors.primaryLight }]}>Saldo Total</Text>
          <Text style={[styles.balanceText, { color: '#FFF' }]}>
            R$ {getBalance().toFixed(2)}
          </Text>
        </View>

        {}
        <TouchableOpacity
          style={[
            styles.nlpButton,
            {
              backgroundColor: colors.secondary,
              shadowColor: colors.primary,
            },
          ]}
          onPress={() => setShowNLPModal(true)}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="message-text-outline" size={18} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={[styles.nlpButtonText, { color: '#FFF' }]}>Descrever transação</Text>
          </View>
        </TouchableOpacity>

        {}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.errorLight }]}
            onPress={() =>
              addTransaction({
                id: Date.now().toString(),
                title: 'Despesa rápida',
                amount: -50,
                type: 'expense',
                category: 'other',
                date: new Date().toISOString(),
              })
            }
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialCommunityIcons name="minus-circle-outline" size={16} color={colors.error} style={{ marginRight: 8 }} />
              <Text style={[styles.actionButtonText, { color: colors.error }]}>Despesa</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.successLight }]}
            onPress={() =>
              addTransaction({
                id: Date.now().toString(),
                title: 'Renda rápida',
                amount: 100,
                type: 'income',
                category: 'salary',
                date: new Date().toISOString(),
              })
            }
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialCommunityIcons name="plus-circle-outline" size={16} color={colors.success} style={{ marginRight: 8 }} />
              <Text style={[styles.actionButtonText, { color: colors.success }]}>Renda</Text>
            </View>
          </TouchableOpacity>
        </View>

        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Transações Recentes
          </Text>

          {sortedDates.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Nenhuma transação registrada
            </Text>
          ) : (
            sortedDates.map((date) => (
              <View key={date}>
                <Text style={[styles.dateHeader, { color: colors.textSecondary }]}>
                  {date}
                </Text>
                {grouped[date].map((tx) => (
                  <TransactionCard
                    key={tx.id}
                    transaction={tx}
                    onDelete={deleteTransaction}
                  />
                ))}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {}
      <Modal
        visible={showNLPModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNLPModal(false)}
      >
        <SafeAreaView
          style={[styles.modalContainer, { backgroundColor: colors.background }]}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.cardBg }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Descrever Transação
            </Text>

            <TextInput
              style={[
                styles.nlpInput,
                {
                  backgroundColor: colors.background,
                  color: colors.textPrimary,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Ex: Gastei 50 reais com comida"
              placeholderTextColor={colors.textSecondary}
              value={nlpInput}
              onChangeText={setNlpInput}
              multiline={true}
              numberOfLines={4}
            />

            {nlpResult && nlpResult.success && (
              <View
                style={[
                  styles.resultPreview,
                  { backgroundColor: colors.successLight, borderColor: colors.success },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialCommunityIcons name="chart-areaspline" size={16} color={colors.textPrimary} style={{ marginRight: 8 }} />
                  <Text style={[styles.resultLabel, { color: colors.textPrimary }]}>Resultado:</Text>
                </View>
                <Text style={[styles.resultText, { color: colors.textPrimary }]}>
                  {nlpResult.data.title}
                </Text>
                <Text style={[styles.resultText, { color: colors.textSecondary }]}>
                  Valor: R$ {Math.abs(nlpResult.data.amount).toFixed(2)}
                </Text>
                <Text style={[styles.resultText, { color: colors.textSecondary }]}>
                  Tipo: {nlpResult.data.type === 'income' ? 'Renda' : 'Despesa'}
                </Text>
                <Text style={[styles.resultText, { color: colors.textSecondary }]}>
                  Categoria: {nlpResult.data.category}
                </Text>
              </View>
            )}

            {nlpResult && !nlpResult.success && (
              <View
                style={[
                  styles.resultPreview,
                  { backgroundColor: colors.errorLight, borderColor: colors.error },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={16} color={colors.error} style={{ marginRight: 8 }} />
                  <Text style={[styles.resultLabel, { color: colors.error }]}>Erro: {nlpResult.error}</Text>
                </View>
              </View>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.border }]}
                onPress={() => {
                  setShowNLPModal(false);
                  setNlpInput('');
                  setNlpResult(null);
                }}
              >
                <Text style={[styles.modalButtonText, { color: colors.textPrimary }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  {
                    backgroundColor: nlpResult && nlpResult.success ? colors.success : colors.textTertiary,
                  },
                ]}
                onPress={() => {
                  if (!nlpResult) handleNLPParse();
                  else handleConfirmNLP();
                }}
              >
                <Text style={[styles.modalButtonText, { color: '#FFF' }]}>
                  {nlpResult ? 'Confirmar' : 'Analisar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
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
  cardSection: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.8,
    marginBottom: 4,
  },
  balanceText: {
    fontSize: 32,
    fontWeight: '800',
  },
  nlpButton: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  nlpButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  dateHeader: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 20,
  },
  modalContainer: {
    flex: 1,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
  },
  nlpInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 16,
    minHeight: 100,
  },
  resultPreview: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 12,
    marginBottom: 4,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 'auto',
  },
  modalButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
