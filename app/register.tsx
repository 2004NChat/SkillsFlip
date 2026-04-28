import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../supabase';
import * as FileSystem from 'expo-file-system';

const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_SECRET!;

export default function Register() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [skillOffer, setSkillOffer] = useState('');
  const [skillWant, setSkillWant] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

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

  const uploadImage = async (uri: string, userId: string) => {
    try {
      const fileName = `${userId}.jpg`;
     const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64' as any,
      });
      const byteArray = Uint8Array.from(atob(base64), c => c.charCodeAt(0));

      const { error } = await supabase.storage
        .from('avatars')
        .upload(fileName, byteArray, { contentType: 'image/jpeg', upsert: true });

      if (error) {
        Alert.alert('Upload Error', error.message);
        return null;
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      return data.publicUrl;
    } catch (err: any) {
      Alert.alert('Upload Exception', err.message);
      return null;
    }
  };

  const handleRegister = async () => {
    if (!name || !phone || !skillOffer || !skillWant) {
      Alert.alert('Missing Fields', 'Please fill in all fields');
      return;
    }
    setUploading(true);

    const { data, error } = await supabase
      .from('users')
      .insert([{ name, phone, skill_offer: skillOffer, skill_want: skillWant }])
      .select()
      .single();

    if (error) {
      setUploading(false);
      Alert.alert('Error', error.message);
      return;
    }

    if (imageUri) {
      const publicUrl = await uploadImage(imageUri, data.id);
      if (publicUrl) {
        await supabase.from('users').update({ profile_pic: publicUrl }).eq('id', data.id);
      }
    }

    setUploading(false);
    Alert.alert('Welcome to SkillFlip!', 'Account created successfully');
    router.push({ pathname: '/feed', params: { userId: data.id } });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.blobTop} />
      <View style={styles.blobTopRight} />

      <Text style={styles.logoText}>SkillFlip</Text>
      <Text style={styles.heading}>Sign Up</Text>
      <Text style={styles.subheading}>Join the skill exchange community</Text>

      <TouchableOpacity style={styles.avatarPicker} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.avatarImage} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarPlaceholderText}>+ Photo</Text>
          </View>
        )}
      </TouchableOpacity>
      <Text style={styles.avatarHint}>Tap to add profile photo (optional)</Text>

      <Text style={styles.label}>Your Name</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
        />
      </View>

      <Text style={styles.label}>Phone Number</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter your phone number"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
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

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={uploading}>
        <Text style={styles.buttonText}>{uploading ? 'Creating account...' : 'Create Account'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/')}>
        <Text style={styles.loginText}>
          Already have an account? <Text style={styles.loginLink}>Log In</Text>
        </Text>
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
  logoText: { fontSize: 24, fontWeight: 'bold', color: '#2DB8A0', marginTop: 80, marginBottom: 16 },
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
  loginText: { textAlign: 'center', color: '#555', fontSize: 14 },
  loginLink: { color: '#2DB8A0', fontWeight: 'bold' },
});