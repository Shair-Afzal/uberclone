import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Radius, Spacing, wp, hp } from '../constants';

export default function CustomInput({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType = 'default',
  iconName,
  error,
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [hidePassword, setHidePassword] = useState(secureTextEntry);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: error
              ? Colors.error
              : isFocused
              ? Colors.primary
              : Colors.border,
            backgroundColor: Colors.surface,
          },
        ]}
      >
        {iconName && (
          <Ionicons
            name={iconName}
            size={FontSize.lg}
            color={isFocused ? Colors.primary : Colors.textLight}
            style={styles.icon}
          />
        )}
        <TextInput
          placeholder={placeholder}
          placeholderTextColor={Colors.textLight}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={hidePassword}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={styles.input}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setHidePassword(!hidePassword)}>
            <Ionicons
              name={hidePassword ? 'eye-off-outline' : 'eye-outline'}
              size={FontSize.lg}
              color={Colors.textLight}
              style={styles.rightIcon}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Spacing.sm,
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.text,
    marginBottom: hp(0.5),
    fontWeight: '600',
  },
  inputContainer: {
    height: hp(6.5),
    borderWidth: 1.5,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(3),
  },
  icon: {
    marginRight: wp(2),
  },
  input: {
    flex: 1,
    height: '100%',
    color: Colors.text,
    fontSize: FontSize.md,
  },
  rightIcon: {
    marginLeft: wp(2),
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSize.xs,
    marginTop: hp(0.5),
  },
});
