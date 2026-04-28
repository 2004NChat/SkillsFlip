import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '../supabase';

export default function Index() {
  const [phone, setPhone] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    if (!phone) {
      alert('Please enter your phone number');
      return;
    }
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .single();

    if (error || !data) {
      alert('User not found. Please register first.');
      return;
    }
    router.push({ pathname: '/feed', params: { userId: data.id } });
  };

  return (
    <View style={styles.container}>
      <View style={styles.blobTop} />
      <View style={styles.blobTopRight} />

      <View style={styles.logoRow}>
        <Text style={styles.logoText}>SkillFlip</Text>
      </View>

      <Text style={styles.heading}>Log in</Text>
      <Text style={styles.subheading}>Lets start flipping skills</Text>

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

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/register')}>
        <Text style={styles.registerText}>
          Don't have an account? <Text style={styles.registerLink}>Sign Up</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 28 },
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
  logoRow: { marginTop: 80, flexDirection: 'row', alignItems: 'center', marginBottom: 40 },
  logoText: { fontSize: 24, fontWeight: 'bold', color: '#2DB8A0' },
  heading: { fontSize: 32, fontWeight: 'bold', color: '#111', marginBottom: 4 },
  subheading: { fontSize: 14, color: '#888', marginBottom: 32 },
  label: { fontSize: 15, fontWeight: '600', color: '#111', marginBottom: 8 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#2DB8A0',
    borderRadius: 10, paddingHorizontal: 12,
    marginBottom: 24, height: 50,
  },
  input: { flex: 1, fontSize: 15, color: '#111' },
  button: {
    backgroundColor: '#2DB8A0', borderRadius: 10,
    height: 50, justifyContent: 'center', alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  registerText: { textAlign: 'center', color: '#555', fontSize: 14 },
  registerLink: { color: '#2DB8A0', fontWeight: 'bold' },
});