import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing } from '../constants/theme';

export default function HomeScreen({ navigation }) {
  const [photos, setPhotos] = useState([]);

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera permission needed', 'Please enable camera access in settings.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) {
      setPhotos((prev) => [...prev, result.assets[0]]);
    }
  }

  async function pickFromLibrary() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo library permission needed', 'Please enable photo access in settings.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
      allowsMultipleSelection: true,
    });
    if (!result.canceled) {
      setPhotos((prev) => [...prev, ...result.assets]);
    }
  }

  function removePhoto(index) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function goToReport() {
    if (photos.length === 0) {
      Alert.alert('Add a photo first', 'Take or choose at least one photo of your document.');
      return;
    }
    navigation.navigate('Report', { photos });
    setPhotos([]);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Medical Assistant</Text>
      <Text style={styles.subtitle}>
        Photograph a prescription, lab result, or diagnostic report to get a
        plain-language explanation.
      </Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button} onPress={takePhoto}>
          <Text style={styles.buttonText}>📷 Take Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={pickFromLibrary}>
          <Text style={styles.buttonText}>🖼 Choose Photos</Text>
        </TouchableOpacity>
      </View>

      {photos.length > 0 && (
        <View style={styles.previewGrid}>
          {photos.map((photo, index) => (
            <View key={index} style={styles.previewItem}>
              <Image source={{ uri: photo.uri }} style={styles.previewImage} />
              <TouchableOpacity style={styles.removeBadge} onPress={() => removePhoto(index)}>
                <Text style={styles.removeBadgeText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={[styles.analyzeButton, photos.length === 0 && styles.analyzeButtonDisabled]}
        onPress={goToReport}
        disabled={photos.length === 0}
      >
        <Text style={styles.analyzeButtonText}>Analyze Document</Text>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Educational tool only. Not a substitute for professional medical advice.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, backgroundColor: colors.background, flexGrow: 1 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginTop: spacing.lg },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: spacing.sm, marginBottom: spacing.lg },
  buttonRow: { flexDirection: 'row', gap: spacing.md },
  button: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonSecondary: { backgroundColor: colors.primaryDark },
  buttonText: { color: 'white', fontWeight: '600', fontSize: 15 },
  previewGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  previewItem: { position: 'relative' },
  previewImage: { width: 90, height: 90, borderRadius: 8, backgroundColor: colors.border },
  removeBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: colors.danger,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBadgeText: { color: 'white', fontSize: 12, fontWeight: '700' },
  analyzeButton: {
    marginTop: spacing.xl,
    backgroundColor: colors.success,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  analyzeButtonDisabled: { backgroundColor: colors.border },
  analyzeButtonText: { color: 'white', fontWeight: '700', fontSize: 16 },
  disclaimer: {
    marginTop: spacing.xl,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
