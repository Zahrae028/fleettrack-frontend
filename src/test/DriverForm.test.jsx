import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DriverForm from '../components/DriverForm'

describe('DriverForm', () => {
  test('successfully adds a driver', async () => {
    const user = userEvent.setup()
    const mockSave = vi.fn().mockResolvedValue({})

    render(<DriverForm onSave={mockSave} />)

    await user.type(screen.getByLabelText('Name'), 'Fatima')
    await user.type(screen.getByLabelText('Email'), 'fatima@gmail.com')
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(mockSave).toHaveBeenCalledWith({
      name: 'Fatima',
      email: 'fatima@gmail.com',
    })
    expect(await screen.findByText('Driver added successfully!'))
      .toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('')
    expect(screen.getByLabelText('Email')).toHaveValue('')
  })

  test('shows an error when the server rejects the request', async () => {
    const user = userEvent.setup()
    const mockSave = vi.fn().mockRejectedValue(
      new Error('Email already exists.')
    )

    render(<DriverForm onSave={mockSave} />)

    await user.type(screen.getByLabelText('Name'), 'Fatima')
    await user.type(screen.getByLabelText('Email'), 'fatima@gmail.com')
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Email already exists.')
  })

  test('keeps the user input after a failed submission', async () => {
    const user = userEvent.setup()
    const mockSave = vi.fn().mockRejectedValue(
      new Error('Something went wrong.')
    )

    render(<DriverForm onSave={mockSave} />)

    await user.type(screen.getByLabelText('Name'), 'Fatima')
    await user.type(screen.getByLabelText('Email'), 'fatima@gmail.com')
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Fatima')
    expect(screen.getByLabelText('Email')).toHaveValue('fatima@gmail.com')
  })
})
