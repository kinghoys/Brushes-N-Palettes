'use client';

import { useState, useCallback } from 'react';

type ValidationRule<T> = {
  validate: (value: T[keyof T]) => boolean;
  message: string;
};

type ValidationRules<T> = {
  [K in keyof T]?: ValidationRule<T>[];
};

type ValidationErrors<T> = {
  [K in keyof T]?: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useForm<T extends Record<string, any>>(
  initialValues: T,
  validationRules?: ValidationRules<T>
) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<ValidationErrors<T>>({});
  const [touched, setTouched] = useState<{ [K in keyof T]?: boolean }>({});

  const validateField = useCallback(
    (name: keyof T, value: T[keyof T]) => {
      if (!validationRules || !validationRules[name]) {
        return true;
      }

      const fieldRules = validationRules[name]!;
      const failedRule = fieldRules.find((rule) => !rule.validate(value));

      setErrors((prev) => ({
        ...prev,
        [name]: failedRule ? failedRule.message : undefined,
      }));

      return !failedRule;
    },
    [validationRules]
  );

  const handleChange = useCallback(
    (name: keyof T, value: T[keyof T]) => {
      setValues((prev) => ({ ...prev, [name]: value }));
      if (touched[name]) {
        validateField(name, value);
      }
    },
    [touched, validateField]
  );

  const handleBlur = useCallback(
    (name: keyof T) => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      validateField(name, values[name]);
    },
    [values, validateField]
  );

  const validateForm = useCallback(() => {
    if (!validationRules) {
      return true;
    }

    const newErrors: ValidationErrors<T> = {};
    let isValid = true;

    Object.keys(validationRules).forEach((key) => {
      const name = key as keyof T;
      const value = values[name];
      const fieldRules = validationRules[name]!;
      
      const failedRule = fieldRules.find((rule) => !rule.validate(value));
      if (failedRule) {
        newErrors[name] = failedRule.message;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [values, validationRules]);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateForm,
    resetForm,
    setValues,
  };
}

// Common validation rules
export const validationRules = {
  required: (message = 'This field is required') => ({
    validate: (value: unknown) => {
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      if (typeof value === 'string') {
        return value.trim().length > 0;
      }
      return value !== null && value !== undefined;
    },
    message,
  }),
  
  email: (message = 'Please enter a valid email address') => ({
    validate: (value: string) => {
      const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
      return emailRegex.test(value);
    },
    message,
  }),
  
  minLength: (length: number, message = `Must be at least ${length} characters`) => ({
    validate: (value: string) => value.length >= length,
    message,
  }),
  
  maxLength: (length: number, message = `Must be no more than ${length} characters`) => ({
    validate: (value: string) => value.length <= length,
    message,
  }),
  
  pattern: (regex: RegExp, message = 'Invalid format') => ({
    validate: (value: string) => regex.test(value),
    message,
  }),
  
  numeric: (message = 'Must be a number') => ({
    validate: (value: string) => !isNaN(Number(value)),
    message,
  }),
  
  min: (min: number, message = `Must be at least ${min}`) => ({
    validate: (value: number) => Number(value) >= min,
    message,
  }),
  
  max: (max: number, message = `Must be no more than ${max}`) => ({
    validate: (value: number) => Number(value) <= max,
    message,
  }),
};
