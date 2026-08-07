/**
 * Senior-Level Form Validation Engine
 * Provides real-time, field-specific validation with actionable error messages.
 */

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export const ValidationRules = {
  required: (value: any) => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return 'This field is required';
    }
    return null;
  },

  email: (value: string) => {
    if (!value) return null; // Let required handle empty
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(value)) {
      return 'Please enter a valid email address';
    }
    return null;
  },

  phone: (value: string) => {
    if (!value) return null;
    const regex = /^[\d\s\-\+\(\)]{10,}$/;
    if (!regex.test(value)) {
      return 'Please enter a valid phone number';
    }
    return null;
  },

  minLength: (min: number) => (value: string) => {
    if (!value) return null;
    if (value.length < min) {
      return `Must be at least ${min} characters`;
    }
    return null;
  },

  maxLength: (max: number) => (value: string) => {
    if (!value) return null;
    if (value.length > max) {
      return `Must be no more than ${max} characters`;
    }
    return null;
  },

  password: (value: string) => {
    if (!value) return null;
    if (value.length < 8) {
      return 'Password must be at least 8 characters';
    }
    if (!/[A-Z]/.test(value)) {
      return 'Password must contain an uppercase letter';
    }
    if (!/[a-z]/.test(value)) {
      return 'Password must contain a lowercase letter';
    }
    if (!/\d/.test(value)) {
      return 'Password must contain a number';
    }
    return null;
  },

  numeric: (value: string) => {
    if (!value) return null;
    if (!/^\d+$/.test(value)) {
      return 'Please enter numbers only';
    }
    return null;
  },

  positive: (value: number) => {
    if (value <= 0) {
      return 'Value must be greater than zero';
    }
    return null;
  },
};

export class ValidationEngine {
  /**
   * Validate a single field against multiple rules
   */
  static validateField(value: any, rules: Array<(v: any) => string | null>): string | null {
    for (const rule of rules) {
      const error = rule(value);
      if (error) return error;
    }
    return null;
  }

  /**
   * Validate an entire form object
   * Returns { isValid, errors } where errors is a map of field -> message
   */
  static validate(
    formData: Record<string, any>,
    rules: Record<string, Array<(v: any) => string | null>>
  ): ValidationResult {
    const errors: Record<string, string> = {};

    for (const [field, fieldRules] of Object.entries(rules)) {
      const value = formData[field];
      const error = this.validateField(value, fieldRules);
      
      if (error) {
        errors[field] = error;
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Get inline style for a field based on validation state
   */
  static getFieldStyle(hasError: boolean, isTouched: boolean) {
    return {
      borderColor: hasError && isTouched ? '#EF4444' : undefined,
      borderWidth: hasError && isTouched ? 2 : undefined,
    };
  }
}

// Example usage:
/*
const loginRules = {
  email: [ValidationRules.required, ValidationRules.email],
  password: [ValidationRules.required, ValidationRules.minLength(6)],
};

const result = ValidationEngine.validate({ email: '', password: '123' }, loginRules);
// result = { isValid: false, errors: { email: 'This field is required', password: 'Must be at least 6 characters' } }
*/
