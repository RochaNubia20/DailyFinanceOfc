import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet } from 'react-native';
import { isValidAmount } from '../../../utils/validators';

export default function TransactionInput({ onSubmit }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');

  const submit = () => {
    if (!title || !isValidAmount(amount)) return;
    onSubmit && onSubmit({ id: Date.now().toString(), title, amount: Number(amount), date: new Date().toISOString() });
    setTitle('');
    setAmount('');
  };

  return (
    <View style={styles.row}>
      <TextInput placeholder="Title" value={title} onChangeText={setTitle} style={[styles.input, { marginRight: 8 }]} />
      <TextInput placeholder="Amount" value={amount} onChangeText={setAmount} style={[styles.input, { width: 100, marginRight: 8 }]} keyboardType="numeric" />
      <Button title="Add" onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', padding: 8, borderRadius: 6 },
});
