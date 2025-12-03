
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useTheme from '../hooks/useTheme';
import useTransactions from '../hooks/useTransactions';
import Header from '../components/common/Header/Header';
import storageService from '../services/storageService';

export default function Settings() {
  const { colors, theme, toggleTheme } = useTheme();
  const { transactions, clearAllData } = useTransactions();
  const [backups, setBackups] = useState([]);

  
  const shadowStyle = {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  };

  const loadBackups = async () => {
    const savedBackups = await storageService.listBackups();
    setBackups(savedBackups);
  };
  
  useEffect(() => {
    loadBackups();
  }, []);

  const handleToggleTheme = async () => {
    await toggleTheme();
  };

  const handleCreateBackup = async () => {
    const result = await storageService.createBackup();
    if (result.success) {
      Alert.alert('Sucesso', 'Backup criado com sucesso!');
      loadBackups();
    } else {
      Alert.alert('Erro', result.error);
    }
  };

  const handleRestoreBackup = async (backupKey) => {
    Alert.alert(
      'Confirmar',
      'Deseja restaurar este backup? Os dados atuais serão substituídos.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          onPress: async () => {
            const result = await storageService.restoreBackup(backupKey);
            if (result.success) {
              Alert.alert('Sucesso', 'Dados restaurados. Reinicie o app para aplicar.');
              
            } else {
              Alert.alert('Erro', result.error);
            }
          },
        },
      ]
    );
  };
  
  const handleClearAllData = () => {
    Alert.alert(
      'CUIDADO',
      'Deseja apagar TODOS os dados (transações, metas, configurações)? Esta ação é irreversível.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'APAGAR TUDO',
          style: 'destructive',
          onPress: async () => {
            
            await storageService.clearAllData();
            if (typeof clearAllData === 'function') await clearAllData();
            Alert.alert('Sucesso', 'Todos os dados foram apagados.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView 
        
        style={[styles.container, { backgroundColor: 'transparent' }]}
    >
      <Header title="Configurações" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {}
        <View 
            style={[
                styles.settingsContainer, 
                { 
                    backgroundColor: colors.cardBg, 
                    borderColor: colors.border,
                    shadowColor: colors.shadow,
                }, 
                shadowStyle
            ]}
        >
            {}
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Aparência</Text>
            </View>
            <View style={[styles.settingRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>
                    Modo Escuro
                </Text>
                <Switch
                    trackColor={{ false: colors.textTertiary, true: colors.primaryLight }}
                    thumbColor={theme === 'dark' ? colors.primary : colors.cardBg}
                    ios_backgroundColor={colors.textTertiary}
                    onValueChange={handleToggleTheme}
                    value={theme === 'dark'}
                />
            </View>
            
            {}
            <View style={[styles.sectionHeader, { marginTop: 20 }]}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Backup & Dados</Text>
            </View>

            <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.primary, shadowColor: colors.shadow }, shadowStyle]}
                onPress={handleCreateBackup}
            >
                <Text style={styles.buttonText}>Fazer Backup Agora ({transactions.length} transações)</Text>
            </TouchableOpacity>

            <View style={styles.backupsList}>
                <Text style={[styles.backupTitle, { color: colors.textSecondary }]}>
                    Backups Salvos:
                </Text>
                {backups.length === 0 ? (
                    <Text style={{ color: colors.textSecondary, marginTop: 8 }}>Nenhum backup local.</Text>
                ) : (
                    backups.map((b) => (
                        <View key={b.key} style={[styles.backupRow, { borderColor: colors.border }]}>
                            <Text style={[styles.backupText, { color: colors.textPrimary }]}>
                                {new Date(b.timestamp).toLocaleString('pt-BR')}
                            </Text>
                            <TouchableOpacity onPress={() => handleRestoreBackup(b.key)}>
                                <Text style={{ color: colors.primary, fontWeight: '700' }}>
                                    Restaurar
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </View>
            
            <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.error, marginTop: 30, shadowColor: colors.shadow }, shadowStyle]}
                onPress={handleClearAllData}
            >
                <Text style={styles.buttonText}>Limpar Todos os Dados</Text>
            </TouchableOpacity>

        </View>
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
  
  settingsContainer: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  backupsList: {
    marginTop: 20,
  },
  backupTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  backupRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  backupText: {
    fontSize: 14,
  },
});