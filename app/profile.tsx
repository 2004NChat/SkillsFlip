import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking, Alert, Image } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../supabase';

type User = {
  id: string;
  name: string;
  phone: string;
  skill_offer: string;
  skill_want: string;
  rating_avg: number;
  flip_count: number;
  profile_pic: string | null;
};

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const { viewUserId, currentUserId } = useLocalSearchParams();
  const router = useRouter();
  const isOwnProfile = viewUserId === currentUserId;

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', viewUserId)
      .single();
    if (!error && data) {
      if (data.profile_pic) {
        data.profile_pic = `${data.profile_pic}?t=${Date.now()}`;
      }
      setUser(data);
    }
  };

  const renderStars = (rating: number) => {
    const stars = Math.round(rating);
    return '★'.repeat(stars) + '☆'.repeat(5 - stars);
  };

  const handleCall = () => {
    if (user) Linking.openURL(`tel:${user.phone}`);
  };

  const handleWhatsApp = () => {
    if (user) Linking.openURL(`https://wa.me/${user.phone}`);
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.blobTop} />
      <View style={styles.blobTopRight} />

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <View style={styles.avatarContainer}>
        {user.profile_pic ? (
          <Image source={{ uri: user.profile_pic }} style={styles.avatarImageLarge} />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name[0].toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.rating}>{renderStars(user.rating_avg)} ({user.rating_avg.toFixed(1)})</Text>
        <Text style={styles.flipCount}>{user.flip_count} flips completed</Text>
      </View>

      <View style={styles.skillSection}>
        <View style={styles.skillCard}>
          <Text style={styles.skillCardLabel}>TEACHES</Text>
          <Text style={styles.skillCardValue}>{user.skill_offer}</Text>
        </View>
        <View style={[styles.skillCard, styles.skillCardWant]}>
          <Text style={[styles.skillCardLabel, { color: '#2DB8A0' }]}>WANTS TO LEARN</Text>
          <Text style={[styles.skillCardValue, { color: '#2DB8A0' }]}>{user.skill_want}</Text>
        </View>
      </View>

      {!isOwnProfile && (
        <View style={styles.contactSection}>
          <Text style={styles.contactHeading}>Connect with {user.name}</Text>
          <TouchableOpacity style={styles.callButton} onPress={handleCall}>
            <Text style={styles.callButtonText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.whatsappButton} onPress={handleWhatsApp}>
            <Text style={styles.whatsappButtonText}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rateButton}
            onPress={() => router.push({ pathname: '/rate', params: { fromUserId: currentUserId, toUserId: viewUserId, toUserName: user.name } })}
          >
            <Text style={styles.rateButtonText}>Rate this Flipper</Text>
          </TouchableOpacity>
        </View>
      )}

      {isOwnProfile && (
        <View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push({ pathname: '/edit', params: { userId: currentUserId } })}
          >
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={() => router.push('/')}>
            <Text style={styles.logoutButtonText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  blobTop: {
    position: 'absolute', top: -40, left: -40,
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: '#2DB8A0', opacity: 0.9,
  },
  blobTopRight: {
    position: 'absolute', top: -20, right: -30,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#2DB8A0', opacity: 0.3,
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#2DB8A0', fontSize: 16 },
  backButton: { marginTop: 55, marginBottom: 20 },
  backText: { color: '#2DB8A0', fontSize: 16, fontWeight: '600' },
  avatarContainer: { alignItems: 'center', marginBottom: 28 },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#2DB8A0', justifyContent: 'center',
    alignItems: 'center', marginBottom: 12,
  },
  avatarImageLarge: { width: 90, height: 90, borderRadius: 45, marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 38, fontWeight: 'bold' },
  name: { fontSize: 26, fontWeight: 'bold', color: '#111', marginBottom: 4 },
  rating: { fontSize: 18, color: '#F5A623', marginBottom: 4 },
  flipCount: { fontSize: 14, color: '#888' },
  skillSection: { marginBottom: 28 },
  skillCard: {
    backgroundColor: '#2DB8A0', borderRadius: 14,
    padding: 18, marginBottom: 12, alignItems: 'center',
  },
  skillCardWant: { backgroundColor: '#E8F8F5' },
  skillCardLabel: { fontSize: 11, fontWeight: 'bold', color: '#fff', letterSpacing: 1.5, marginBottom: 6 },
  skillCardValue: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  contactSection: { marginBottom: 20 },
  contactHeading: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 14, textAlign: 'center' },
  callButton: {
    backgroundColor: '#2DB8A0', borderRadius: 10,
    height: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  callButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  whatsappButton: {
    backgroundColor: '#25D366', borderRadius: 10,
    height: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  whatsappButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  rateButton: {
    borderWidth: 2, borderColor: '#2DB8A0', borderRadius: 10,
    height: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  rateButtonText: { color: '#2DB8A0', fontSize: 16, fontWeight: 'bold' },
  editButton: {
    backgroundColor: '#2DB8A0', borderRadius: 10,
    height: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  editButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  logoutButton: {
    borderWidth: 2, borderColor: '#ff4444', borderRadius: 10,
    height: 50, justifyContent: 'center', alignItems: 'center', marginTop: 8,
  },
  logoutButtonText: { color: '#ff4444', fontSize: 16, fontWeight: 'bold' },
});