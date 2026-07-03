// Input validation utilities for Formik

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

export const validateSignup = (values) => {
  const errors = {};

  if (!values.fullName) {
    errors.fullName = 'Full name is required';
  } else if (values.fullName.length < 3) {
    errors.fullName = 'Full name must be at least 3 characters';
  }

  const emailOrPhoneError = validateEmailOrPhoneString(values.emailOrPhone);
  if (emailOrPhoneError) {
    errors.emailOrPhone = emailOrPhoneError;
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

  const emailOrPhoneError = validateEmailOrPhoneString(values.emailOrPhone);
  if (emailOrPhoneError) {
    errors.emailOrPhone = emailOrPhoneError;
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
