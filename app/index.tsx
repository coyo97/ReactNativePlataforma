import React from 'react';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const features = [
  {
    icon: 'chat' as const,
    title: 'Chat en tiempo real',
    desc: 'Habla con tus compañeros y profesores.',
  },
  {
    icon: 'cloud-upload' as const,
    title: 'Material educativo',
    desc: 'Comparte y descarga apuntes y recursos.',
  },
  {
    icon: 'live-tv' as const,
    title: 'Streams académicos',
    desc: 'Asiste a clases o tutorías en vivo.',
  },
  {
    icon: 'school' as const,
    title: 'Grupos de estudio',
    desc: 'Crea grupos y colabora en proyectos.',
  },
];

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.logoWrapper}>
            <Image
              source={require('../assets/images/Escudo_Universidad_Autónoma_Tomás_Frías.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.hero}>
            <Text style={styles.title}>¡Bienvenid@s a la Comunidad UATF!</Text>
            <Text style={styles.subtitle}>
              Conecta, comparte y aprende con estudiantes de toda la universidad
              en un espacio diseñado para el crecimiento académico.
            </Text>

            <View style={styles.ctaStack}>
              <Pressable
                style={[styles.button, styles.primaryButton]}
                onPress={() => router.push('/(auth)/login')}
              >
                <Text style={styles.primaryButtonText}>Crear cuenta</Text>
              </Pressable>

              <Pressable
                style={[styles.button, styles.secondaryButton]}
                onPress={() => router.push('/(auth)/login')}
              >
                <Text style={styles.secondaryButtonText}>Iniciar sesión</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.featureGrid}>
            {features.map((item) => (
              <View key={item.title} style={styles.featureCard}>
                <View style={styles.iconWrapper}>
                  <MaterialIcons
                    name={item.icon}
                    size={28}
                    color="#8B0000"
                  />
                </View>

                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDesc}>{item.desc}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F6F2',
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 24,
  },
  logoWrapper: {
    alignItems: 'center',
    marginTop: 8,
  },
  logo: {
    width: 132,
    height: 132,
    opacity: 0.92,
  },
  hero: {
    alignItems: 'center',
    gap: 14,
  },
  title: {
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '800',
    textAlign: 'center',
    color: '#1C1C1C',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: '#555555',
    paddingHorizontal: 4,
  },
  ctaStack: {
    width: '100%',
    marginTop: 6,
    gap: 12,
  },
  button: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  primaryButton: {
    backgroundColor: '#8B0000',
    borderWidth: 1,
    borderColor: '#8B0000',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#8B0000',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButtonText: {
    color: '#8B0000',
    fontSize: 16,
    fontWeight: '700',
  },
  featureGrid: {
    gap: 14,
    marginTop: 8,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECE7DF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FCE8E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1F1F1F',
    marginBottom: 6,
  },
  featureDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: '#666666',
  },
});
