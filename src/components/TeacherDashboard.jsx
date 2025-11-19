import { useState, useEffect } from 'react'
import axios from 'axios'
import './Dashboard.css'

const API_URL = 'http://localhost:8080/api'

function TeacherDashboard({ user, onLogout }) {
  const [grades, setGrades] = useState([])
  const [subjects, setSubjects] = useState([])
  const [groups, setGroups] = useState([])
  const [students, setStudents] = useState([])
  const [newGrade, setNewGrade] = useState({
    studentId: '',
    subjectId: '',
    teacherId: user.id || '', // Automatically set to logged-in teacher's ID
    score: ''
  })
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [message, setMessage] = useState('')

  const axiosConfig = {
    auth: {
      username: user.username,
      password: user.password
    }
  }

  useEffect(() => {
    fetchGrades()
    fetchSubjects()
    fetchGroups()
  }, [])

  const fetchGrades = async () => {
    try {
      const response = await axios.get(`${API_URL}/grades`, axiosConfig)
      setGrades(response.data)
    } catch (error) {
      console.error('Error fetching grades:', error)
    }
  }

  const fetchSubjects = async () => {
    try {
      // Fetch only subjects assigned to this teacher
      // For now, we need the teacher's ID - you'll need to pass it or get it from somewhere
      // Temporary: fetch all subjects (you should get teacher ID from login)
      const response = await axios.get(`${API_URL}/admin/subjects`, axiosConfig)
      setSubjects(response.data)
    } catch (error) {
      console.error('Error fetching subjects:', error)
    }
  }

  const fetchGroups = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/groups`, axiosConfig)
      setGroups(response.data)
    } catch (error) {
      console.error('Error fetching groups:', error)
    }
  }

  const fetchStudentsInGroup = async (groupId) => {
    if (!groupId) {
      setStudents([])
      return
    }
    
    try {
      const response = await axios.get(`${API_URL}/admin/groups/${groupId}/students`, axiosConfig)
      setStudents(response.data)
    } catch (error) {
      console.error('Error fetching students:', error)
      setMessage('Error fetching students from group')
    }
  }

  const handleGroupChange = (groupId) => {
    setSelectedGroupId(groupId)
    fetchStudentsInGroup(groupId)
  }

  const handleAssignGrade = async (e) => {
    e.preventDefault()
    try {
      const response = await axios.post(`${API_URL}/grades`, newGrade, axiosConfig)
      setMessage(response.data)
      setNewGrade({ studentId: '', subjectId: '', teacherId: '', score: '' })
      fetchGrades()
    } catch (error) {
      setMessage(error.response?.data || 'Error assigning grade')
    }
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Teacher Dashboard</h1>
        <div>
          <span>Welcome, {user.username}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      {message && <div className="message">{message}</div>}

      <div className="tab-content">
        <h2>Assign Grade</h2>
        <form onSubmit={handleAssignGrade} className="form">
          <select
            value={selectedGroupId}
            onChange={(e) => handleGroupChange(e.target.value)}
          >
            <option value="">Select Group First</option>
            {groups.map(group => (
              <option key={group.id} value={group.id}>{group.name}</option>
            ))}
          </select>

          <select
            value={newGrade.studentId}
            onChange={(e) => setNewGrade({...newGrade, studentId: e.target.value})}
            required
            disabled={!selectedGroupId}
          >
            <option value="">Select Student</option>
            {students.map(student => (
              <option key={student.id} value={student.id}>
                {student.name} {student.lastname} (ID: {student.id})
              </option>
            ))}
          </select>

          <select
            value={newGrade.subjectId}
            onChange={(e) => setNewGrade({...newGrade, subjectId: e.target.value})}
            required
          >
            <option value="">Select Subject</option>
            {subjects.map(subject => (
              <option key={subject.id} value={subject.id}>{subject.name}</option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Teacher ID"
            value={newGrade.teacherId}
            onChange={(e) => setNewGrade({...newGrade, teacherId: e.target.value})}
            required
          />

          <input
            type="number"
            placeholder="Score (1-10)"
            min="1"
            max="10"
            value={newGrade.score}
            onChange={(e) => setNewGrade({...newGrade, score: e.target.value})}
            required
          />

          <button type="submit">Assign Grade</button>
        </form>

        <h2>All Grades</h2>
        <div className="list">
          {grades.map(grade => (
            <div key={grade.id} className="list-item">
              <div>
                <strong>
                  {grade.student?.name} {grade.student?.lastname} (ID: {grade.student?.id})
                </strong>
                <p>Subject: {grade.subject?.name}</p>
                <p>Score: {grade.score}/10</p>
                <p>Date: {grade.date}</p>
                <p>Teacher: {grade.teacher?.username}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard