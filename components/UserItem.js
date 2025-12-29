import { View, Text, StyleSheet } from 'react-native';
import React from 'react';

function UserItem({ user, isFavorite, onToggleFavorite }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.name}>{user.name}</Text>

        <Text style={styles.star} onPress={() => onToggleFavorite(user)}>
          {isFavorite ? '⭐' : '☆'}
        </Text>
      </View>

      <Text>{user.email}</Text>
      <Text>{user.address.city}</Text>
    </View>
  );
}

// Prevent unnecessary re-renders
export default React.memo(UserItem);

const styles = StyleSheet.create({
  card: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 10,
  },
  name: {
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  star: {
    fontSize: 22,
  },
});
