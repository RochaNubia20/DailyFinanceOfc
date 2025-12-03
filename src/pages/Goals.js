
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useTheme from '../hooks/useTheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import useTransactions from '../hooks/useTransactions';
import Header from '../components/common/Header/Header';

export default function Goals() {
  const { colors } = useTheme();
  const { goals, addGoal, deleteGoal, updateGoal, getTotalIncome, getTotalExpense } = useTransactions();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
  });

  const shadowStyle = {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  };

  const handleAddGoal = () => {
    if (!formData.name || !formData.targetAmount || isNaN(parseFloat(formData.targetAmount))) {
      Alert.alert('Erro', 'Preencha todos os campos com valores válidos.');
      return;
    }

    addGoal({
      name: formData.name,
      targetAmount: parseFloat(formData.targetAmount),
    });
    setFormData({ name: '', targetAmount: '' });
    setShowModal(false);
  };

  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => g.isCompleted).length;
  const totalBalance = getTotalIncome() - getTotalExpense();

  const getProgress = (goal) => {
    const amountToTarget = goal.targetAmount;

    const progress = Math.min(1, totalBalance / amountToTarget);
    return progress;
  }

  const GoalCard = ({ goal }) => {
    const progress = getProgress(goal);
    const progressPercent = Math.round(progress * 100);
    const progressColor = progressPercent >= 100 ? colors.success : colors.primary;

    return (
      <View
        style={[
          styles.goalCard,
          {
            backgroundColor: colors.cardBg,
            borderColor: colors.border,
            shadowColor: colors.shadow,
          },
          shadowStyle,
        ]}
      >
        <View style={styles.goalHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.goalName, { color: colors.textPrimary }]}>{goal.name}</Text>
            <MaterialCommunityIcons
              name={progressPercent >= 100 ? 'check-circle' : 'timer-sand'}
              size={16}
              color={progressPercent >= 100 ? colors.success : colors.warning}
              style={{ marginLeft: 8 }}
            />
          </View>
          <TouchableOpacity onPress={() => deleteGoal(goal.id)}>
            <MaterialCommunityIcons name="close-circle-outline" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${progressPercent}%`, backgroundColor: progressColor },
            ]}
          />
        </View>

        <View style={styles.goalFooter}>
          <Text style={[styles.progressText, { color: colors.textSecondary }]}>
            Progresso ({progressPercent}%)
          </Text>
          <Text style={[styles.progressPercent, { color: progressColor }]}>
            R${totalBalance.toFixed(2)} / R${goal.targetAmount.toFixed(2)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: 'transparent' }]}
    >
      <Header title="Metas" />

      <ScrollView contentContainerStyle={styles.scrollContent}>


        <View style={[styles.summaryCard, { backgroundColor: colors.cardBg, borderColor: colors.border, shadowColor: colors.shadow }, shadowStyle]}>
          <Text style={[styles.summaryText, { color: colors.textPrimary }]}>
            {completedGoals} de {totalGoals} metas concluídas
          </Text>
        </View>



        {goals.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Nenhuma meta cadastrada. Crie uma agora!
          </Text>
        ) : (
          goals.map((goal) => <GoalCard key={goal.id} goal={goal} />)
        )}
      </ScrollView>


      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.primary, shadowColor: colors.shadow }]}
        onPress={() => setShowModal(true)}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>


      <Modal visible={showModal} animationType="slide" transparent>
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.cardBg }]}>
          <View style={[styles.modalContent, { backgroundColor: colors.cardBg }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Nova Meta
            </Text>

            <TextInput
              placeholder="Nome da Meta (ex: Viagem para o Caribe)"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.background }
              ]}
              value={formData.name}
              onChangeText={(name) => setFormData({ ...formData, name })}
            />
            <TextInput
              placeholder="Valor Alvo (R$)"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.background }
              ]}
              keyboardType="numeric"
              value={formData.targetAmount}
              onChangeText={(targetAmount) => setFormData({ ...formData, targetAmount })}
            />

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.primary, marginTop: 20 }]}
              onPress={handleAddGoal}
            >
              <Text style={styles.modalButtonText}>Adicionar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.error }]}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.modalButtonText}>Cancelar</Text>
            </TouchableOpacity>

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
  summaryCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    alignItems: 'center',
  },
  summaryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  goalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalName: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  progressBar: {
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  goalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 12,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 40,
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    width: '100%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 10,
  },
  modalButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  modalButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },

  addButton: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',

    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 30,
    lineHeight: 30,
  },
});