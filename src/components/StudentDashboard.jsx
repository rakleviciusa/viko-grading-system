import { useState, useEffect } from 'react'
import axios from 'axios'
import './Dashboard.css'

const API_URL = 'http://localhost:8080/api'

function StudentDashboard({ user, onLogout }) {
  const [grades, setGrades] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const axiosConfig = {
    auth: {
      username: user.username,
      password: user.password
    }
  }

  useEffect(() => {
    fetchMyGrades()
  }, [])

  const fetchMyGrades = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_URL}/grades/student/${user.id}`, axiosConfig)
      setGrades(response.data)
      setMessage('')
    } catch (error) {
      setMessage('Error fetching grades')
      console.error('Error fetching grades:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateAverage = () => {
    if (grades.length === 0) return 0
    const sum = grades.reduce((acc, grade) => acc + grade.score, 0)
    return (sum / grades.length).toFixed(2)
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Student Dashboard</h1>
        <div>
          <span>Welcome, {user.username}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      {message && <div className="message">{message}</div>}

      <div className="tab-content">
        {loading ? (
          <p>Loading your grades...</p>
        ) : grades.length === 0 ? (
          <div>
            <h2>No Grades Yet</h2>
            <p>You don't have any grades assigned yet. Check back later!</p>
          </div>
        ) : (
          <>

            <h2>My Grades</h2>
            <div className="list">
              {grades.map(grade => (
                <div key={grade.id} className="list-item">
                  <div>
                    <strong>{grade.subject?.name}</strong>
                    <p>Score: <span className="score">{grade.score}/10</span></p>
                    <p>Date: {grade.date}</p>
                    <p>Teacher: {grade.teacher?.name} {grade.teacher?.lastname}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default StudentDashboard