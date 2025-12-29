import { StyleSheet, TextInput } from 'react-native';

export default function SearchBar({ value, onChange }) {
  return (
    <TextInput
      style={styles.search}
      placeholder="Search by name or email"
      value={value}
      onChangeText={onChange}
    />
  );
}

const styles = StyleSheet.create({
  search: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
});
