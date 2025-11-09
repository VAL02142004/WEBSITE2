// StudentManagement.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { fetchStudents, addStudent, updateStudent, deleteStudent } from '../service/supabase';

const StudentManagement = () => {
  const [activeTab, setActiveTab] = useState('add');
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    grade: '',
    section: '',
    username: '',
    password: '',
    phone: ''
  });
  const [errors, setErrors] = useState({});
  const [editStudent, setEditStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Grade and section options
  const gradeOptions = ['Grade 5', 'Grade 6'];
  const sectionOptions = {
    'Grade 5': ['Section A', 'Section B'],
    'Grade 6': ['Section A', 'Section B']
  };

  // Load students from Supabase on component mount
  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });
    const { data, error } = await fetchStudents();
    if (!error && data) {
      setStudents(data);
    } else {
      console.error('Error loading students:', error);
      setMessage({ type: 'error', text: `Error loading students: ${error?.message || 'Unknown error'}` });
    }
    setLoading(false);
  };

  // Generate username automatically based on name, grade and section
  const generateUsername = useCallback((name, grade, section, currentStudents, currentEditStudent) => {
    if (!name || !grade || !section) return '';

    const gradeNum = grade.replace('Grade ', '');
    const sectionLetter = section.replace('Section ', '').toLowerCase();
    const nameParts = name.toLowerCase().split(' ').filter(part => part.length > 0);
    
    if (nameParts.length === 0) return '';

    const firstName = nameParts[0];
    const lastName = nameParts[nameParts.length - 1];

    // Create base username (first 3 letters of first name + first 2 letters of last name + grade + section)
    let baseUsername = `${firstName.substring(0, 3)}${lastName.substring(0, 2)}${gradeNum}${sectionLetter}`;

    // Check if username already exists and add number if needed
    let username = baseUsername;
    let counter = 1;
    while (currentStudents.find(s => s.username === username && s.id !== currentEditStudent?.id)) {
      username = `${baseUsername}${counter}`;
      counter++;
    }

    return username;
  }, []);

  // Generate random password
  const generatePassword = useCallback(() => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }, []);

  const validateStudent = useCallback((student, currentStudents, currentEditStudent) => {
    const newErrors = {};
    if (!student.name.trim()) newErrors.name = 'Name is required';
    if (!student.email.trim() || !/\S+@\S+\.\S+/.test(student.email)) newErrors.email = 'Valid email is required';
    if (!student.grade.trim()) newErrors.grade = 'Grade is required';
    if (!student.section.trim()) newErrors.section = 'Section is required';
    if (!student.username.trim()) newErrors.username = 'Username is required';
    if (!student.password.trim() || student.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    
    // Check for duplicate username
    const duplicateUsername = currentStudents.find(s => 
      s.username === student.username && s.id !== currentEditStudent?.id
    );
    if (duplicateUsername) newErrors.username = 'Username already exists';

    return newErrors;
  }, []);

  const handleAddStudent = useCallback(async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    const validationErrors = validateStudent(newStudent, students, editStudent);
    
    if (Object.keys(validationErrors).length === 0) {
      setLoading(true);
      
      // Split the name into first and last name
      const nameParts = newStudent.name.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      const studentData = {
        ...newStudent,
        first_name: firstName,
        last_name: lastName,
        join_date: new Date().toISOString().split('T')[0],
        subject: 'GMRC/ESP',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await addStudent(studentData);
      
      if (!error && data) {
        setStudents(prev => [...prev, data[0]]);
        setNewStudent({ 
          name: '', 
          email: '', 
          grade: '', 
          section: '', 
          username: '', 
          password: '', 
          phone: '' 
        });
        setErrors({});
        setMessage({ 
          type: 'success', 
          text: `Student added successfully! Students can now log into VNEthics using these credentials.` 
        });
        
        // Trigger data refresh in other components
        window.dispatchEvent(new CustomEvent('studentDataUpdated'));
      } else {
        console.error('Error adding student:', error);
        setMessage({ 
          type: 'error', 
          text: `Error adding student: ${error?.message || 'Unknown error'}` 
        });
      }
      setLoading(false);
    } else {
      setErrors(validationErrors);
    }
  }, [newStudent, students, editStudent, validateStudent]);

  const handleEditStudent = useCallback((student) => {
    setEditStudent(student);
    setNewStudent({
      name: student.name,
      email: student.email,
      grade: student.grade,
      section: student.section,
      username: student.username,
      password: student.password,
      phone: student.phone || ''
    });
    setActiveTab('add');
    setMessage({ type: '', text: '' });
  }, []);

  const handleUpdateStudent = useCallback(async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    const validationErrors = validateStudent(newStudent, students, editStudent);
    
    if (Object.keys(validationErrors).length === 0) {
      setLoading(true);
      
      // Split the name into first and last name
      const nameParts = newStudent.name.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      const updateData = {
        ...newStudent,
        first_name: firstName,
        last_name: lastName,
        updated_at: new Date().toISOString()
      };
      
      const { data, error } = await updateStudent(editStudent.id, updateData);
      
      if (!error && data) {
        setStudents(prev => prev.map(student => 
          student.id === editStudent.id ? data[0] : student
        ));
        setEditStudent(null);
        setNewStudent({ 
          name: '', 
          email: '', 
          grade: '', 
          section: '', 
          username: '', 
          password: '', 
          phone: '' 
        });
        setErrors({});
        setMessage({ type: 'success', text: 'Student updated successfully!' });
        
        // Trigger data refresh in other components
        window.dispatchEvent(new CustomEvent('studentDataUpdated'));
      } else {
        console.error('Error updating student:', error);
        setMessage({ 
          type: 'error', 
          text: `Error updating student: ${error?.message || 'Unknown error'}` 
        });
      }
      setLoading(false);
    } else {
      setErrors(validationErrors);
    }
  }, [newStudent, students, editStudent, validateStudent]);

  const handleRemoveStudent = useCallback(async (studentId) => {
    if (window.confirm('Are you sure you want to remove this student?')) {
      setLoading(true);
      setMessage({ type: '', text: '' });
      const { error } = await deleteStudent(studentId);
      
      if (!error) {
        setStudents(prev => prev.filter(student => student.id !== studentId));
        setMessage({ type: 'success', text: 'Student removed successfully!' });
        
        // Trigger data refresh in other components
        window.dispatchEvent(new CustomEvent('studentDataUpdated'));
      } else {
        console.error('Error removing student:', error);
        setMessage({ 
          type: 'error', 
          text: `Error removing student: ${error?.message || 'Unknown error'}` 
        });
      }
      setLoading(false);
    }
  }, []);

  const handleSearch = useCallback(() => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }
    
    const results = students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.section.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setSearchResults(results);
  }, [searchTerm, students]);

  const clearForm = useCallback(() => {
    setNewStudent({ 
      name: '', 
      email: '', 
      grade: '', 
      section: '', 
      username: '', 
      password: '', 
      phone: '' 
    });
    setEditStudent(null);
    setErrors({});
    setMessage({ type: '', text: '' });
  }, []);

  // Auto-generate username and password when name, grade, or section changes
  useEffect(() => {
    if (newStudent.name && newStudent.grade && newStudent.section && !editStudent) {
      const username = generateUsername(newStudent.name, newStudent.grade, newStudent.section, students, editStudent);
      setNewStudent(prev => ({
        ...prev,
        username: username,
        password: prev.password || generatePassword()
      }));
    }
  }, [newStudent.name, newStudent.grade, newStudent.section, editStudent, generateUsername, generatePassword, students]);

  const handleGenerateCredentials = useCallback(() => {
    if (newStudent.name && newStudent.grade && newStudent.section) {
      const username = generateUsername(newStudent.name, newStudent.grade, newStudent.section, students, editStudent);
      const password = generatePassword();
      setNewStudent(prev => ({
        ...prev,
        username: username,
        password: password
      }));
      setMessage({ 
        type: 'info', 
        text: `Generated VNEthics Game Credentials. These credentials can be used to log into the VNEthics game.` 
      });
    } else {
      setMessage({ type: 'error', text: 'Please fill in name, grade, and section first.' });
    }
  }, [newStudent.name, newStudent.grade, newStudent.section, generateUsername, generatePassword, students, editStudent]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  }, [handleSearch]);

  const handleTabClick = useCallback((tab) => {
    setActiveTab(tab);
    if (tab !== 'add') clearForm();
  }, [clearForm]);

  // Clear message after 5 seconds
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message.text]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#333333] mb-2 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] bg-clip-text ">
        GMRC/ESP Student Management
      </h1>
      <p className="text-[#4F4F4F] mb-6">Grade 5 & 6 - Game Integration System</p>
      
      {/* Message Display */}
      {message.text && (
        <div className={`mb-4 px-4 py-3 rounded ${
          message.type === 'error' ? 'bg-red-100 border border-red-400 text-red-700' :
          message.type === 'success' ? 'bg-green-100 border border-green-400 text-green-700' :
          'bg-blue-100 border border-blue-400 text-blue-700'
        }`}>
          {message.text}
        </div>
      )}
      
      {loading && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
          Loading...
        </div>
      )}
      
      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b border-[#E0E0E0]">
        {['add', 'search', 'list'].map(tab => (
          <button
            key={tab}
            onClick={() => handleTabClick(tab)}
            className={`pb-4 px-2 font-medium transition-colors capitalize ${
              activeTab === tab 
                ? 'border-b-2 border-[#2F80ED] text-[#2F80ED]' 
                : 'text-[#4F4F4F] hover:text-[#333333]'
            }`}
          >
            {tab === 'add' ? (editStudent ? 'Edit Student' : 'Add Student') : 
             tab === 'search' ? 'Search Student' : 'Student List'}
          </button>
        ))}
      </div>

      {/* Add/Edit Student Form */}
      {activeTab === 'add' && (
        <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-[#E0E0E0]">
          <h2 className="text-xl font-semibold text-[#333333] mb-4">
            {editStudent ? 'Edit GMRC/ESP Student' : 'Add New GMRC/ESP Student'}
          </h2>
          <form onSubmit={editStudent ? handleUpdateStudent : handleAddStudent} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                Full Name *
              </label>
              <input
                type="text"
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all ${
                  errors.name ? 'border-red-500' : 'border-[#E0E0E0]'
                } bg-white text-[#333333] placeholder-[#4F4F4F]`}
                value={newStudent.name}
                onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                placeholder="Enter student's full name"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                Email Address *
              </label>
              <input
                type="email"
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all ${
                  errors.email ? 'border-red-500' : 'border-[#E0E0E0]'
                } bg-white text-[#333333] placeholder-[#4F4F4F]`}
                value={newStudent.email}
                onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                placeholder="Enter student's email"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                Grade *
              </label>
              <select
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all ${
                  errors.grade ? 'border-red-500' : 'border-[#E0E0E0]'
                } bg-white text-[#333333]`}
                value={newStudent.grade}
                onChange={(e) => setNewStudent({...newStudent, grade: e.target.value, section: ''})}
              >
                <option value="">Select Grade</option>
                {gradeOptions.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
              {errors.grade && <p className="text-red-500 text-sm mt-1">{errors.grade}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                Section *
              </label>
              <select
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all ${
                  errors.section ? 'border-red-500' : 'border-[#E0E0E0]'
                } bg-white text-[#333333]`}
                value={newStudent.section}
                onChange={(e) => setNewStudent({...newStudent, section: e.target.value})}
                disabled={!newStudent.grade}
              >
                <option value="">Select Section</option>
                {newStudent.grade && sectionOptions[newStudent.grade]?.map(section => (
                  <option key={section} value={section}>{section}</option>
                ))}
              </select>
              {errors.section && <p className="text-red-500 text-sm mt-1">{errors.section}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                VNEthics Game Username *
              </label>
              <input
                type="text"
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all ${
                  errors.username ? 'border-red-500' : 'border-[#E0E0E0]'
                } bg-white text-[#333333] placeholder-[#4F4F4F]`}
                value={newStudent.username}
                onChange={(e) => setNewStudent({...newStudent, username: e.target.value})}
                placeholder="VNEthics game login username"
              />
              {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                VNEthics Game Password *
              </label>
              <input
                type="text"
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all ${
                  errors.password ? 'border-red-500' : 'border-[#E0E0E0]'
                } bg-white text-[#333333] placeholder-[#4F4F4F]`}
                value={newStudent.password}
                onChange={(e) => setNewStudent({...newStudent, password: e.target.value})}
                placeholder="VNEthics game login password"
              />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333] placeholder-[#4F4F4F]"
                value={newStudent.phone}
                onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                placeholder="Enter phone number"
              />
            </div>

            <div className="md:col-span-2 flex space-x-4 items-center">
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#2F80ED] text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-[#2F80ED]/25 disabled:opacity-50"
              >
                {editStudent ? 'Update Student' : 'Add Student to GMRC/ESP'}
              </button>
              {!editStudent && (
                <button
                  type="button"
                  onClick={handleGenerateCredentials}
                  className="bg-gradient-to-r from-[#27AE60] to-[#2ECC71] hover:from-[#219653] hover:to-[#27AE60] text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200"
                >
                  Generate Credentials
                </button>
              )}
              {editStudent && (
                <button
                  type="button"
                  onClick={clearForm}
                  className="bg-gradient-to-r from-[#4F4F4F] to-[#333333] hover:from-[#333333] hover:to-[#4F4F4F] text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Search Student */}
      {activeTab === 'search' && (
        <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-[#E0E0E0]">
          <h2 className="text-xl font-semibold text-[#333333] mb-4">Search GMRC/ESP Student</h2>
          <div className="flex space-x-4 mb-6">
            <input
              type="text"
              className="flex-1 px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333] placeholder-[#4F4F4F]"
              placeholder="Search by name, email, grade, section, or username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button
              onClick={handleSearch}
              className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#2F80ED] text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-[#2F80ED]/25"
            >
              Search
            </button>
          </div>

          {searchResults.length > 0 ? (
            <div>
              <h3 className="text-lg font-medium text-[#333333] mb-3">Search Results ({searchResults.length})</h3>
              <div className="space-y-3">
                {searchResults.map(student => (
                  <div key={student.id} className="p-4 border border-[#E0E0E0] rounded-xl hover:bg-[#EAF2FD] transition-all">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-medium text-[#333333]">{student.name}</h4>
                        <p className="text-sm text-[#4F4F4F]">
                          {student.email} • {student.grade} - {student.section}
                        </p>
                        <p className="text-sm text-[#2F80ED] font-mono">
                          Username: {student.username} | Password: {student.password}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleEditStudent(student)}
                          className="text-[#2F80ED] hover:text-[#2563EB] font-medium transition-colors"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleRemoveStudent(student.id)}
                          className="text-red-600 hover:text-red-800 font-medium transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : searchTerm && (
            <p className="text-center text-[#4F4F4F] py-8">No GMRC/ESP students found matching your search.</p>
          )}
        </div>
      )}

      {/* Student List */}
      {activeTab === 'list' && (
        <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-[#E0E0E0]">
          <h2 className="text-xl font-semibold text-[#333333] mb-4">
            All GMRC/ESP Students ({students.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E0E0E0]">
                  <th className="text-left py-3 px-4 text-[#333333] font-medium">Name</th>
                  <th className="text-left py-3 px-4 text-[#333333] font-medium">Email</th>
                  <th className="text-left py-3 px-4 text-[#333333] font-medium">Grade-Section</th>
                  <th className="text-left py-3 px-4 text-[#333333] font-medium">Username</th>
                  <th className="text-left py-3 px-4 text-[#333333] font-medium">Join Date</th>
                  <th className="text-left py-3 px-4 text-[#333333] font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student.id} className="border-b border-[#E0E0E0] hover:bg-[#EAF2FD] transition-colors">
                    <td className="py-3 px-4 text-[#333333]">{student.name}</td>
                    <td className="py-3 px-4 text-[#4F4F4F]">{student.email}</td>
                    <td className="py-3 px-4 text-[#4F4F4F]">{student.grade} - {student.section}</td>
                    <td className="py-3 px-4 text-[#2F80ED] font-mono">{student.username}</td>
                    <td className="py-3 px-4 text-[#4F4F4F]">{student.join_date}</td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => handleEditStudent(student)}
                          className="text-[#2F80ED] hover:text-[#2563EB] font-medium transition-colors"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleRemoveStudent(student.id)}
                          className="text-red-600 hover:text-red-800 font-medium transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;