// Input validation utilities for Formik
import * as Yup from 'yup';

export const validateEmailOrPhoneString = (value) => {
  if (!value) {
    return 'Email or phone number is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Simple validation for phone numbers (10 to 15 digits, optional leading +)
  const phoneRegex = /^\+?[1-9]\d{9,14}$/;

  if (!emailRegex.test(value) && !phoneRegex.test(value)) {
    return 'Enter a valid email address or phone number';
  }
  return null;
};

export const validateLogin = (values) => {
  const errors = {};

  const emailOrPhoneError = validateEmailOrPhoneString(values.emailOrPhone);
  if (emailOrPhoneError) {
    errors.emailOrPhone = emailOrPhoneError;
  }

  if (!values.password) {
    errors.password = 'Password is required';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return errors;
};

export const validateEmailString = (value) => {
  if (!value) {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return 'Enter a valid email address';
  }
  return null;
};

export const validatePhoneString = (value) => {
  if (!value) {
    return 'Phone number is required';
  }
  // Simple validation for phone numbers (10 to 15 digits)
  const phoneRegex = /^\+?[1-9]\d{9,14}$/;
  if (!phoneRegex.test(value)) {
    return 'Enter a valid phone number';
  }
  return null;
};

export const validateSignup = (values) => {
  const errors = {};

  if (!values.fullName) {
    errors.fullName = 'Full name is required';
  } else if (values.fullName.length < 3) {
    errors.fullName = 'Full name must be at least 3 characters';
  }

  const emailError = validateEmailString(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validatePhoneString(values.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (!values.password) {
    errors.password = 'Password is required';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm password is required';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
};

export const validateForgotPassword = (values) => {
  const errors = {};

  const emailOrPhoneError = validateEmailOrPhoneString(values.emailOrPhone);
  if (emailOrPhoneError) {
    errors.emailOrPhone = emailOrPhoneError;
  }

  return errors;
};

export const validateChangePassword = (values) => {
  const errors = {};

  if (!values.password) {
    errors.password = 'Password is required';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm password is required';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
};

export const validateRiderSignup = (values) => {
  const errors = {};

  // Step 1: Personal Info
  if (!values.fullName) {
    errors.fullName = 'Full name is required';
  } else if (values.fullName.length < 3) {
    errors.fullName = 'Full name must be at least 3 characters';
  }

  const emailError = validateEmailString(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validatePhoneString(values.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (!values.password) {
    errors.password = 'Password is required';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  // Step 2: Vehicle & Document Info (Checked only if step is 2)
  if (values.step === 2) {
    if (!values.vehicleType) {
      errors.vehicleType = 'Please select a vehicle type (Bike or Car)';
    }
    if (!values.vehicleModel) {
      errors.vehicleModel = 'Vehicle model is required';
    }
    if (!values.vehicleNumber) {
      errors.vehicleNumber = 'Number plate is required';
    }
    if (!values.vehicleColor) {
      errors.vehicleColor = 'Vehicle color is required';
    }
    if (!values.vehicleCondition) {
      errors.vehicleCondition = 'Vehicle condition is required';
    }
    if (!values.licenseUri) {
      errors.licenseUri = 'Driving license PDF is required';
    }
  }

  return errors;
};

export const loginValidationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Enter a valid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

export const signupValidationSchema = Yup.object().shape({
  fullName: Yup.string()
    .min(3, 'Full name must be at least 3 characters')
    .required('Full name is required'),
  email: Yup.string()
    .email('Enter a valid email address')
    .required('Email is required'),
  phone: Yup.string()
    .matches(/^\+?[1-9]\d{9,14}$/, 'Enter a valid phone number')
    .required('Phone number is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords do not match')
    .required('Confirm password is required'),
});

export const riderSignupStep1Schema = Yup.object().shape({
  fullName: Yup.string()
    .min(3, 'Full name must be at least 3 characters')
    .required('Full name is required'),
  email: Yup.string()
    .email('Enter a valid email address')
    .required('Email is required'),
  phone: Yup.string()
    .matches(/^\+?[1-9]\d{9,14}$/, 'Enter a valid phone number')
    .required('Phone number is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

export const riderSignupStep2Schema = Yup.object().shape({
  fullName: Yup.string()
    .min(3, 'Full name must be at least 3 characters')
    .required('Full name is required'),
  email: Yup.string()
    .email('Enter a valid email address')
    .required('Email is required'),
  phone: Yup.string()
    .matches(/^\+?[1-9]\d{9,14}$/, 'Enter a valid phone number')
    .required('Phone number is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  vehicleType: Yup.string()
    .required('Please select a vehicle type'),
  vehicleModel: Yup.string()
    .required('Vehicle model is required'),
  vehicleNumber: Yup.string()
    .required('Number plate is required'),
  vehicleColor: Yup.string()
    .required('Vehicle color is required'),
  vehicleCondition: Yup.string()
    .required('Vehicle condition is required'),
  licenseUri: Yup.string()
    .required('Driving license PDF is required'),
});

export const forgotPasswordValidationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Enter a valid email address')
    .required('Email is required'),
});

export const resetPasswordValidationSchema = Yup.object().shape({
  newpassword: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('New password is required'),
  confirmpassword: Yup.string()
    .oneOf([Yup.ref('newpassword'), null], 'Passwords do not match')
    .required('Confirm password is required'),
});

