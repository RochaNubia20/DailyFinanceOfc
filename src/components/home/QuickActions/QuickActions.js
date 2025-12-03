
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import useTheme from '../../../hooks/useTheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function QuickActions({ onAdd }) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      {}
      <TouchableOpacity 
        style={[
          styles.btn, 
          { 
            backgroundColor: colors.cardBg, 
            borderColor: colors.border,
          }
        ]} 
        onPress={() => onAdd && onAdd('expense')}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <MaterialCommunityIcons name="cash-minus" size={18} color={colors.error} style={{ marginRight: 8 }} />
          <Text style={[styles.btnText, { color: colors.error }]}>Despesa</Text>
        </View>
      </TouchableOpacity>
      
      {}
      <TouchableOpacity 
        style={[
          styles.btn, 
          styles.primary, 
          { backgroundColor: colors.primary }
        ]} 
        onPress={() => onAdd && onAdd('income')}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <MaterialCommunityIcons name="cash-plus" size={18} color={colors.cardBg} style={{ marginRight: 8 }} />
          <Text style={[styles.btnText, styles.primaryText]}>Renda</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginVertical: 12, 
    gap: 12,
  },
  btn: { 
    padding: 16, 
    borderRadius: 12, 
    flex: 1, 
    alignItems: 'center',
    borderWidth: 1, 
  },
  primary: { 
    borderWidth: 0, 
  },
  btnText: { 
    fontSize: 15, 
    fontWeight: '700',
    color: '#111', 
  },
  primaryText: {
    color: '#FFF', 
  },
});