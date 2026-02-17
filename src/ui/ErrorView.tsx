import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const ErrorView: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 12, backgroundColor: '#ffe6e6', borderRadius: 6, marginVertical: 8 },
  text: { color: '#900' }
});
