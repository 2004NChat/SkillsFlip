import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../supabase';

type User = {
  id: string;
  name: string;
  skill_offer: string;
  skill_want: string;
  rating_avg: number;
  flip_count: number;
  profile_pic: string | null;
};
export default function Feed() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { userId } = useLocalSearchParams();
  const router = useRouter();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .neq('id', userId);
    if (!error && data) setUsers(data);
    setLoading(false);
  };

  const renderStars = (rating: number) => {
    const stars = Math.round(rating);
    return '★'.repeat(stars) + '☆'.repeat(5 - stars);
  };

  const renderCard = ({ item }: { item: User }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        {item.profile_pic ? (
          <Image source={{ uri: item.profile_pic }} style={styles.avatarImage} />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.name[0].toUpperCase()}</Text>
          </View>
        )}
        <View style={styles.cardHeaderText}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardRating}>{renderStars(item.rating_avg)} ({item.rating_avg.toFixed(1)})</Text>
          <Text style={styles.flipCount}>{item.flip_count} flips done</Text>
        </View>
      </View>

      <View style={styles.skillRow}>
        <View style={styles.skillBadge}>
          <Text style={styles.skillLabel}>TEACHES</Text>
          <Text style={styles.skillValue}>{item.skill_offer}</Text>
        </View>
        <View style={styles.arrow}>
          <Text style={styles.arrowText}>⇄</Text>
        </View>
        <View style={[styles.skillBadge, styles.skillBadgeWant]}>
          <Text style={[styles.skillLabel, { color: '#2DB8A0' }]}>WANTS</Text>
          <Text style={[styles.skillValue, { color: '#2DB8A0' }]}>{item.skill_want}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.connectButton}
        onPress={() => router.push({ pathname: '/profile', params: { viewUserId: item.id, currentUserId: userId } })}
      >
        <Text style={styles.connectButtonText}>View Profile</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2DB8A0" />
        <Text style={styles.loadingText}>Finding skill flippers...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.blobTop} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>SkillFlip</Text>
        <TouchableOpacity onPress={() => router.push({ pathname: '/profile', params: { viewUserId: userId, currentUserId: userId } })}>
          <Text style={styles.profileIcon}>My Profile</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subheading}>Find your skill match</Text>

      {users.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No other users yet!</Text>
          <Text style={styles.emptySubtext}>Share the app with friends to get started</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={renderCard}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  blobTop: {
    position: 'absolute', top: -40, left: -40,
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: '#2DB8A0', opacity: 0.15,
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#2DB8A0', fontSize: 16 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20,
    paddingTop: 55, paddingBottom: 10,
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#2DB8A0' },
  profileIcon: { fontSize: 14, color: '#2DB8A0', fontWeight: '600' },
  subheading: { fontSize: 14, color: '#888', paddingHorizontal: 20, marginBottom: 12 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  card: {
    backgroundColor: '#fff', borderRadius: 16,
    padding: 18, marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.08,
    shadowRadius: 8, elevation: 3,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#2DB8A0', justifyContent: 'center',
    alignItems: 'center', marginRight: 12,
  },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  cardHeaderText: { flex: 1 },
  cardName: { fontSize: 18, fontWeight: 'bold', color: '#111' },
  cardRating: { fontSize: 14, color: '#F5A623', marginTop: 2 },
  flipCount: { fontSize: 12, color: '#888', marginTop: 2 },
  skillRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  skillBadge: {
    flex: 1, backgroundColor: '#2DB8A0',
    borderRadius: 10, padding: 10, alignItems: 'center',
  },
  skillBadgeWant: { backgroundColor: '#E8F8F5' },
  skillLabel: { fontSize: 10, fontWeight: 'bold', color: '#fff', letterSpacing: 1 },
  skillValue: { fontSize: 13, fontWeight: '600', color: '#fff', marginTop: 2 },
  arrow: { paddingHorizontal: 8 },
  arrowText: { fontSize: 20, color: '#2DB8A0' },
  connectButton: {
    backgroundColor: '#2DB8A0', borderRadius: 10,
    height: 44, justifyContent: 'center', alignItems: 'center',
  },
  connectButtonText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  avatarImage: { width: 52, height: 52, borderRadius: 26 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#888', textAlign: 'center' },
});