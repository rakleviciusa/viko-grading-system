import { useState } from 'react'
import axios from 'axios'
import './Login.css'

const API_URL = 'http://localhost:8080/api'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        username,
        password
      })

      // Extract role and ID from response message "Login successful! Role: ADMIN ID: 4"
      const message = response.data
      const rolePart = message.split('Role: ')[1]
      const role = rolePart.split(' ID:')[0]
      const id = parseInt(rolePart.split('ID: ')[1])

      // Create user object
      const user = {
        id,
        username,
        password, // Store for Basic Auth
        role
      }

      onLogin(user)
    } catch (err) {
      setError(err.response?.data || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Grading System</h1>
        <h2>Login</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="Enter username"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter password"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="demo-credentials">
          <p><strong>Demo Credentials:</strong></p>
          <p>Admin: admin / admin</p>
        </div>
      </div>
    </div>
  )
}

export default Login