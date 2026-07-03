import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Radius, Spacing, wp, hp } from '../../constants';
import { Images } from '../../constants/Images';
import Button from '../../components/Button';

export default function OnboardingScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.md }]}>
      <StatusBar style="light" />
      
      {/* Top Header Logo */}
      <View style={styles.headerContainer}>
        <Text style={styles.logoText}>CABER</Text>
      </View>

      {/* Center Image/Graphic */}
      <View style={styles.imageContainer}>
        <Image
          source={Images.onboarding}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      {/* Bottom Text and Button */}
      <View style={styles.bottomContainer}>
        <Text style={styles.title}>Book Ride</Text>
        
        <Text style={styles.subtitle}>
          Enjoy A Smoother, Faster Experience By Booking Your Ride With Fayetr!
        </Text>

        <Button
          title="Try Now"
          variant="dark"
          iconName="arrow-forward"
          onPress={() => navigation.navigate('Login')}
          style={styles.button}
          textStyle={styles.buttonText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary, // Vibrant Blue
    justifyContent: 'space-between',
    paddingHorizontal: wp(6),
  },
  headerContainer: {
    marginTop: hp(2),
    alignItems: 'flex-start',
  },
  logoText: {
    fontSize: FontSize.xxl,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 1.5,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: wp(80),
    height: hp(40),
  },
  bottomContainer: {
    alignItems: 'center',
    marginBottom: hp(2),
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FontSize.md,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    paddingHorizontal: wp(5),
    lineHeight: hp(2.6),
    marginBottom: Spacing.xl,
  },
  button: {
    backgroundColor: Colors.black,
    height: hp(6.5),
    borderRadius: Radius.xl, // Highly rounded capsule shape
    width: wp(80),
    justifyContent: 'center',
  },
  buttonText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
});
