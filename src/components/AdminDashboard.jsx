import { useState, useEffect } from 'react'
import axios from 'axios'
import './Dashboard.css'

const API_URL = 'http://localhost:8080/api'

function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('users')
  
  // Users
  const [users, setUsers] = useState([])
  const [newUser, setNewUser] = useState({ name: '', lastname: '', role: 'STUDENT' })
  
  // Subjects
  const [subjects, setSubjects] = useState([])
  const [newSubject, setNewSubject] = useState({ name: '', description: '' })
  const [selectedSubjectId, setSelectedSubjectId] = useState('')
  const [teachersInSubject, setTeachersInSubject] = useState([])
  const [teacherToAdd, setTeacherToAdd] = useState('')
  
  // Groups
  const [groups, setGroups] = useState([])
  const [newGroup, setNewGroup] = useState({ name: '', teacherId: '', studentIds: [] })
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [studentsInGroup, setStudentsInGroup] = useState([])
  const [teachersInGroup, setTeachersInGroup] = useState([])
  const [studentToAdd, setStudentToAdd] = useState('')
  const [teacherToAddToGroup, setTeacherToAddToGroup] = useState('')
  
  // Grades
  const [grades, setGrades] = useState([])
  
  const [message, setMessage] = useState('')

  // Axios config with Basic Auth
  const axiosConfig = {
    auth: {
      username: user.username,
      password: user.password
    }
  }

  useEffect(() => {
    if (activeTab === 'users') fetchUsers()
    if (activeTab === 'subjects') {
      fetchSubjects()
      fetchUsers() // Also fetch users to populate teacher dropdown
    }
    if (activeTab === 'groups') {
      fetchGroups()
      fetchUsers() // Also fetch users to populate dropdowns
    }
    if (activeTab === 'grades') fetchGrades()
  }, [activeTab])

  // Fetch functions
  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/admin/users`, axiosConfig)
      setUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }
  const fetchSubjects = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/subjects`, axiosConfig)
      setSubjects(response.data)
    } catch (error) {
      console.error('Error fetching subjects:', error)
    }
  }

  const fetchTeachersInSubject = async (subjectId) => {
    if (!subjectId) {
      setTeachersInSubject([])
      return
    }
    try {
      const response = await axios.get(`${API_URL}/admin/subjects/${subjectId}/teachers`, axiosConfig)
      setTeachersInSubject(response.data)
    } catch (error) {
      console.error('Error fetching teachers:', error)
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
      setStudentsInGroup([])
      return
    }
    try {
      const response = await axios.get(`${API_URL}/admin/groups/${groupId}/students`, axiosConfig)
      setStudentsInGroup(response.data)
    } catch (error) {
      console.error('Error fetching students:', error)
    }
  }

  const fetchTeachersInGroup = async (groupId) => {
    if (!groupId) {
      setTeachersInGroup([])
      return
    }
    try {
      const response = await axios.get(`${API_URL}/admin/groups/${groupId}/teachers`, axiosConfig)
      console.log('Teachers fetched:', response.data)
      setTeachersInGroup(response.data)
    } catch (error) {
      console.error('Error fetching teachers:', error)
      setTeachersInGroup([])
    }
  }

  const fetchGrades = async () => {
    try {
      const response = await axios.get(`${API_URL}/grades`, axiosConfig)
      setGrades(response.data)
    } catch (error) {
      console.error('Error fetching grades:', error)
    }
  }

  // Create User
  const handleCreateUser = async (e) => {
    e.preventDefault()
    try {
      const response = await axios.post(`${API_URL}/auth/admin/create-user`, newUser, axiosConfig)
      setMessage(response.data)
      setNewUser({ name: '', lastname: '', role: 'STUDENT' })
      fetchUsers()
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data || error.message || 'Error creating user'
      setMessage(typeof errorMsg === 'string' ? errorMsg : 'Error creating user. Please check console.')
      console.error('Full error:', error.response?.data)
    }
  }

  // Delete User
  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return
    }
    try {
      const response = await axios.delete(`${API_URL}/auth/admin/users/${id}`, axiosConfig)
      setMessage(response.data)
      fetchUsers()
    } catch (error) {
      setMessage(error.response?.data || 'Error deleting user')
    }
  }

  // Create Subject
  const handleCreateSubject = async (e) => {
    e.preventDefault()
    try {
      const response = await axios.post(`${API_URL}/admin/subjects`, newSubject, axiosConfig)
      setMessage(response.data)
      setNewSubject({ name: '', description: '' })
      fetchSubjects()
    } catch (error) {
      setMessage(error.response?.data || 'Error creating subject')
    }
  }

  // Create Group
  const handleCreateGroup = async (e) => {
    e.preventDefault()
    try {
      const groupData = {
        name: newGroup.name,
        teacherId: null,
        studentIds: []
      }
      const response = await axios.post(`${API_URL}/admin/groups`, groupData, axiosConfig)
      setMessage(response.data)
      setNewGroup({ name: '', teacherId: '', studentIds: [] })
      fetchGroups()
    } catch (error) {
      setMessage(error.response?.data || 'Error creating group')
    }
  }

  // Add student to group
  const handleAddStudentToGroup = async (e) => {
    e.preventDefault()
    if (!selectedGroupId || !studentToAdd) {
      setMessage('Please select student')
      return
    }
    try {
      const response = await axios.post(
        `${API_URL}/admin/groups/${selectedGroupId}/students/${studentToAdd}`,
        {},
        axiosConfig
      )
      setMessage(response.data)
      setStudentToAdd('')
      fetchStudentsInGroup(selectedGroupId)
      fetchGroups()
    } catch (error) {
      setMessage(error.response?.data || 'Error adding student to group')
    }
  }

  // Remove student from group
  const handleRemoveStudentFromGroup = async (studentId) => {
    try {
      const response = await axios.delete(
        `${API_URL}/admin/groups/${selectedGroupId}/students/${studentId}`,
        axiosConfig
      )
      setMessage(response.data)
      fetchStudentsInGroup(selectedGroupId)
      fetchGroups()
    } catch (error) {
      setMessage(error.response?.data || 'Error removing student')
    }
  }

  // Change group teacher
  const handleChangeGroupTeacher = async (e) => {
    e.preventDefault()
    if (!selectedGroupId || !teacherToAddToGroup) {
      setMessage('Please select teacher')
      return
    }
    try {
      const response = await axios.post(
        `${API_URL}/admin/groups/${selectedGroupId}/teachers/${teacherToAddToGroup}`,
        {},
        axiosConfig
      )
      setMessage(response.data)
      setTeacherToAddToGroup('')
      await fetchTeachersInGroup(selectedGroupId)
      await fetchGroups() // Refresh the groups list to update count
    } catch (error) {
      setMessage(error.response?.data || 'Error adding teacher')
    }
  }

  // Remove teacher from group
  const handleRemoveTeacherFromGroup = async (teacherId) => {
    try {
      const response = await axios.delete(
        `${API_URL}/admin/groups/${selectedGroupId}/teachers/${teacherId}`,
        axiosConfig
      )
      setMessage(response.data)
      await fetchTeachersInGroup(selectedGroupId)
      await fetchGroups() // Refresh the groups list to update count
    } catch (error) {
      setMessage(error.response?.data || 'Error removing teacher')
    }
  }

  const handleGroupSelect = async (groupId) => {
    setSelectedGroupId(groupId)
    setTeachersInGroup([]) // Clear previous data
    setStudentsInGroup([]) // Clear previous data
    await fetchStudentsInGroup(groupId)
    await fetchTeachersInGroup(groupId)
  }

  // Delete Subject
  const handleDeleteSubject = async (id) => {
    try {
      const response = await axios.delete(`${API_URL}/admin/subjects/${id}`, axiosConfig)
      setMessage(response.data)
      fetchSubjects()
    } catch (error) {
      setMessage(error.response?.data || 'Error deleting subject')
    }
  }

  // Add teacher to subject
  const handleAddTeacherToSubject = async (e) => {
    e.preventDefault()
    if (!selectedSubjectId || !teacherToAdd) {
      setMessage('Please select subject and teacher')
      return
    }
    try {
      const response = await axios.post(
        `${API_URL}/admin/subjects/${selectedSubjectId}/teachers/${teacherToAdd}`,
        {},
        axiosConfig
      )
      setMessage(response.data)
      setTeacherToAdd('')
      fetchTeachersInSubject(selectedSubjectId)
    } catch (error) {
      setMessage(error.response?.data || 'Error adding teacher to subject')
    }
  }

  // Remove teacher from subject
  const handleRemoveTeacherFromSubject = async (teacherId) => {
    try {
      const response = await axios.delete(
        `${API_URL}/admin/subjects/${selectedSubjectId}/teachers/${teacherId}`,
        axiosConfig
      )
      setMessage(response.data)
      fetchTeachersInSubject(selectedSubjectId)
    } catch (error) {
      setMessage(error.response?.data || 'Error removing teacher')
    }
  }

  const handleSubjectSelect = (subjectId) => {
    setSelectedSubjectId(subjectId)
    fetchTeachersInSubject(subjectId)
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div>
          <span>Welcome, {user.username}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="tabs">
        <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>Users</button>
        <button className={activeTab === 'subjects' ? 'active' : ''} onClick={() => setActiveTab('subjects')}>Subjects</button>
        <button className={activeTab === 'groups' ? 'active' : ''} onClick={() => setActiveTab('groups')}>Groups</button>
        <button className={activeTab === 'grades' ? 'active' : ''} onClick={() => setActiveTab('grades')}>Grades</button>
      </div>

      {message && <div className="message">{message}</div>}

      <div className="tab-content">
        {activeTab === 'users' && (
          <div>
            <h2>Create New User</h2>
            <form onSubmit={handleCreateUser} className="form">
              <input
                type="text"
                placeholder="First Name (will be username)"
                value={newUser.name}
                onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Last Name (will be password)"
                value={newUser.lastname}
                onChange={(e) => setNewUser({...newUser, lastname: e.target.value})}
                required
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({...newUser, role: e.target.value})}
              >
                <option value="STUDENT">Student</option>
                <option value="TEACHER">Teacher</option>
              </select>
              <button type="submit">Create User</button>
            </form>

            <h2>All Users</h2>
            <div className="list">
              {users.map(user => (
                <div key={user.id} className="list-item">
                  <div>
                    <strong>{user.name || ''} {user.lastname || ''}</strong>
                    <p>ID: {user.id} &nbsp; Username: {user.username} &nbsp; Password: {user.password} &nbsp; Role: {user.roles && user.roles.length > 0 ? user.roles[0].name : 'N/A'}</p>
                  </div>
                  <div>
                    <button onClick={() => handleDeleteUser(user.id)} className="delete-btn">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'subjects' && (
          <div>
            <h2>Create New Subject</h2>
            <form onSubmit={handleCreateSubject} className="form">
              <input
                type="text"
                placeholder="Subject Name"
                value={newSubject.name}
                onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Description"
                value={newSubject.description}
                onChange={(e) => setNewSubject({...newSubject, description: e.target.value})}
                required
              />
              <button type="submit">Create Subject</button>
            </form>

            <h2>Subjects List</h2>
            <div className="list">
              {subjects.map(subject => (
                <div key={subject.id} className="list-item">
                  <div>
                    <strong>{subject.name}</strong>
                    <p>{subject.description}</p>
                    <p>Teachers: {subject.teachers?.length || 0}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleSubjectSelect(subject.id)} className="view-btn">Manage Teachers</button>
                    <button onClick={() => handleDeleteSubject(subject.id)} className="delete-btn">Delete</button>
                  </div>
                </div>
              ))}
            </div>

            {selectedSubjectId && (
              <div className="teacher-management">
                <h2>Manage Teachers for Subject</h2>
                <form onSubmit={handleAddTeacherToSubject} className="form">
                  <select
                    value={teacherToAdd}
                    onChange={(e) => setTeacherToAdd(e.target.value)}
                    required
                  >
                    <option value="">Select Teacher to Add</option>
                    {users
                      .filter(u => u.roles && u.roles.some(r => r.name === 'TEACHER'))
                      .map(teacher => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.name} {teacher.lastname} (ID: {teacher.id})
                        </option>
                      ))}
                  </select>
                  <button type="submit">Add Teacher</button>
                </form>

                <h3>Currently Assigned Teachers</h3>
                <div className="list">
                  {teachersInSubject.length === 0 ? (
                    <p>No teachers assigned yet</p>
                  ) : (
                    teachersInSubject.map(teacher => (
                      <div key={teacher.id} className="list-item">
                        <div>
                          <strong>{teacher.name || teacher.username} {teacher.lastname || ''}</strong>
                          <p>Username: {teacher.username}</p>
                          <p>ID: {teacher.id}</p>
                        </div>
                        <button onClick={() => handleRemoveTeacherFromSubject(teacher.id)} className="delete-btn">
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'groups' && (
          <div>
            <h2>Create New Group</h2>
            <form onSubmit={handleCreateGroup} className="form">
              <input
                type="text"
                placeholder="Group Name (e.g., Class 10A)"
                value={newGroup.name}
                onChange={(e) => setNewGroup({...newGroup, name: e.target.value})}
                required
              />
              <button type="submit">Create Group</button>
            </form>

            <h2>Groups List</h2>
            <div className="list">
              {groups.map(group => (
                <div key={group.id} className="list-item">
                  <div>
                    <strong>{group.name}</strong>
                    <p>Teachers: {group.teachers?.length || 0}</p>
                    <p>Students: {group.students?.length || 0}</p>
                  </div>
                  <button onClick={() => handleGroupSelect(group.id)} className="view-btn">Manage Group</button>
                </div>
              ))}
            </div>

            {selectedGroupId && (
              <div className="teacher-management">
                <h2>Manage Group</h2>
                
                <h3>Add Teachers</h3>
                <form onSubmit={handleChangeGroupTeacher} className="form">
                  <select
                    value={teacherToAddToGroup}
                    onChange={(e) => setTeacherToAddToGroup(e.target.value)}
                    required
                  >
                    <option value="">Select Teacher to Add</option>
                    {users
                      .filter(u => u.roles && u.roles.some(r => r.name === 'TEACHER'))
                      .filter(teacher => !teachersInGroup.some(t => t.id === teacher.id))
                      .map(teacher => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.name} {teacher.lastname} (ID: {teacher.id})
                        </option>
                      ))}
                  </select>
                  <button type="submit">Add Teacher</button>
                </form>

                <h3>Currently Assigned Teachers ({teachersInGroup.length})</h3>
                <div className="list">
                  {teachersInGroup.length === 0 ? (
                    <p>No teachers assigned yet</p>
                  ) : (
                    teachersInGroup.map(teacher => (
                      <div key={teacher.id} className="list-item">
                        <div>
                          <strong>{teacher.name || teacher.username} {teacher.lastname || ''}</strong>
                          <p>Username: {teacher.username}</p>
                          <p>ID: {teacher.id}</p>
                        </div>
                        <button onClick={() => handleRemoveTeacherFromGroup(teacher.id)} className="delete-btn">
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <h3>Add Students</h3>
                <form onSubmit={handleAddStudentToGroup} className="form">
                  <select
                    value={studentToAdd}
                    onChange={(e) => setStudentToAdd(e.target.value)}
                    required
                  >
                    <option value="">Select Student to Add</option>
                    {users
                      .filter(u => u.roles && u.roles.some(r => r.name === 'STUDENT'))
                      .filter(student => !studentsInGroup.some(s => s.id === student.id))
                      .map(student => (
                        <option key={student.id} value={student.id}>
                          {student.name} {student.lastname} (ID: {student.id})
                        </option>
                      ))}
                  </select>
                  <button type="submit">Add Student</button>
                </form>

                <h3>Currently Enrolled Students ({studentsInGroup.length})</h3>
                <div className="list">
                  {studentsInGroup.length === 0 ? (
                    <p>No students in this group yet</p>
                  ) : (
                    studentsInGroup.map(student => (
                      <div key={student.id} className="list-item">
                        <div>
                          <strong>{student.name || student.username} {student.lastname || ''}</strong>
                          <p>Username: {student.username}</p>
                          <p>ID: {student.id}</p>
                        </div>
                        <button onClick={() => handleRemoveStudentFromGroup(student.id)} className="delete-btn">
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'grades' && (
          <div>
            <h2>All Grades</h2>
            <div className="list">
              {grades.map(grade => (
                <div key={grade.id} className="list-item">
                  <div>
                    <strong>Student ID: {grade.student?.id}</strong>
                    <p>Subject: {grade.subject?.name}</p>
                    <p>Score: {grade.score}/10</p>
                    <p>Date: {grade.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard