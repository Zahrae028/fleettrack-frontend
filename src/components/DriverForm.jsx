import { useState } from 'react'
import './DriverForm.css'

function DriverForm({ onSave }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setIsLoading(true)

    try {
      await onSave({ name, email })
      setMessage('Driver added successfully!')
      setName('')
      setEmail('')
    } catch (error) {
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form className="driver-form" onSubmit={handleSubmit}>
      <h2>Add a driver</h2>

      <label htmlFor="driver-name">Name</label>
      <input
        id="driver-name"
        name="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />

      <label htmlFor="driver-email">Email</label>
      <input
        id="driver-email"
        name="email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Submitting...' : 'Submit'}
      </button>

      {message && (
        <p role={message === 'Driver added successfully!' ? 'status' : 'alert'}>
          {message}
        </p>
      )}
    </form>
  )
}

export default DriverForm
