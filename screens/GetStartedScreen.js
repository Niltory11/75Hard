import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function GetStartedScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Join with 10,000</Text>
            <Text style={styles.headerSubtitle}>Challenge taker</Text>
            <View style={styles.ratingContainer}>
              <Text style={styles.stars}>⭐⭐⭐⭐⭐</Text>
            </View>
          </View>

          {/* Challenge Rules */}
          <View style={styles.rulesContainer}>
            <Text style={styles.rulesTitle}>The 5 Rules</Text>
            
            <View style={styles.ruleItem}>
              <View style={styles.ruleNumber}>
                <Text style={styles.ruleNumberText}>1</Text>
              </View>
              <Text style={styles.ruleText}>Follow a diet - No cheat meals or alcohol</Text>
            </View>

            <View style={styles.ruleItem}>
              <View style={styles.ruleNumber}>
                <Text style={styles.ruleNumberText}>2</Text>
              </View>
              <Text style={styles.ruleText}>Workout for 45 minutes (one must be outdoors)</Text>
            </View>

            <View style={styles.ruleItem}>
              <View style={styles.ruleNumber}>
                <Text style={styles.ruleNumberText}>3</Text>
              </View>
              <Text style={styles.ruleText}>Drink 1 gallon of water daily</Text>
            </View>

            <View style={styles.ruleItem}>
              <View style={styles.ruleNumber}>
                <Text style={styles.ruleNumberText}>4</Text>
              </View>
              <Text style={styles.ruleText}>Read 10 pages of non-fiction</Text>
            </View>

            <View style={styles.ruleItem}>
              <View style={styles.ruleNumber}>
                <Text style={styles.ruleNumberText}>5</Text>
              </View>
              <Text style={styles.ruleText}>Take a progress photo</Text>
            </View>
          </View>

          {/* CTA Button */}
          <TouchableOpacity 
            style={styles.ctaButton}
            onPress={() => navigation.navigate('Home')}
          >
            <LinearGradient
              colors={['#00d4ff', '#0099cc']}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>Join 75 Hard Challenge</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Terms */}
          <Text style={styles.termsText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </ScrollView>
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
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#00d4ff',
    textAlign: 'center',
    marginBottom: 16,
  },
  ratingContainer: {
    marginTop: 8,
  },
  stars: {
    fontSize: 20,
  },
  rulesContainer: {
    marginBottom: 40,
  },
  rulesTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 30,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  ruleNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00d4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  ruleNumberText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  ruleText: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 22,
  },
  ctaButton: {
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  ctaGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  ctaText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  termsText: {
    color: '#a0a0a0',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 20,
  },
});
