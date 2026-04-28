import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../supabase';

type User = {
  id: string;
  name: string;
  phone: string;
  skill_offer: string;
  skill_want: string;
  profile_pic: string | null;
};

export default function Edit() {
  const [name, setName] = useState('');
  const [skillOffer, setSkillOffer] = useState('');
  const [skillWant, setSkillWant] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [existingPic, setExistingPic] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const { userId } = useLocalSearchParams();
  const router = useRouter();

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    if (!error && data) {
      setName(data.name);
      setSkillOffer(data.skill_offer);
      setSkillWant(data.skill_want);
      setExistingPic(data.profile_pic);
    }
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow access to your photos');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string) => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const arrayBuffer = await new Response(blob).arrayBuffer();
    const fileName = `${userId}.jpg`;
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, arrayBuffer, { contentType: 'image/jpeg', upsert: true });
    if (error) return null;
    const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleSave = async () => {
    if (!name || !skillOffer || !skillWant) {
      Alert.alert('Missing Fields', 'Please fill in all fields');
      return;
    }
    setUploading(true);

    let profilePicUrl = existingPic;
    if (imageUri) {
      const uploaded = await uploadImage(imageUri);
      if (uploaded) profilePicUrl = uploaded;
    }

    const { error } = await supabase
      .from('users')
      .update({ name, skill_offer: skillOffer, skill_want: skillWant, profile_pic: profilePicUrl })
      .eq('id', userId);

    setUploading(false);

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    Alert.alert('Profile Updated!', 'Your changes have been saved', [
      { text: 'OK', onPress: () => router.push({ pathname: '/profile', params: { viewUserId: userId, currentUserId: userId } }) }
    ]);
  };

  const currentImage = imageUri || existingPic;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.blobTop} />
      <View style={styles.blobTopRight} />

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>Edit Profile</Text>
      <Text style={styles.subheading}>Update your details</Text>

      <TouchableOpacity style={styles.avatarPicker} onPress={pickImage}>
        {currentImage ? (
          <Image source={{ uri: currentImage }} style={styles.avatarImage} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarPlaceholderText}>+ Photo</Text>
          </View>
        )}
      </TouchableOpacity>
      <Text style={styles.avatarHint}>Tap to change profile photo</Text>

      <Text style={styles.label}>Your Name</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
        />
      </View>

      <Text style={styles.label}>Skill I Can Teach</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="e.g. Guitar, Cooking, Python"
          value={skillOffer}
          onChangeText={setSkillOffer}
        />
      </View>

      <Text style={styles.label}>Skill I Want To Learn</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="e.g. Spanish, Yoga, Photography"
          value={skillWant}
          onChangeText={setSkillWant}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSave} disabled={uploading}>
        <Text style={styles.buttonText}>{uploading ? 'Saving...' : 'Save Changes'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { paddingHorizontal: 28, paddingBottom: 40 },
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
  heading: { fontSize: 32, fontWeight: 'bold', color: '#111', marginBottom: 4 },
  subheading: { fontSize: 14, color: '#888', marginBottom: 24 },
  avatarPicker: { alignSelf: 'center', marginBottom: 8 },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#E8F8F5', borderWidth: 2,
    borderColor: '#2DB8A0', borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarPlaceholderText: { color: '#2DB8A0', fontWeight: '600', fontSize: 14 },
  avatarHint: { textAlign: 'center', color: '#aaa', fontSize: 12, marginBottom: 24 },
  label: { fontSize: 15, fontWeight: '600', color: '#111', marginBottom: 8 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#2DB8A0',
    borderRadius: 10, paddingHorizontal: 12,
    marginBottom: 20, height: 50,
  },
  input: { flex: 1, fontSize: 15, color: '#111' },
  button: {
    backgroundColor: '#2DB8A0', borderRadius: 10,
    height: 50, justifyContent: 'center', alignItems: 'center',
    marginBottom: 20, marginTop: 8,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});