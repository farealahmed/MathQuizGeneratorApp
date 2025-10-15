import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import SignUp from '@/app/auth/signup/page'

// Mock fetch
global.fetch = jest.fn()

// Mock useRouter
const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

describe('SignUp Integration Test', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(fetch as jest.Mock).mockClear()
  })

  it('should successfully register a new user', async () => {
    const user = userEvent.setup()

    // Mock successful API response
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Registration successful' }),
    })

    render(<SignUp />)

    // Verify form elements are present
    expect(screen.getByPlaceholderText('Full name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Username')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Confirm password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()

    // Fill out the form
    await user.type(screen.getByPlaceholderText('Full name'), 'John Doe')
    await user.type(screen.getByPlaceholderText('Username'), 'johndoe')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.type(screen.getByPlaceholderText('Confirm password'), 'password123')

    // Submit the form
    await user.click(screen.getByRole('button', { name: /create account/i }))

    // Verify API call was made with correct data
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'John Doe',
          username: 'johndoe',
          password: 'password123',
        }),
      })
    })

    // Verify redirect to signin page
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/auth/signin?message=Registration successful')
    })
  })

  it('should display error when passwords do not match', async () => {
    const user = userEvent.setup()

    render(<SignUp />)

    // Fill out the form with mismatched passwords
    await user.type(screen.getByPlaceholderText('Full name'), 'John Doe')
    await user.type(screen.getByPlaceholderText('Username'), 'johndoe')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.type(screen.getByPlaceholderText('Confirm password'), 'differentpassword')

    // Submit the form
    await user.click(screen.getByRole('button', { name: /create account/i }))

    // Verify error message is displayed
    await waitFor(() => {
      expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    })

    // Verify API was not called
    expect(fetch).not.toHaveBeenCalled()
  })

  it('should display error when registration fails', async () => {
    const user = userEvent.setup()

    // Mock failed API response
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Username already exists' }),
    })

    render(<SignUp />)

    // Fill out the form
    await user.type(screen.getByPlaceholderText('Full name'), 'John Doe')
    await user.type(screen.getByPlaceholderText('Username'), 'existinguser')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.type(screen.getByPlaceholderText('Confirm password'), 'password123')

    // Submit the form
    await user.click(screen.getByRole('button', { name: /create account/i }))

    // Verify error message is displayed
    await waitFor(() => {
      expect(screen.getByText('Username already exists')).toBeInTheDocument()
    })

    // Verify redirect was not called
    expect(mockPush).not.toHaveBeenCalled()
  })

  it('should handle network errors gracefully', async () => {
    const user = userEvent.setup()

    // Mock network error
    ;(fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))

    render(<SignUp />)

    // Fill out the form
    await user.type(screen.getByPlaceholderText('Full name'), 'John Doe')
    await user.type(screen.getByPlaceholderText('Username'), 'johndoe')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.type(screen.getByPlaceholderText('Confirm password'), 'password123')

    // Submit the form
    await user.click(screen.getByRole('button', { name: /create account/i }))

    // Verify error message is displayed
    await waitFor(() => {
      expect(screen.getByText('An error occurred. Please try again.')).toBeInTheDocument()
    })
  })

  it('should disable submit button while loading', async () => {
    const user = userEvent.setup()

    // Mock a delayed response
    ;(fetch as jest.Mock).mockImplementationOnce(
      () => new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: async () => ({ message: 'Registration successful' }),
      }), 100))
    )

    render(<SignUp />)

    // Fill out the form
    await user.type(screen.getByPlaceholderText('Full name'), 'John Doe')
    await user.type(screen.getByPlaceholderText('Username'), 'johndoe')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.type(screen.getByPlaceholderText('Confirm password'), 'password123')

    // Submit the form
    const submitButton = screen.getByRole('button', { name: /create account/i })
    await user.click(submitButton)

    // Verify button is disabled and shows loading text
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /creating account/i })).toBeDisabled()
    })
  })
})