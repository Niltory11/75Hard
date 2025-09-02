import React, { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { 
  StyleSheet, 
  Text, 
  View, 
  Animated, 
  Dimensions,
  SafeAreaView 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Navigate to onboarding after splash animation completes
      setTimeout(() => {
        navigation.replace('Onboarding1');
      }, 1000);
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.gradient}
      >
        <StatusBar style="light" />
        
        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          {/* Logo/Icon */}
          <View style={styles.logoContainer}>
            <Text style={styles.logoNumber}>75</Text>
            <Text style={styles.logoText}>HARD</Text>
          </View>
          
          {/* Tagline */}
          <Animated.View 
            style={[
              styles.taglineContainer,
              {
                transform: [{ translateY: slideAnim }],
                opacity: fadeAnim
              }
            ]}
          >
            <Text style={styles.tagline}>Transform Your Life</Text>
            <Text style={styles.subtitle}>75 Days • 5 Rules • 1 Goal</Text>
          </Animated.View>
          
          {/* Loading indicator */}
          <Animated.View 
            style={[
              styles.loadingContainer,
              { opacity: fadeAnim }
            ]}
          >
            <View style={styles.loadingBar}>
              <View style={styles.loadingProgress} />
            </View>
            <Text style={styles.loadingText}>Loading your journey...</Text>
          </Animated.View>
        </Animated.View>
        
        {/* Bottom decoration */}
        <View style={styles.bottomDecoration}>
          <View style={styles.decorationLine} />
          <Text style={styles.versionText}>v1.0.0</Text>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoNumber: {
    fontSize: 80,
    fontWeight: '900',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    letterSpacing: -2,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#00d4ff',
    letterSpacing: 8,
    marginTop: -10,
  },
  taglineContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  tagline: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#a0a0a0',
    textAlign: 'center',
    letterSpacing: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    position: 'absolute',
    bottom: 120,
    width: '100%',
  },
  loadingBar: {
    width: 200,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 16,
  },
  loadingProgress: {
    height: '100%',
    width: '60%',
    backgroundColor: '#00d4ff',
    borderRadius: 2,
  },
  loadingText: {
    fontSize: 14,
    color: '#a0a0a0',
    letterSpacing: 0.5,
  },
  bottomDecoration: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  decorationLine: {
    width: 60,
    height: 2,
    backgroundColor: '#00d4ff',
    marginBottom: 12,
    borderRadius: 1,
  },
  versionText: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 1,
  },
});
