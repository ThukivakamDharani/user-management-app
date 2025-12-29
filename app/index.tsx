import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import SearchBar from '../components/SearchBar';
import UserItem from '../components/UserItem';

/* Notification handler (mobile only) */
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export default function Index() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    requestPermission();
    fetchUsers();
    loadFavorites();
  }, []);

  /* Request notification permission */
  const requestPermission = async () => {
    if (Platform.OS === 'web') return;

    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Notification permission not granted');
    }
  };

  /* Fetch users */
  const fetchUsers = async () => {
    try {
      setError(null);
      const response = await fetch(
        'https://jsonplaceholder.typicode.com/users'
      );
      const data = await response.json();
      setUsers(data);
    } catch {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  /* Pull-to-refresh */
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  };

  /* Load favorites */
  const loadFavorites = async () => {
    const stored = await AsyncStorage.getItem('favorites');
    if (stored) setFavorites(JSON.parse(stored));
  };

  /* Save favorites */
  const saveFavorites = async (data) => {
    await AsyncStorage.setItem('favorites', JSON.stringify(data));
  };

  /* Show notification */
  const showFavoriteNotification = async (userName) => {
    if (Platform.OS === 'web') return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Added to Favorites',
        body: `User ${userName} has been added to favorites`,
      },
      trigger: null,
    });
  };

  /* Toggle favorite */
  const toggleFavorite = (user) => {
    const isFavorite = favorites.some((fav) => fav.id === user.id);
    let updatedFavorites;

    if (isFavorite) {
      updatedFavorites = favorites.filter((fav) => fav.id !== user.id);
    } else {
      updatedFavorites = [...favorites, user];
      showFavoriteNotification(user.name);
    }

    setFavorites(updatedFavorites);
    saveFavorites(updatedFavorites);
  };

  /* Search filter */
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchText.toLowerCase()) ||
      user.email.toLowerCase().includes(searchText.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading users...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>User Management</Text>

      <SearchBar value={searchText} onChange={setSearchText} />

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id.toString()}
        refreshing={refreshing}
        onRefresh={onRefresh}
        renderItem={({ item }) => (
          <UserItem
            user={item}
            isFavorite={favorites.some((fav) => fav.id === item.id)}
            onToggleFavorite={toggleFavorite}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
});
