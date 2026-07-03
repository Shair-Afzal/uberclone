import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Radius, Spacing, wp, hp } from '../constants';

export default function Button({
  title,
  onPress,
  variant = 'primary', // 'primary', 'secondary', 'outline', 'dark', 'light'
  loading = false,
  disabled = false,
  iconName,
  iconRight = true,
  style,
  textStyle,
  ...props
}) {
  const getButtonStyles = () => {
    switch (variant) {
      case 'secondary':
        return styles.secondaryBtn;
      case 'outline':
        return styles.outlineBtn;
      case 'dark':
        return styles.darkBtn;
      case 'light':
        return styles.lightBtn;
      case 'primary':
      default:
        return styles.primaryBtn;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'outline':
        return styles.outlineText;
      case 'light':
        return styles.lightText;
      case 'primary':
      case 'secondary':
      case 'dark':
      default:
        return styles.primaryText;
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.baseButton, getButtonStyles(), disabled && styles.disabledBtn, style]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'light' ? Colors.primary : Colors.white} />
      ) : (
        <View style={styles.contentContainer}>
          {!iconRight && iconName && (
            <Ionicons
              name={iconName}
              size={FontSize.lg}
              color={variant === 'outline' || variant === 'light' ? Colors.primary : Colors.white}
              style={styles.leftIcon}
            />
          )}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          {iconRight && iconName && (
            <Ionicons
              name={iconName}
              size={FontSize.lg}
              color={variant === 'outline' || variant === 'light' ? Colors.primary : Colors.white}
              style={styles.rightIcon}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  baseButton: {
    height: hp(6.5),
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Radius.lg,
    paddingHorizontal: wp(5),
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
  },
  secondaryBtn: {
    backgroundColor: Colors.secondary,
  },
  outlineBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  darkBtn: {
    backgroundColor: Colors.black,
  },
  lightBtn: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  disabledBtn: {
    opacity: 0.5,
  },
  primaryText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  outlineText: {
    color: Colors.primary,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  lightText: {
    color: Colors.black,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  leftIcon: {
    marginRight: wp(2),
  },
  rightIcon: {
    marginLeft: wp(2),
  },
});
