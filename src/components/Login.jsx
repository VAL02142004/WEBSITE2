// Login.jsx
import React, { useState, useEffect } from 'react';
import { supabase } from '../service/supabase';

const Login = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'teacher',
    subject: 'GMRC/ESP',
    grades: [],
    sections: []
  });
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [authFailed, setAuthFailed] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [passwordStrength, setPasswordStrength] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Available grades and sections
  const availableGrades = ['5', '6'];
  const availableSections = ['A', 'B'];

  // Initialize teachers and system data from localStorage
  const [systemData, setSystemData] = useState(() => {
    const savedData = localStorage.getItem('vns_system_data');
    const defaultData = {
      teachers: [
        { 
          id: 1, 
          email: 'teacher1@vnschool.edu', 
          password: 'Password123!', 
          name: 'Maria Santos',
          role: 'teacher',
          subject: 'GMRC/ESP',
          grades: ['5'],
          sections: ['A'],
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        },
        { 
          id: 2, 
          email: 'teacher2@vnschool.edu', 
          password: 'Password123!', 
          name: 'Juan Dela Cruz',
          role: 'teacher',
          subject: 'GMRC/ESP',
          grades: ['6'],
          sections: ['B'],
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        }
      ],
      classes: [
        { id: 1, grade: '5', section: 'A', teacherId: 1, subject: 'GMRC/ESP' },
        { id: 2, grade: '5', section: 'B', teacherId: null, subject: 'GMRC/ESP' },
        { id: 3, grade: '6', section: 'A', teacherId: null, subject: 'GMRC/ESP' },
        { id: 4, grade: '6', section: 'B', teacherId: 2, subject: 'GMRC/ESP' }
      ],
      students: [],
      assessments: [],
      activities: []
    };
    return savedData ? JSON.parse(savedData) : defaultData;
  });

  // Check for remembered login
  useEffect(() => {
    const rememberedEmail = localStorage.getItem('remembered_email');
    if (rememberedEmail) {
      setCredentials(prev => ({ ...prev, email: rememberedEmail }));
      setRememberMe(true);
    }
  }, []);

  // Password strength checker
  const checkPasswordStrength = (password) => {
    if (password.length === 0) return '';
    
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isLongEnough = password.length >= 8;

    const strength = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar, isLongEnough]
      .filter(Boolean).length;

    if (strength <= 2) return 'Weak';
    if (strength <= 4) return 'Medium';
    return 'Strong';
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthFailed(false);

    try {
      // Try Supabase authentication first
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        // Fallback to local authentication if Supabase fails
        const teacher = systemData.teachers.find(t => 
          t.email === credentials.email && t.password === credentials.password
        );
        
        if (teacher) {
          // Update last login
          const updatedTeachers = systemData.teachers.map(t => 
            t.id === teacher.id ? { ...t, lastLogin: new Date().toISOString() } : t
          );
          
          const updatedSystemData = { ...systemData, teachers: updatedTeachers };
          setSystemData(updatedSystemData);
          localStorage.setItem('vns_system_data', JSON.stringify(updatedSystemData));

          // Handle remember me
          if (rememberMe) {
            localStorage.setItem('remembered_email', credentials.email);
          } else {
            localStorage.removeItem('remembered_email');
          }

          onLogin(teacher);
          setAuthFailed(false);
        } else {
          setAuthFailed(true);
        }
      } else {
        // Supabase authentication successful
        const teacher = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.user_metadata?.name || data.user.email.split('@')[0],
          role: 'teacher',
          subject: 'GMRC/ESP',
          grades: data.user.user_metadata?.grades || ['5'],
          sections: data.user.user_metadata?.sections || ['A'],
          createdAt: data.user.created_at,
          lastLogin: new Date().toISOString()
        };

        // Handle remember me
        if (rememberMe) {
          localStorage.setItem('remembered_email', credentials.email);
        } else {
          localStorage.removeItem('remembered_email');
        }

        onLogin(teacher);
        setAuthFailed(false);
      }
    } catch (error) {
      console.error('Login error:', error);
      setAuthFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGradeSelection = (grade) => {
    setRegisterData(prev => {
      const grades = prev.grades.includes(grade)
        ? prev.grades.filter(g => g !== grade)
        : [...prev.grades, grade];
      
      // Clear sections when grades change
      return { ...prev, grades, sections: [] };
    });
  };

  const handleSectionSelection = (section) => {
    setRegisterData(prev => {
      const sections = prev.sections.includes(section)
        ? prev.sections.filter(s => s !== section)
        : [...prev.sections, section];
      
      return { ...prev, sections };
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setRegisterError('');

    // Validation
    if (registerData.password !== registerData.confirmPassword) {
      setRegisterError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (registerData.password.length < 8) {
      setRegisterError('Password must be at least 8 characters long');
      setIsLoading(false);
      return;
    }

    const passwordStrength = checkPasswordStrength(registerData.password);
    if (passwordStrength === 'Weak') {
      setRegisterError('Password is too weak. Include uppercase, lowercase, numbers, and special characters.');
      setIsLoading(false);
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerData.email)) {
      setRegisterError('Please enter a valid email address');
      setIsLoading(false);
      return;
    }

    // Check if email already exists
    const existingTeacher = systemData.teachers.find(t => t.email === registerData.email);
    if (existingTeacher) {
      setRegisterError('Email already registered');
      setIsLoading(false);
      return;
    }

    // Validate grade and section selection
    if (registerData.grades.length === 0) {
      setRegisterError('Please select at least one grade');
      setIsLoading(false);
      return;
    }

    if (registerData.sections.length === 0) {
      setRegisterError('Please select at least one section');
      setIsLoading(false);
      return;
    }

    try {
      // Try Supabase registration first
      const { data, error } = await supabase.auth.signUp({
        email: registerData.email,
        password: registerData.password,
        options: {
          data: {
            name: registerData.name,
            role: 'teacher',
            subject: 'GMRC/ESP',
            grades: registerData.grades,
            sections: registerData.sections
          }
        }
      });

      if (error) {
        // Fallback to local registration if Supabase fails
        // Create new teacher
        const newTeacher = {
          id: systemData.teachers.length + 1,
          name: registerData.name,
          email: registerData.email,
          password: registerData.password,
          role: 'teacher',
          subject: 'GMRC/ESP',
          grades: registerData.grades,
          sections: registerData.sections,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        };

        // Update classes with new teacher assignments
        const updatedClasses = systemData.classes.map(cls => {
          if (registerData.grades.includes(cls.grade) && registerData.sections.includes(cls.section)) {
            return { ...cls, teacherId: newTeacher.id };
          }
          return cls;
        });

        // Create any missing classes for the selected grades and sections
        registerData.grades.forEach(grade => {
          registerData.sections.forEach(section => {
            const classExists = updatedClasses.some(cls => 
              cls.grade === grade && cls.section === section
            );
            if (!classExists) {
              updatedClasses.push({
                id: updatedClasses.length + 1,
                grade: grade,
                section: section,
                teacherId: newTeacher.id,
                subject: 'GMRC/ESP'
              });
            }
          });
        });

        // Update system data
        const updatedTeachers = [...systemData.teachers, newTeacher];
        const updatedSystemData = { 
          ...systemData, 
          teachers: updatedTeachers, 
          classes: updatedClasses 
        };
        
        setSystemData(updatedSystemData);
        localStorage.setItem('vns_system_data', JSON.stringify(updatedSystemData));
      } else {
        // Supabase registration successful
        console.log('Registration successful with Supabase:', data);
      }

      // Reset form and show success message
      setRegisterData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'teacher',
        subject: 'GMRC/ESP',
        grades: [],
        sections: []
      });
      
      setRegisterError('');
      
      // Show success message and redirect to login
      alert('Registration successful! Please login with your credentials.');
      setShowRegister(false);
    } catch (error) {
      console.error('Registration error:', error);
      setRegisterError('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    if (forgotPasswordEmail) {
      try {
        // Try Supabase password reset
        const { error } = await supabase.auth.resetPasswordForEmail(forgotPasswordEmail);
        
        if (error) {
          // Fallback to local password reset
          const teacherExists = systemData.teachers.some(t => t.email === forgotPasswordEmail);
          
          if (teacherExists) {
            alert(`Password reset instructions have been sent to ${forgotPasswordEmail}`);
            setShowForgotPassword(false);
            setForgotPasswordEmail('');
          } else {
            setRegisterError('No account found with this email address');
          }
        } else {
          alert(`Password reset instructions have been sent to ${forgotPasswordEmail}`);
          setShowForgotPassword(false);
          setForgotPasswordEmail('');
        }
      } catch (error) {
        console.error('Password reset error:', error);
        setRegisterError('Password reset failed. Please try again.');
      }
    }
    setIsLoading(false);
  };

  const handlePasswordChange = (password) => {
    setRegisterData(prev => ({ ...prev, password }));
    setPasswordStrength(checkPasswordStrength(password));
  };

  const getPasswordStrengthColor = () => {
    switch (passwordStrength) {
      case 'Weak': return 'text-red-500';
      case 'Medium': return 'text-yellow-500';
      case 'Strong': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  const getAvailableSectionsForSelectedGrades = () => {
    return availableSections;
  };

  // Check if a section is assigned to show info (but don't restrict selection)
  const getSectionAssignmentInfo = (grade, section) => {
    const classInfo = systemData.classes.find(cls => 
      cls.grade === grade && cls.section === section && cls.teacherId !== null
    );
    
    if (classInfo) {
      const assignedTeacher = systemData.teachers.find(t => t.id === classInfo.teacherId);
      return assignedTeacher ? `Currently assigned to ${assignedTeacher.name}` : 'Currently assigned';
    }
    
    return 'Available';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EAF2FD] via-[#F0F7FF] to-[#E8F4FD] flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 w-full max-w-md border border-[#E0E0E0]/50">
        {!showForgotPassword && !showRegister ? (
          <>
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                <span className="text-2xl text-white">📚</span>
              </div>
              <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] bg-clip-text text-transparent">
                VN GMRC/ESP System
              </h1>
              <p className="text-[#4F4F4F]">Values Education Monitoring Platform</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333] placeholder-[#4F4F4F] shadow-sm"
                  placeholder="teacher@vnschool.edu"
                  value={credentials.email}
                  onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent transition-all bg-white text-[#333333] placeholder-[#4F4F4F] shadow-sm"
                  placeholder="Enter your password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 text-[#2F80ED] focus:ring-[#2F80ED] border-[#E0E0E0] rounded"
                  />
                  <span className="text-sm text-[#4F4F4F]">Remember me</span>
                </label>
                
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-[#2F80ED] hover:text-[#2563EB] text-sm font-semibold transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              {authFailed && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-pulse">
                  <div className="flex items-center space-x-2">
                    <span className="text-red-500">⚠</span>
                    <p className="text-red-700 text-sm font-medium">
                      Invalid email or password. Please try again.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing In...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>

              <div className="text-center pt-4 border-t border-[#E0E0E0]">
                <p className="text-[#4F4F4F] text-sm">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setShowRegister(true)}
                    className="text-[#A259FF] hover:text-[#8B46FF] font-semibold transition-colors"
                  >
                    Register here
                  </button>
                </p>
              </div>

              {/* Demo Accounts */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-blue-800 mb-2">Demo Accounts:</h4>
                <div className="text-xs text-blue-700 space-y-1">
                  <p><strong>Teacher 1 (Grade 5-A):</strong> teacher1@vnschool.edu / Password123!</p>
                  <p><strong>Teacher 2 (Grade 6-B):</strong> teacher2@vnschool.edu / Password123!</p>
                </div>
              </div>
            </form>
          </>
        ) : showForgotPassword ? (
          <div>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-[#A259FF] to-[#A259FF] rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                <span className="text-2xl text-white">🔒</span>
              </div>
              <h2 className="text-2xl font-bold text-[#333333] mb-2">
                Reset Password
              </h2>
              <p className="text-[#4F4F4F]">Enter your email to receive reset instructions</p>
            </div>

            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#A259FF] focus:border-transparent bg-white text-[#333333] placeholder-[#4F4F4F] shadow-sm"
                  placeholder="Enter your registered email"
                  value={forgotPasswordEmail}
                  onChange={(e) => setForgotPasswordEmail(e.target.value)}
                />
              </div>

              {registerError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-700 text-sm font-medium">
                    {registerError}
                  </p>
                </div>
              )}

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setRegisterError('');
                  }}
                  className="flex-1 bg-[#4F4F4F] hover:bg-[#333333] text-white py-3 rounded-xl font-semibold transition-all duration-200 shadow-sm"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-[#A259FF] to-[#A259FF] hover:from-[#8B46FF] hover:to-[#8B46FF] text-white py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-[#4CAF50] to-[#45a049] rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                <span className="text-2xl text-white">👨‍🏫</span>
              </div>
              <h2 className="text-2xl font-bold text-[#333333] mb-2">
                Teacher Registration
              </h2>
              <p className="text-[#4F4F4F]">Join our GMRC/ESP monitoring system</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent bg-white text-[#333333] placeholder-[#4F4F4F] shadow-sm"
                  placeholder="Enter your full name"
                  value={registerData.name}
                  onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent bg-white text-[#333333] placeholder-[#4F4F4F] shadow-sm"
                  placeholder="teacher@vnschool.edu"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                />
              </div>

              {/* Grade Selection */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Select Grade Level(s)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {availableGrades.map(grade => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => handleGradeSelection(grade)}
                      className={`py-2 px-3 rounded-lg border transition-all ${
                        registerData.grades.includes(grade)
                          ? 'bg-blue-500 text-white border-blue-500'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      Grade {grade}
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Selection */}
              {registerData.grades.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Select Section(s) for Grade {registerData.grades.join(', ')}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {getAvailableSectionsForSelectedGrades().map(section => {
                      const assignmentInfo = getSectionAssignmentInfo(registerData.grades[0], section);
                      const isSelected = registerData.sections.includes(section);
                      
                      return (
                        <button
                          key={section}
                          type="button"
                          onClick={() => handleSectionSelection(section)}
                          className={`py-2 px-3 rounded-lg border transition-all ${
                            isSelected
                              ? 'bg-green-500 text-white border-green-500'
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          Section {section}
                          <span className={`text-xs block mt-1 ${
                            isSelected ? 'text-white' : 
                            assignmentInfo.includes('assigned') ? 'text-orange-500' : 'text-green-500'
                          }`}>
                            {assignmentInfo}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Selected: {registerData.sections.map(s => `Section ${s}`).join(', ')}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent bg-white text-[#333333] placeholder-[#4F4F4F] shadow-sm"
                  placeholder="Minimum 8 characters"
                  value={registerData.password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                />
                {passwordStrength && (
                  <div className="flex items-center space-x-2 mt-2">
                    <div className={`text-xs font-semibold ${getPasswordStrengthColor()}`}>
                      Strength: {passwordStrength}
                    </div>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${
                          passwordStrength === 'Weak' ? 'bg-red-500 w-1/3' :
                          passwordStrength === 'Medium' ? 'bg-yellow-500 w-2/3' :
                          'bg-green-500 w-full'
                        }`}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent bg-white text-[#333333] placeholder-[#4F4F4F] shadow-sm"
                  placeholder="Confirm your password"
                  value={registerData.confirmPassword}
                  onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
                />
              </div>

              {registerError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-pulse">
                  <div className="flex items-center space-x-2">
                    <span className="text-red-500">⚠</span>
                    <p className="text-red-700 text-sm font-medium">
                      {registerError}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowRegister(false);
                    setRegisterError('');
                  }}
                  className="flex-1 bg-[#4F4F4F] hover:bg-[#333333] text-white py-3 rounded-xl font-semibold transition-all duration-200 shadow-sm"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-[#4CAF50] to-[#45a049] hover:from-[#45a049] hover:to-[#3d8b40] text-white py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Registering...
                    </>
                  ) : (
                    'Register'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;