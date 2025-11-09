// ClassManagement.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { fetchClasses, addClass, updateClass, deleteClass, fetchStudents, testConnection } from '../service/supabase';

const ClassManagement = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [newClass, setNewClass] = useState({
    name: '',
    grade: '',
    section: '',
    teacher: '',
    schedule: '',
    max_students: 30
  });
  const [editingClass, setEditingClass] = useState(null);
  const [manageStudentsClass, setManageStudentsClass] = useState(null);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [connectionError, setConnectionError] = useState(null);

  // Grade and section options for GMRC/ESP
  const gradeOptions = ['Grade 5', 'Grade 6'];
  const sectionOptions = ['Section A', 'Section B'];

  // Wrap initializeData in useCallback to prevent unnecessary recreations
  const initializeData = useCallback(async () => {
    setLoading(true);
    setConnectionError(null);
    
    // Test connection first
    const { error: connectionTestError } = await testConnection();
    
    if (connectionTestError) {
      setConnectionError(connectionTestError.message);
      console.error('Database connection failed:', connectionTestError);
      setLoading(false);
      return;
    }

    // Load data if connection is successful
    await Promise.all([loadClasses(), loadStudents()]);
    setLoading(false);
  }, []); // Empty dependency array since we're using state setters which are stable

  // Test connection and load data from Supabase on component mount
  useEffect(() => {
    initializeData();
  }, [initializeData]); // Now initializeData is included in dependencies

  // Listen for student data updates
  useEffect(() => {
    const handleStudentDataUpdate = () => {
      loadStudents();
      loadClasses();
    };

    window.addEventListener('studentDataUpdated', handleStudentDataUpdate);
    return () => {
      window.removeEventListener('studentDataUpdated', handleStudentDataUpdate);
    };
  }, []);

  const loadClasses = async () => {
    const { data, error } = await fetchClasses();
    if (!error && data) {
      setClasses(data);
    } else if (error) {
      console.error('Error loading classes:', error);
      if (error.code === 'NETWORK_ERROR') {
        setConnectionError(error.message);
      }
    }
  };

  const loadStudents = async () => {
    const { data, error } = await fetchStudents();
    if (!error && data) {
      setStudents(data);
    } else if (error) {
      console.error('Error loading students:', error);
      if (error.code === 'NETWORK_ERROR') {
        setConnectionError(error.message);
      }
    }
  };

  // Generate class name automatically
  const generateClassName = (grade, section) => {
    const gradeNum = grade.replace('Grade ', '');
    const sectionLetter = section.replace('Section ', '');
    return `GMRC-${gradeNum}${sectionLetter}`;
  };

  // Update class name when grade or section changes
  useEffect(() => {
    if (newClass.grade && newClass.section) {
      setNewClass(prev => ({
        ...prev,
        name: generateClassName(prev.grade, prev.section)
      }));
    }
  }, [newClass.grade, newClass.section]);

  const handleAddClass = async (e) => {
    e.preventDefault();
    
    // Check if class already exists for this grade and section
    const existingClass = classes.find(cls => 
      cls.grade === newClass.grade && cls.section === newClass.section
    );

    if (existingClass) {
      alert(`A GMRC/ESP class already exists for ${newClass.grade} - ${newClass.section}`);
      return;
    }

    setLoading(true);
    const classData = {
      ...newClass,
      name: generateClassName(newClass.grade, newClass.section),
      subject: 'GMRC/ESP',
      students: 0,
      student_ids: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await addClass(classData);
    
    if (!error && data) {
      setClasses(prev => [...prev, data[0]]);
      setNewClass({ 
        name: '', 
        grade: '', 
        section: '', 
        teacher: '', 
        schedule: '', 
        max_students: 30 
      });
      alert('GMRC/ESP class created successfully!');
      
      // Trigger data refresh in other components
      window.dispatchEvent(new CustomEvent('classDataUpdated'));
    } else {
      console.error('Error adding class:', error);
      alert(`Error creating class: ${error?.message || 'Unknown error'}`);
    }
    setLoading(false);
  };

  const handleEditClass = (classItem) => {
    setEditingClass(classItem);
    setNewClass({
      name: classItem.name,
      grade: classItem.grade,
      section: classItem.section,
      teacher: classItem.teacher,
      schedule: classItem.schedule,
      max_students: classItem.max_students
    });
  };

  const handleUpdateClass = async (e) => {
    e.preventDefault();
    
    setLoading(true);
    const { data, error } = await updateClass(editingClass.id, {
      ...newClass,
      name: generateClassName(newClass.grade, newClass.section),
      updated_at: new Date().toISOString()
    });
    
    if (!error && data) {
      setClasses(prev => prev.map(cls => 
        cls.id === editingClass.id ? data[0] : cls
      ));
      setEditingClass(null);
      setNewClass({ 
        name: '', 
        grade: '', 
        section: '', 
        teacher: '', 
        schedule: '', 
        max_students: 30 
      });
      alert('Class updated successfully!');
      
      // Trigger data refresh in other components
      window.dispatchEvent(new CustomEvent('classDataUpdated'));
    } else {
      console.error('Error updating class:', error);
      alert(`Error updating class: ${error?.message || 'Unknown error'}`);
    }
    setLoading(false);
  };

  const handleRemoveClass = async (classId) => {
    if (window.confirm('Are you sure you want to remove this class? This will remove all student assignments from this class.')) {
      setLoading(true);
      const { error } = await deleteClass(classId);
      
      if (!error) {
        setClasses(prev => prev.filter(cls => cls.id !== classId));
        alert('Class removed successfully!');
        
        // Trigger data refresh in other components
        window.dispatchEvent(new CustomEvent('classDataUpdated'));
      } else {
        console.error('Error removing class:', error);
        alert(`Error removing class: ${error?.message || 'Unknown error'}`);
      }
      setLoading(false);
    }
  };

  const handleManageStudents = (classItem) => {
    setManageStudentsClass(classItem);
    
    // Filter students by grade and section who are not already in any class
    const studentsInSameGradeSection = students.filter(student => 
      student.grade === classItem.grade && 
      student.section === classItem.section
    );

    // Remove students who are already in this class
    // Ensure student_ids is always treated as an array
    const currentStudentIds = classItem.student_ids || [];
    const available = studentsInSameGradeSection.filter(student => 
      !currentStudentIds.includes(student.id)
    );

    setAvailableStudents(available);
    setSelectedStudents([]);
  };

  const handleAddStudentsToClass = async () => {
    if (selectedStudents.length === 0) {
      alert('Please select at least one student to add.');
      return;
    }

    const currentClass = classes.find(cls => cls.id === manageStudentsClass.id);
    
    // Check if adding these students would exceed max capacity
    if (currentClass.students + selectedStudents.length > currentClass.max_students) {
      alert(`Cannot add ${selectedStudents.length} students. Maximum capacity is ${currentClass.max_students}. Current students: ${currentClass.students}`);
      return;
    }

    setLoading(true);
    
    // Ensure student_ids is always an array
    const currentStudentIds = currentClass.student_ids || [];
    const updatedStudentIds = [...currentStudentIds, ...selectedStudents.map(s => s.id)];
    
    const { data, error } = await updateClass(currentClass.id, {
      students: currentClass.students + selectedStudents.length,
      student_ids: updatedStudentIds,
      updated_at: new Date().toISOString()
    });

    if (!error && data) {
      setClasses(prev => prev.map(cls => 
        cls.id === manageStudentsClass.id ? data[0] : cls
      ));
      
      // Update available students list
      const updatedAvailable = availableStudents.filter(student => 
        !selectedStudents.some(selected => selected.id === student.id)
      );
      
      setAvailableStudents(updatedAvailable);
      setSelectedStudents([]);
      alert(`${selectedStudents.length} students added to class successfully!`);
      
      // Trigger data refresh in other components
      window.dispatchEvent(new CustomEvent('classDataUpdated'));
    } else {
      console.error('Error adding students to class:', error);
      alert(`Error adding students to class: ${error?.message || 'Unknown error'}`);
    }
    setLoading(false);
  };

  const handleRemoveStudentFromClass = async (studentId) => {
    const currentClass = classes.find(cls => cls.id === manageStudentsClass.id);
    
    // Ensure student_ids is always an array
    const currentStudentIds = currentClass.student_ids || [];
    const updatedStudentIds = currentStudentIds.filter(id => id !== studentId);
    
    setLoading(true);
    const { data, error } = await updateClass(currentClass.id, {
      students: currentClass.students - 1,
      student_ids: updatedStudentIds,
      updated_at: new Date().toISOString()
    });

    if (!error && data) {
      setClasses(prev => prev.map(cls => 
        cls.id === manageStudentsClass.id ? data[0] : cls
      ));
      
      // Add the removed student back to available students
      const removedStudent = students.find(s => s.id === studentId);
      if (removedStudent) {
        setAvailableStudents(prev => [...prev, removedStudent]);
      }
      
      alert('Student removed from class successfully!');
      
      // Trigger data refresh in other components
      window.dispatchEvent(new CustomEvent('classDataUpdated'));
    } else {
      console.error('Error removing student from class:', error);
      alert(`Error removing student from class: ${error?.message || 'Unknown error'}`);
    }
    setLoading(false);
  };

  const getStudentsInClass = (classItem) => {
    // Ensure student_ids is always treated as an array
    const studentIds = classItem.student_ids || [];
    return students.filter(student => 
      studentIds.includes(student.id)
    );
  };

  const handleRetryConnection = () => {
    initializeData();
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#333333] mb-2 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] bg-clip-text ">
        GMRC/ESP Class Management
      </h1>
      <p className="text-[#4F4F4F] mb-6">Manage GMRC/ESP classes for Grade 5 & 6 students</p>

      {/* Connection Error Banner */}
      {connectionError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Connection Error
                </h3>
                <p className="text-sm text-red-700 mt-1">
                  {connectionError}
                </p>
              </div>
            </div>
            <button
              onClick={handleRetryConnection}
              className="bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-lg text-sm font-medium transition-all"
            >
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Class Form */}
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-[#E0E0E0] mb-6">
        <h2 className="text-xl font-semibold text-[#333333] mb-4">
          {editingClass ? 'Edit GMRC/ESP Class' : 'Create New GMRC/ESP Class'}
        </h2>
        <form onSubmit={editingClass ? handleUpdateClass : handleAddClass} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
              Grade *
            </label>
            <select
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333]"
              value={newClass.grade}
              onChange={(e) => setNewClass({...newClass, grade: e.target.value, section: ''})}
              required
              disabled={loading || connectionError}
            >
              <option value="">Select Grade</option>
              {gradeOptions.map(grade => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
              Section *
            </label>
            <select
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333]"
              value={newClass.section}
              onChange={(e) => setNewClass({...newClass, section: e.target.value})}
              disabled={!newClass.grade || loading || connectionError}
              required
            >
              <option value="">Select Section</option>
              {newClass.grade && sectionOptions.map(section => (
                <option key={section} value={section}>{section}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
              Class Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl bg-gray-100 text-[#4F4F4F]"
              value={newClass.name}
              readOnly
            />
            <p className="text-xs text-[#4F4F4F] mt-1">Auto-generated based on grade and section</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
              Teacher Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333]"
              value={newClass.teacher}
              onChange={(e) => setNewClass({...newClass, teacher: e.target.value})}
              placeholder="Enter teacher's name"
              disabled={loading || connectionError}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
              Schedule
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333]"
              value={newClass.schedule}
              onChange={(e) => setNewClass({...newClass, schedule: e.target.value})}
              placeholder="e.g., Mon-Wed-Fri 8:00-9:00 AM"
              disabled={loading || connectionError}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
              Maximum Students
            </label>
            <input
              type="number"
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333]"
              value={newClass.max_students}
              onChange={(e) => setNewClass({...newClass, max_students: parseInt(e.target.value) || 30})}
              min="1"
              max="50"
              disabled={loading || connectionError}
            />
          </div>

          <div className="md:col-span-2 flex space-x-4">
            <button
              type="submit"
              disabled={loading || connectionError}
              className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#2F80ED] text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-[#2F80ED]/25 disabled:opacity-50"
            >
              {loading ? 'Processing...' : editingClass ? 'Update Class' : 'Create GMRC/ESP Class'}
            </button>
            {editingClass && (
              <button
                type="button"
                onClick={() => {
                  setEditingClass(null);
                  setNewClass({ 
                    name: '', 
                    grade: '', 
                    section: '', 
                    teacher: '', 
                    schedule: '', 
                    max_students: 30 
                  });
                }}
                className="bg-gradient-to-r from-[#4F4F4F] to-[#333333] hover:from-[#333333] hover:to-[#4F4F4F] text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200"
                disabled={loading}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Class List */}
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-[#E0E0E0]">
        <h2 className="text-xl font-semibold text-[#333333] mb-4">
          GMRC/ESP Classes ({classes.length})
        </h2>
        
        {loading && !connectionError && (
          <div className="text-center py-4">Loading classes...</div>
        )}

        {connectionError && (
          <div className="text-center py-8 text-[#4F4F4F]">
            <p>Cannot load classes due to connection error.</p>
            <button
              onClick={handleRetryConnection}
              className="mt-4 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#2F80ED] text-white px-6 py-2 rounded-lg font-medium transition-all"
            >
              Retry Connection
            </button>
          </div>
        )}

        {!connectionError && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map(classItem => (
              <div key={classItem.id} className="border border-[#E0E0E0] rounded-xl p-4 hover:shadow-lg transition-all">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-[#333333] text-lg">{classItem.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    classItem.students >= classItem.max_students 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {classItem.students}/{classItem.max_students} students
                  </span>
                </div>
                
                <div className="space-y-2 text-sm text-[#4F4F4F]">
                  <p><span className="font-medium">Grade:</span> {classItem.grade}</p>
                  <p><span className="font-medium">Section:</span> {classItem.section}</p>
                  {classItem.teacher && <p><span className="font-medium">Teacher:</span> {classItem.teacher}</p>}
                  {classItem.schedule && <p><span className="font-medium">Schedule:</span> {classItem.schedule}</p>}
                </div>

                <div className="mt-4 flex space-x-2">
                  <button
                    onClick={() => handleManageStudents(classItem)}
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-[#27AE60] to-[#2ECC71] hover:from-[#219653] hover:to-[#27AE60] text-white px-3 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                  >
                    Manage Students
                  </button>
                  <button
                    onClick={() => handleEditClass(classItem)}
                    disabled={loading}
                    className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#2F80ED] text-white px-3 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleRemoveClass(classItem.id)}
                    disabled={loading}
                    className="bg-gradient-to-r from-[#EB5757] to-[#F2994A] hover:from-[#D63030] hover:to-[#EB5757] text-white px-3 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {classes.length === 0 && !loading && !connectionError && (
          <div className="text-center py-8 text-[#4F4F4F]">
            No GMRC/ESP classes created yet. Create your first class above.
          </div>
        )}
      </div>

      {/* Student Management Modal */}
      {manageStudentsClass && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-[#E0E0E0]">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-[#333333]">
                  Manage Students - {manageStudentsClass.name}
                </h3>
                <button
                  onClick={() => setManageStudentsClass(null)}
                  className="text-[#4F4F4F] hover:text-[#333333] text-2xl"
                  disabled={loading}
                >
                  ×
                </button>
              </div>
              <p className="text-[#4F4F4F] mt-1">
                {manageStudentsClass.grade} - {manageStudentsClass.section} • 
                Current Students: {manageStudentsClass.students}/{manageStudentsClass.max_students}
              </p>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {/* Available Students */}
              <div className="mb-6">
                <h4 className="font-medium text-[#333333] mb-3">Available Students</h4>
                {availableStudents.length > 0 ? (
                  <div className="space-y-2">
                    {availableStudents.map(student => (
                      <div key={student.id} className="flex items-center justify-between p-3 border border-[#E0E0E0] rounded-lg">
                        <div>
                          <p className="font-medium text-[#333333]">{student.name}</p>
                          <p className="text-sm text-[#4F4F4F]">{student.email}</p>
                        </div>
                        <button
                          onClick={() => setSelectedStudents(prev => [...prev, student])}
                          className="bg-gradient-to-r from-[#27AE60] to-[#2ECC71] hover:from-[#219653] hover:to-[#27AE60] text-white px-3 py-1 rounded-lg text-sm font-medium transition-all"
                          disabled={loading}
                        >
                          Select
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#4F4F4F] text-center py-4">No available students found for this grade and section.</p>
                )}
              </div>

              {/* Selected Students */}
              {selectedStudents.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium text-[#333333] mb-3">
                    Selected for Addition ({selectedStudents.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedStudents.map(student => (
                      <div key={student.id} className="flex items-center justify-between p-3 border border-[#27AE60] rounded-lg bg-green-50">
                        <div>
                          <p className="font-medium text-[#333333]">{student.name}</p>
                          <p className="text-sm text-[#4F4F4F]">{student.email}</p>
                        </div>
                        <button
                          onClick={() => setSelectedStudents(prev => prev.filter(s => s.id !== student.id))}
                          className="bg-gradient-to-r from-[#EB5757] to-[#F2994A] hover:from-[#D63030] hover:to-[#EB5757] text-white px-3 py-1 rounded-lg text-sm font-medium transition-all"
                          disabled={loading}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Current Class Students */}
              <div>
                <h4 className="font-medium text-[#333333] mb-3">Current Class Students</h4>
                {getStudentsInClass(manageStudentsClass).length > 0 ? (
                  <div className="space-y-2">
                    {getStudentsInClass(manageStudentsClass).map(student => (
                      <div key={student.id} className="flex items-center justify-between p-3 border border-[#E0E0E0] rounded-lg">
                        <div>
                          <p className="font-medium text-[#333333]">{student.name}</p>
                          <p className="text-sm text-[#4F4F4F]">{student.email}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveStudentFromClass(student.id)}
                          className="bg-gradient-to-r from-[#EB5757] to-[#F2994A] hover:from-[#D63030] hover:to-[#EB5757] text-white px-3 py-1 rounded-lg text-sm font-medium transition-all"
                          disabled={loading}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#4F4F4F] text-center py-4">No students in this class yet.</p>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-[#E0E0E0] bg-gray-50">
              <div className="flex justify-between items-center">
                <span className="text-[#4F4F4F] text-sm">
                  {selectedStudents.length} student(s) selected to add
                </span>
                <div className="space-x-3">
                  <button
                    onClick={() => setManageStudentsClass(null)}
                    className="bg-gradient-to-r from-[#4F4F4F] to-[#333333] hover:from-[#333333] hover:to-[#4F4F4F] text-white px-6 py-2 rounded-lg font-medium transition-all"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddStudentsToClass}
                    disabled={loading || selectedStudents.length === 0}
                    className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#2F80ED] text-white px-6 py-2 rounded-lg font-medium transition-all disabled:opacity-50"
                  >
                    {loading ? 'Adding...' : `Add ${selectedStudents.length} Student(s)`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassManagement;