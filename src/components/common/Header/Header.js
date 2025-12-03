
import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useTheme from '../../../hooks/useTheme'; 

export default function Header({ title = 'Daily Finance' }) {
  const { colors } = useTheme(); 

  return (
    
    <SafeAreaView style={[styles.container]} edges={["top"]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  title: { 
    fontSize: 22, 
    fontWeight: '800' 
  },
});