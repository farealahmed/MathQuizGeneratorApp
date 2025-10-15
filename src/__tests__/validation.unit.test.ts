import {
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  validateUsername,
  validateName,
  validateRegistrationForm,
  type RegistrationData,
} from '@/utils/validation'

describe('Validation Functions Unit Tests', () => {
  describe('validateEmail', () => {
    it('should return valid for correct email format', () => {
      const result = validateEmail('test@example.com')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should return invalid for empty email', () => {
      const result = validateEmail('')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Email is required')
    })

    it('should return invalid for email without @', () => {
      const result = validateEmail('testexample.com')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Please enter a valid email address')
    })

    it('should return invalid for email without domain', () => {
      const result = validateEmail('test@')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Please enter a valid email address')
    })

    it('should return invalid for email without extension', () => {
      const result = validateEmail('test@example')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Please enter a valid email address')
    })
  })

  describe('validatePassword', () => {
    it('should return valid for password with 6+ characters', () => {
      const result = validatePassword('password123')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should return invalid for empty password', () => {
      const result = validatePassword('')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Password is required')
    })

    it('should return invalid for password less than 6 characters', () => {
      const result = validatePassword('12345')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Password must be at least 6 characters long')
    })

    it('should return valid for exactly 6 characters', () => {
      const result = validatePassword('123456')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })
  })

  describe('validatePasswordMatch', () => {
    it('should return valid when passwords match', () => {
      const result = validatePasswordMatch('password123', 'password123')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should return invalid when passwords do not match', () => {
      const result = validatePasswordMatch('password123', 'differentpassword')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Passwords do not match')
    })

    it('should return invalid when one password is empty', () => {
      const result = validatePasswordMatch('password123', '')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Passwords do not match')
    })
  })

  describe('validateUsername', () => {
    it('should return valid for correct username', () => {
      const result = validateUsername('johndoe123')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should return invalid for empty username', () => {
      const result = validateUsername('')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Username is required')
    })

    it('should return invalid for username less than 3 characters', () => {
      const result = validateUsername('ab')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Username must be at least 3 characters long')
    })

    it('should return invalid for username more than 20 characters', () => {
      const result = validateUsername('verylongusernamethatexceedslimit')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Username must be no more than 20 characters long')
    })

    it('should return invalid for username with special characters', () => {
      const result = validateUsername('john@doe')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Username can only contain letters, numbers, and underscores')
    })

    it('should return valid for username with underscores', () => {
      const result = validateUsername('john_doe_123')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should return invalid for username with spaces', () => {
      const result = validateUsername('john doe')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Username can only contain letters, numbers, and underscores')
    })
  })

  describe('validateName', () => {
    it('should return valid for correct name', () => {
      const result = validateName('John Doe')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should return invalid for empty name', () => {
      const result = validateName('')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Name is required')
    })

    it('should return invalid for name with only spaces', () => {
      const result = validateName('   ')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Name must be at least 2 characters long')
    })

    it('should return invalid for name less than 2 characters', () => {
      const result = validateName('J')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Name must be at least 2 characters long')
    })

    it('should return valid for name with exactly 2 characters', () => {
      const result = validateName('Jo')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })
  })

  describe('validateRegistrationForm', () => {
    const validData: RegistrationData = {
      name: 'John Doe',
      username: 'johndoe',
      password: 'password123',
      confirmPassword: 'password123',
    }

    it('should return valid for correct registration data', () => {
      const result = validateRegistrationForm(validData)
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should return invalid for invalid name', () => {
      const data = { ...validData, name: '' }
      const result = validateRegistrationForm(data)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Name is required')
    })

    it('should return invalid for invalid username', () => {
      const data = { ...validData, username: 'ab' }
      const result = validateRegistrationForm(data)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Username must be at least 3 characters long')
    })

    it('should return invalid for invalid password', () => {
      const data = { ...validData, password: '123', confirmPassword: '123' }
      const result = validateRegistrationForm(data)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Password must be at least 6 characters long')
    })

    it('should return invalid for mismatched passwords', () => {
      const data = { ...validData, confirmPassword: 'differentpassword' }
      const result = validateRegistrationForm(data)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Passwords do not match')
    })

    it('should validate in order and return first error', () => {
      const data: RegistrationData = {
        name: '',
        username: 'ab',
        password: '123',
        confirmPassword: 'different',
      }
      const result = validateRegistrationForm(data)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Name is required') // First validation error
    })
  })
})