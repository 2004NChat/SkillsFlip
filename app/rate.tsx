   import { View, Text, TouchableOpacity, StyleSheet, TextInput, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../supabase';

export default function Rate() {
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');
  const { fromUserId, toUserId, toUserName } = useLocalSearchParams();
  const router = useRouter();

  const handleSubmit = async () => {
    if (stars === 0) {
      Alert.alert('Please select a star rating');
      return;
    }

    const { error: ratingError } = await supabase
      .from('ratings')
      .insert([{ from_user_id: fromUserId, to_user_id: toUserId, stars, review }]);

    if (ratingError) {
      Alert.alert('Error', ratingError.message);
      return;
    }

    const { data: allRatings, error: fetchError } = await supabase
      .from('ratings')
      .select('stars')
      .eq('to_user_id', toUserId);

    if (!fetchError && allRatings) {
      const avg = allRatings.reduce((sum, r) => sum + r.stars, 0) / allRatings.length;
      await supabase
        .from('users')
        .update({ rating_avg: avg, flip_count: allRatings.length })
        .eq('id', toUserId);
    }

    Alert.alert('Rating Submitted!', `You rated ${toUserName} ${stars} stars`, [
      { text: 'OK', onPress: () => router.push({ pathname: '/feed', params: { userId: fromUserId } }) }
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.blobTop} />
      <View style={styles.blobTopRight} />

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>Rate your Flip</Text>
      <Text style={styles.subheading}>How was your experience with {toUserName}?</Text>

      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => setStars(star)}>
            <Text style={[styles.star, stars >= star && styles.starSelected]}>★</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.starLabel}>
        {stars === 0 && 'Tap to rate'}
        {stars === 1 && 'Poor'}
        {stars === 2 && 'Fair'}
        {stars === 3 && 'Good'}
        {stars === 4 && 'Great'}
        {stars === 5 && 'Excellent!'}
      </Text>

      <Text style={styles.label}>Leave a review (optional)</Text>
      <TextInput
        style={styles.reviewInput}
        placeholder="Share your experience..."
        multiline
        numberOfLines={4}
        value={review}
        onChangeText={setReview}
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Submit Rating</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24 },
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
  backButton: { marginTop: 55, marginBottom: 20 },
  backText: { color: '#2DB8A0', fontSize: 16, fontWeight: '600' },
  heading: { fontSize: 30, fontWeight: 'bold', color: '#111', marginBottom: 6 },
  subheading: { fontSize: 14, color: '#888', marginBottom: 36 },
  starsContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 12 },
  star: { fontSize: 48, color: '#ddd', marginHorizontal: 6 },
  starSelected: { color: '#F5A623' },
  starLabel: { textAlign: 'center', fontSize: 16, color: '#555', marginBottom: 32, fontWeight: '600' },
  label: { fontSize: 15, fontWeight: '600', color: '#111', marginBottom: 10 },
  reviewInput: {
    borderWidth: 1.5, borderColor: '#2DB8A0',
    borderRadius: 12, padding: 14,
    fontSize: 15, color: '#111',
    textAlignVertical: 'top',
    marginBottom: 28, minHeight: 110,
  },
  button: {
    backgroundColor: '#2DB8A0', borderRadius: 10,
    height: 52, justifyContent: 'center', alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});