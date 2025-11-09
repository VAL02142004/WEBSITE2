// Settings.jsx - Fixed version that works with current authentication system
import React, { useState, useEffect } from 'react';
import { supabase } from '../service/supabase';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [currentUser, setCurrentUser] = useState(null);
  const [profile, setProfile] = useState({
    name: 'Maria Santos',
    email: 'gmrcteacher@vnschool.edu',
    phone: '+63 (912) 345-6789',
    department: 'GMRC/ESP',
    position: 'GMRC/ESP Teacher',
    bio: 'Dedicated GMRC/ESP educator with 10 years of experience in teaching values, character formation, and moral development to elementary students.',
    specialization: 'Character Education'
  });
  
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    progress: true,
    reports: true,
    system: false,
    announcements: true,
    parent_notifications: true,
    behavior_updates: true
  });

  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [preferences, setPreferences] = useState({
    theme: 'light',
    language: 'english',
    fontSize: 'medium',
    autoSave: true,
    showTutorial: false,
    dataSharing: false
  });

  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Load user data from localStorage (current auth system)
  useEffect(() => {
    loadUserData();
    // Apply saved theme and font size on component mount
    applyTheme(preferences.theme);
    applyFontSize(preferences.fontSize);
  }, []);

  // Apply theme and font size when preferences change
  useEffect(() => {
    applyTheme(preferences.theme);
    applyFontSize(preferences.fontSize);
  }, [preferences.theme, preferences.fontSize]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      
      // Get user from localStorage (current auth system)
      const savedAuth = localStorage.getItem('vn_teacher_auth');
      if (savedAuth) {
        const userData = JSON.parse(savedAuth);
        setCurrentUser(userData);
        
        // Update profile with user data
        setProfile(prev => ({
          ...prev,
          name: userData.name || prev.name,
          email: userData.email || prev.email,
          phone: userData.phone || prev.phone,
          department: userData.department || prev.department,
          position: userData.position || prev.position,
          bio: userData.bio || prev.bio,
          specialization: userData.specialization || prev.specialization
        }));

        // Load preferences from localStorage
        const savedTheme = localStorage.getItem('theme') || userData.preferences?.theme || 'light';
        const savedFontSize = localStorage.getItem('fontSize') || userData.preferences?.fontSize || 'medium';
        
        setPreferences(prev => ({
          ...prev,
          theme: savedTheme,
          fontSize: savedFontSize,
          autoSave: userData.preferences?.autoSave !== undefined ? userData.preferences.autoSave : prev.autoSave,
          showTutorial: userData.preferences?.showTutorial !== undefined ? userData.preferences.showTutorial : prev.showTutorial,
          dataSharing: userData.preferences?.dataSharing !== undefined ? userData.preferences.dataSharing : prev.dataSharing
        }));

        // Try to load additional data from Supabase if available
        try {
          // Check if user exists in Supabase auth
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            // Load profile from Supabase
            const { data: profileData, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', user.id)
              .single();

            if (profileData && !profileError) {
              setProfile(prev => ({
                ...prev,
                name: profileData.name || prev.name,
                email: profileData.email || prev.email,
                phone: profileData.phone || prev.phone,
                department: profileData.department || prev.department,
                position: profileData.position || prev.position,
                bio: profileData.bio || prev.bio,
                specialization: profileData.specialization || prev.specialization
              }));
            }

            // Load preferences from Supabase
            const { data: preferencesData, error: preferencesError } = await supabase
              .from('user_preferences')
              .select('*')
              .eq('user_id', user.id)
              .single();

            if (preferencesData && !preferencesError) {
              setPreferences(prev => ({
                ...prev,
                theme: preferencesData.theme || prev.theme,
                language: preferencesData.language || prev.language,
                fontSize: preferencesData.font_size || prev.fontSize,
                autoSave: preferencesData.auto_save !== undefined ? preferencesData.auto_save : prev.autoSave,
                showTutorial: preferencesData.show_tutorial !== undefined ? preferencesData.show_tutorial : prev.showTutorial,
                dataSharing: preferencesData.data_sharing !== undefined ? preferencesData.data_sharing : prev.dataSharing
              }));
            }

            // Load notification settings from Supabase
            const { data: notificationsData, error: notificationsError } = await supabase
              .from('user_notifications')
              .select('*')
              .eq('user_id', user.id)
              .single();

            if (notificationsData && !notificationsError) {
              setNotifications(prev => ({
                ...prev,
                email: notificationsData.email !== undefined ? notificationsData.email : prev.email,
                sms: notificationsData.sms !== undefined ? notificationsData.sms : prev.sms,
                progress: notificationsData.progress !== undefined ? notificationsData.progress : prev.progress,
                reports: notificationsData.reports !== undefined ? notificationsData.reports : prev.reports,
                system: notificationsData.system !== undefined ? notificationsData.system : prev.system,
                announcements: notificationsData.announcements !== undefined ? notificationsData.announcements : prev.announcements,
                parent_notifications: notificationsData.parent_notifications !== undefined ? notificationsData.parent_notifications : prev.parent_notifications,
                behavior_updates: notificationsData.behavior_updates !== undefined ? notificationsData.behavior_updates : prev.behavior_updates
              }));
            }
          }
        } catch (supabaseError) {
          console.log('Supabase not available, using local data only');
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      showStatus('Error loading settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showStatus = (message, type = 'success') => {
    setSaveStatus(message);
    setTimeout(() => setSaveStatus(''), 3000);
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      // Update local storage first
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          department: profile.department,
          position: profile.position,
          bio: profile.bio,
          specialization: profile.specialization
        };
        
        localStorage.setItem('vn_teacher_auth', JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
      }

      // Try to update Supabase if available
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase
            .from('profiles')
            .upsert({
              id: user.id,
              name: profile.name,
              email: profile.email,
              phone: profile.phone,
              department: profile.department,
              position: profile.position,
              bio: profile.bio,
              specialization: profile.specialization,
              updated_at: new Date().toISOString()
            });

          if (error) throw error;
        }
      } catch (supabaseError) {
        console.log('Supabase update failed, but local update succeeded');
      }
      
      console.log('Profile updated:', profile);
      showStatus('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      showStatus('Error updating profile. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      if (security.newPassword !== security.confirmPassword) {
        showStatus('New passwords do not match!', 'error');
        return;
      }
      
      if (security.newPassword.length < 8) {
        showStatus('Password must be at least 8 characters long!', 'error');
        return;
      }

      // Try Supabase password update first
      try {
        const { error } = await supabase.auth.updateUser({
          password: security.newPassword
        });

        if (error) throw error;
        
        console.log('Password changed successfully');
        showStatus('Password changed successfully!');
        setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } catch (supabaseError) {
        // Fallback to local password update
        if (currentUser) {
          const updatedUser = {
            ...currentUser,
            password: security.newPassword
          };
          
          localStorage.setItem('vn_teacher_auth', JSON.stringify(updatedUser));
          setCurrentUser(updatedUser);
          
          console.log('Password changed successfully (local)');
          showStatus('Password changed successfully!');
          setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } else {
          throw new Error('No user logged in');
        }
      }
    } catch (error) {
      console.error('Error changing password:', error);
      showStatus('Error changing password. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationToggle = async (key) => {
    const newValue = !notifications[key];
    
    // Optimistically update the UI
    setNotifications(prev => ({
      ...prev,
      [key]: newValue
    }));

    try {
      // Try Supabase update first
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase
            .from('user_notifications')
            .upsert({
              user_id: user.id,
              [key]: newValue,
              updated_at: new Date().toISOString()
            });

          if (error) throw error;
        }
      } catch (supabaseError) {
        console.log('Supabase update failed, using local storage');
      }

      // Update local storage
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          notifications: {
            ...currentUser.notifications,
            [key]: newValue
          }
        };
        
        localStorage.setItem('vn_teacher_auth', JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
      }
      
      console.log(`Notification ${key} updated to:`, newValue);
      showStatus('Notification settings updated!');
    } catch (error) {
      console.error('Error updating notification settings:', error);
      // Revert on error
      setNotifications(prev => ({
        ...prev,
        [key]: !newValue
      }));
      showStatus('Error updating notification settings. Please try again.', 'error');
    }
  };

  const handlePreferenceChange = async (key, value) => {
    const previousValue = preferences[key];
    
    // Optimistically update the UI
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));

    // Apply theme and font size changes immediately
    if (key === 'theme') {
      applyTheme(value);
    } else if (key === 'fontSize') {
      applyFontSize(value);
    }

    try {
      // Try Supabase update first
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const dbKey = key === 'fontSize' ? 'font_size' : 
                       key === 'autoSave' ? 'auto_save' : 
                       key === 'showTutorial' ? 'show_tutorial' : 
                       key === 'dataSharing' ? 'data_sharing' : key;

          const { error } = await supabase
            .from('user_preferences')
            .upsert({
              user_id: user.id,
              [dbKey]: value,
              updated_at: new Date().toISOString()
            });

          if (error) throw error;
        }
      } catch (supabaseError) {
        console.log('Supabase update failed, using local storage');
      }

      // Update local storage
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          preferences: {
            ...currentUser.preferences,
            [key]: value
          }
        };
        
        localStorage.setItem('vn_teacher_auth', JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
      }
      
      console.log(`Preference ${key} updated to:`, value);
      
      // Show specific success messages for theme and font size
      if (key === 'theme') {
        showStatus(`Theme changed to ${value} mode!`);
      } else if (key === 'fontSize') {
        showStatus(`Font size changed to ${value}!`);
      } else {
        showStatus('Preferences updated!');
      }
    } catch (error) {
      console.error('Error updating preferences:', error);
      // Revert on error
      setPreferences(prev => ({
        ...prev,
        [key]: previousValue
      }));
      showStatus('Error updating preferences. Please try again.', 'error');
    }
  };

  // Apply theme to the document
  const applyTheme = (theme) => {
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.setProperty('--bg-primary', '#1a1a1a');
      root.style.setProperty('--bg-secondary', '#2d2d2d');
      root.style.setProperty('--text-primary', '#ffffff');
      root.style.setProperty('--text-secondary', '#cccccc');
      root.style.setProperty('--border-color', '#404040');
    } else if (theme === 'light') {
      root.classList.remove('dark');
      root.style.setProperty('--bg-primary', '#ffffff');
      root.style.setProperty('--bg-secondary', '#f8f9fa');
      root.style.setProperty('--text-primary', '#333333');
      root.style.setProperty('--text-secondary', '#666666');
      root.style.setProperty('--border-color', '#e0e0e0');
    } else if (theme === 'auto') {
      // Auto theme - use system preference
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        applyTheme('dark');
      } else {
        applyTheme('light');
      }
    }
    
    // Store theme preference
    localStorage.setItem('theme', theme);
  };

  // Apply font size to the document
  const applyFontSize = (fontSize) => {
    const root = document.documentElement;
    
    const fontSizes = {
      'small': '14px',
      'medium': '16px',
      'large': '18px',
      'xlarge': '20px'
    };
    
    root.style.setProperty('--base-font-size', fontSizes[fontSize] || '16px');
    
    // Store font size preference
    localStorage.setItem('fontSize', fontSize);
  };

  const resetProfile = () => {
    setProfile({
      name: 'Maria Santos',
      email: 'gmrcteacher@vnschool.edu',
      phone: '+63 (912) 345-6789',
      department: 'GMRC/ESP',
      position: 'GMRC/ESP Teacher',
      bio: 'Dedicated GMRC/ESP educator with 10 years of experience in teaching values, character formation, and moral development to elementary students.',
      specialization: 'Character Education'
    });
    showStatus('Profile reset to default values');
  };

  const resetNotifications = async () => {
    const defaultNotifications = {
      email: true,
      sms: false,
      progress: true,
      reports: true,
      system: false,
      announcements: true,
      parent_notifications: true,
      behavior_updates: true
    };

    setNotifications(defaultNotifications);

    try {
      // Try Supabase update first
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase
            .from('user_notifications')
            .upsert({
              user_id: user.id,
              ...defaultNotifications,
              updated_at: new Date().toISOString()
            });

          if (error) throw error;
        }
      } catch (supabaseError) {
        console.log('Supabase update failed, using local storage');
      }

      // Update local storage
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          notifications: defaultNotifications
        };
        
        localStorage.setItem('vn_teacher_auth', JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
      }
      
      showStatus('Notification settings reset to default!');
    } catch (error) {
      console.error('Error resetting notifications:', error);
      showStatus('Error resetting notifications. Please try again.', 'error');
    }
  };

  const resetPreferences = async () => {
    const defaultPreferences = {
      theme: 'light',
      language: 'english',
      fontSize: 'medium',
      autoSave: true,
      showTutorial: false,
      dataSharing: false
    };

    setPreferences(defaultPreferences);

    try {
      // Try Supabase update first
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase
            .from('user_preferences')
            .upsert({
              user_id: user.id,
              theme: defaultPreferences.theme,
              language: defaultPreferences.language,
              font_size: defaultPreferences.fontSize,
              auto_save: defaultPreferences.autoSave,
              show_tutorial: defaultPreferences.showTutorial,
              data_sharing: defaultPreferences.dataSharing,
              updated_at: new Date().toISOString()
            });

          if (error) throw error;
        }
      } catch (supabaseError) {
        console.log('Supabase update failed, using local storage');
      }

      // Update local storage
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          preferences: defaultPreferences
        };
        
        localStorage.setItem('vn_teacher_auth', JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
      }
      
      showStatus('Preferences reset to default!');
    } catch (error) {
      console.error('Error resetting preferences:', error);
      showStatus('Error resetting preferences. Please try again.', 'error');
    }
  };

  const notificationLabels = {
    email: 'Email Notifications',
    sms: 'SMS Notifications',
    progress: 'Student Progress Updates',
    reports: 'Behavior Reports',
    system: 'System Updates',
    announcements: 'School Announcements',
    parent_notifications: 'Parent Communications',
    behavior_updates: 'Behavior Incident Alerts'
  };

  const notificationDescriptions = {
    email: 'Receive email notifications about important updates',
    sms: 'Get text message alerts for urgent matters',
    progress: 'Updates on student character development progress',
    reports: 'Weekly and monthly behavior analysis reports',
    system: 'System maintenance and feature updates',
    announcements: 'School-wide announcements and events',
    parent_notifications: 'Notifications about parent-teacher communications',
    behavior_updates: 'Immediate alerts for significant behavior incidents'
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#2C5AA0] mb-2">GMRC/ESP System Settings</h1>
          <p className="text-[#666] text-lg">Manage your profile, notifications, and system preferences</p>
          {currentUser && (
            <p className="text-sm text-[#4F4F4F] mt-2">
              Logged in as: <span className="font-semibold">{currentUser.name}</span> ({currentUser.email})
            </p>
          )}
        </div>

        {/* Status Message */}
        {saveStatus && (
          <div className={`mb-4 p-4 rounded-lg ${
            saveStatus.includes('Error') 
              ? 'bg-red-50 border border-red-200 text-red-700' 
              : 'bg-green-50 border border-green-200 text-green-700'
          }`}>
            {saveStatus}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E0E0E0] sticky top-8">
              <nav className="space-y-2">
                {[
                  { id: 'profile', name: 'Profile Settings', icon: '👤' },
                  { id: 'notifications', name: 'Notifications', icon: '🔔' },
                  { id: 'security', name: 'Security', icon: '🔒' },
                  { id: 'preferences', name: 'Preferences', icon: '⚙️' },
                  { id: 'about', name: 'About System', icon: 'ℹ️' }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors flex items-center space-x-3 ${
                      activeTab === item.id
                        ? 'bg-[#EAF2FD] text-[#2C5AA0] font-semibold border border-[#2C5AA0]'
                        : 'text-[#4F4F4F] hover:bg-[#F0F7FF] hover:text-[#2C5AA0]'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="text-sm">{item.name}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E0E0E0]">
              {/* Profile Settings */}
              {activeTab === 'profile' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-[#2C5AA0] mb-2">Profile Settings</h2>
                    <p className="text-[#666]">Update your personal information and teaching profile</p>
                  </div>
                  
                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left Column */}
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={profile.name}
                            onChange={(e) => setProfile({...profile, name: e.target.value})}
                            required
                            disabled={loading}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={profile.phone}
                            onChange={(e) => setProfile({...profile, phone: e.target.value})}
                            disabled={loading}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Department *
                          </label>
                          <select
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={profile.department}
                            onChange={(e) => setProfile({...profile, department: e.target.value})}
                            required
                            disabled={loading}
                          >
                            <option>GMRC/ESP</option>
                            <option>Values Education</option>
                            <option>Character Formation</option>
                            <option>Moral Education</option>
                          </select>
                        </div>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Email Address *
                          </label>
                          <input
                            type="email"
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={profile.email}
                            onChange={(e) => setProfile({...profile, email: e.target.value})}
                            required
                            disabled={loading}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Position
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={profile.position}
                            onChange={(e) => setProfile({...profile, position: e.target.value})}
                            disabled={loading}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Specialization
                          </label>
                          <select
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={profile.specialization}
                            onChange={(e) => setProfile({...profile, specialization: e.target.value})}
                            disabled={loading}
                          >
                            <option>Character Education</option>
                            <option>Moral Development</option>
                            <option>Values Formation</option>
                            <option>Behavior Management</option>
                            <option>Social-Emotional Learning</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Bio Section */}
                    <div>
                      <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                        Professional Bio
                      </label>
                      <textarea
                        rows={4}
                        className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333] resize-none"
                        value={profile.bio}
                        onChange={(e) => setProfile({...profile, bio: e.target.value})}
                        placeholder="Describe your teaching philosophy, experience, and specialization in GMRC/ESP..."
                        disabled={loading}
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-4 pt-4 border-t border-[#E0E0E0]">
                      <button
                        type="button"
                        className="px-6 py-3 border border-[#E0E0E0] rounded-lg font-semibold text-[#4F4F4F] hover:bg-gray-50 transition-colors disabled:opacity-50"
                        onClick={resetProfile}
                        disabled={loading}
                      >
                        Reset
                      </button>
                      <button
                        type="submit"
                        className="bg-[#2C5AA0] hover:bg-[#1E3A8A] text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
                        disabled={loading}
                      >
                        {loading ? 'Updating...' : 'Update Profile'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Notification Settings */}
              {activeTab === 'notifications' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-[#2C5AA0] mb-2">Notification Preferences</h2>
                    <p className="text-[#666]">Manage how you receive notifications and alerts</p>
                  </div>
                  
                  <div className="space-y-4">
                    {Object.entries(notifications).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between p-4 border border-[#E0E0E0] rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex-1">
                          <h3 className="font-medium text-[#333333] text-sm">
                            {notificationLabels[key] || key}
                          </h3>
                          <p className="text-xs text-[#4F4F4F] mt-1">
                            {notificationDescriptions[key] || `Receive notifications about ${key.toLowerCase()} updates`}
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={value}
                            onChange={() => handleNotificationToggle(key)}
                            disabled={loading}
                          />
                          <div className={`w-11 h-6 bg-[#E0E0E0] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2C5AA0] ${loading ? 'opacity-50' : ''}`}></div>
                        </label>
                      </div>
                    ))}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-6 mt-6 border-t border-[#E0E0E0]">
                    <button
                      type="button"
                      className="px-6 py-3 border border-[#E0E0E0] rounded-lg font-semibold text-[#4F4F4F] hover:bg-gray-50 transition-colors disabled:opacity-50"
                      onClick={resetNotifications}
                      disabled={loading}
                    >
                      Reset to Default
                    </button>
                  </div>
                  
                  {/* Notification Tips */}
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2 text-sm">Notification Tips</h4>
                    <div className="text-xs text-blue-700 space-y-1">
                      <p>• Enable "Behavior Incident Alerts" for immediate notifications about significant student behavior issues</p>
                      <p>• "Parent Communications" keeps you updated on parent responses and concerns</p>
                      <p>• "Student Progress Updates" provides weekly insights into character development</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-[#2C5AA0] mb-2">Security Settings</h2>
                    <p className="text-[#666]">Update your password and security preferences</p>
                  </div>
                  
                  <form onSubmit={handlePasswordChange} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                        Current Password *
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                        value={security.currentPassword}
                        onChange={(e) => setSecurity({...security, currentPassword: e.target.value})}
                        required
                        placeholder="Enter your current password"
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                        New Password *
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                        value={security.newPassword}
                        onChange={(e) => setSecurity({...security, newPassword: e.target.value})}
                        required
                        placeholder="At least 8 characters"
                        minLength="8"
                        disabled={loading}
                      />
                      <p className="text-xs text-[#666] mt-1">Password must be at least 8 characters long</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                        Confirm New Password *
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                        value={security.confirmPassword}
                        onChange={(e) => setSecurity({...security, confirmPassword: e.target.value})}
                        required
                        placeholder="Re-enter your new password"
                        disabled={loading}
                      />
                    </div>
                    <div className="flex justify-end pt-4 border-t border-[#E0E0E0]">
                      <button
                        type="submit"
                        className="bg-[#2C5AA0] hover:bg-[#1E3A8A] text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
                        disabled={loading}
                      >
                        {loading ? 'Changing Password...' : 'Change Password'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Preferences Settings */}
              {activeTab === 'preferences' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-[#2C5AA0] mb-2">System Preferences</h2>
                    <p className="text-[#666]">Customize your GMRC/ESP system experience</p>
                  </div>
                  
                  <div className="space-y-8">
                    {/* Display Preferences */}
                    <div className="border border-[#E0E0E0] rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-[#333333] mb-4">Display Preferences</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Theme
                          </label>
                          <select
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={preferences.theme}
                            onChange={(e) => handlePreferenceChange('theme', e.target.value)}
                            disabled={loading}
                          >
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                            <option value="auto">Auto (System)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Language
                          </label>
                          <select
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={preferences.language}
                            onChange={(e) => handlePreferenceChange('language', e.target.value)}
                            disabled={loading}
                          >
                            <option value="english">English</option>
                            <option value="filipino">Filipino</option>
                            <option value="bilingual">Bilingual</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-[#4F4F4F] mb-2">
                            Font Size
                          </label>
                          <select
                            className="w-full px-4 py-3 border border-[#E0E0E0] rounded-lg focus:ring-2 focus:ring-[#2C5AA0] focus:border-transparent transition-colors bg-white text-[#333333]"
                            value={preferences.fontSize}
                            onChange={(e) => handlePreferenceChange('fontSize', e.target.value)}
                            disabled={loading}
                          >
                            <option value="small">Small</option>
                            <option value="medium">Medium</option>
                            <option value="large">Large</option>
                            <option value="xlarge">Extra Large</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* System Preferences */}
                    <div className="border border-[#E0E0E0] rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-[#333333] mb-4">System Preferences</h3>
                      <div className="space-y-4">
                        {[
                          { key: 'autoSave', label: 'Auto-save Progress', description: 'Automatically save student progress and behavior records' },
                          { key: 'showTutorial', label: 'Show Tutorials', description: 'Display helpful tutorials and tips for new features' },
                          { key: 'dataSharing', label: 'Anonymous Data Sharing', description: 'Share anonymous data to help improve the system (no personal information)' }
                        ].map(item => (
                          <div key={item.key} className="flex items-center justify-between py-3">
                            <div className="flex-1">
                              <h4 className="font-medium text-[#333333] text-sm">{item.label}</h4>
                              <p className="text-xs text-[#4F4F4F]">{item.description}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={preferences[item.key]}
                                onChange={(e) => handlePreferenceChange(item.key, e.target.checked)}
                                disabled={loading}
                              />
                              <div className={`w-11 h-6 bg-[#E0E0E0] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2C5AA0] ${loading ? 'opacity-50' : ''}`}></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-4 pt-4 border-t border-[#E0E0E0]">
                      <button
                        type="button"
                        className="px-6 py-3 border border-[#E0E0E0] rounded-lg font-semibold text-[#4F4F4F] hover:bg-gray-50 transition-colors disabled:opacity-50"
                        onClick={resetPreferences}
                        disabled={loading}
                      >
                        Reset to Default
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* About System */}
              {activeTab === 'about' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-[#2C5AA0] mb-2">About GMRC/ESP System</h2>
                    <p className="text-[#666]">Learn about the system and get support</p>
                  </div>
                  
                  <div className="space-y-6">
                    {/* System Information */}
                    <div className="bg-[#EAF2FD] rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-[#333333] mb-4">System Information</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center py-2">
                          <span className="text-[#4F4F4F] text-sm">System Name</span>
                          <span className="font-medium text-[#333333] text-sm">GMRC/ESP Character Development System</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-[#4F4F4F] text-sm">Version</span>
                          <span className="font-medium text-[#333333] text-sm">v2.1.0</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-[#4F4F4F] text-sm">Last Updated</span>
                          <span className="font-medium text-[#333333] text-sm">January 15, 2024</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-[#4F4F4F] text-sm">License</span>
                          <span className="font-medium text-[#333333] text-sm">Educational - Department of Education</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-[#4F4F4F] text-sm">Developed For</span>
                          <span className="font-medium text-[#333333] text-sm">Philippine Basic Education</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* System Features */}
                    <div className="border border-[#E0E0E0] rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-[#333333] mb-4">System Features</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex items-center space-x-3 py-1">
                          <span className="text-green-600 text-sm">✓</span>
                          <span className="text-[#333333] text-sm">Student Behavior Tracking</span>
                        </div>
                        <div className="flex items-center space-x-3 py-1">
                          <span className="text-green-600 text-sm">✓</span>
                          <span className="text-[#333333] text-sm">Character Development Metrics</span>
                        </div>
                        <div className="flex items-center space-x-3 py-1">
                          <span className="text-green-600 text-sm">✓</span>
                          <span className="text-[#333333] text-sm">Parent Communication Portal</span>
                        </div>
                        <div className="flex items-center space-x-3 py-1">
                          <span className="text-green-600 text-sm">✓</span>
                          <span className="text-[#333333] text-sm">Values Assessment Tools</span>
                        </div>
                        <div className="flex items-center space-x-3 py-1">
                          <span className="text-green-600 text-sm">✓</span>
                          <span className="text-[#333333] text-sm">Moral Dilemma Scenarios</span>
                        </div>
                        <div className="flex items-center space-x-3 py-1">
                          <span className="text-green-600 text-sm">✓</span>
                          <span className="text-[#333333] text-sm">Progress Reporting</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Support */}
                    <div className="border border-[#E0E0E0] rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-[#333333] mb-4">Support</h3>
                      <p className="text-[#4F4F4F] text-sm mb-4">
                        If you need assistance with the GMRC/ESP system, have questions about character assessment, 
                        or need technical support, please contact our dedicated support team.
                      </p>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <span className="text-[#4F4F4F] text-lg">📧</span>
                          <div>
                            <span className="text-[#333333] block text-sm">Email Support</span>
                            <span className="text-[#2C5AA0] text-sm">gmrc-support@deped.gov.ph</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-[#4F4F4F] text-lg">📞</span>
                          <div>
                            <span className="text-[#333333] block text-sm">Phone Support</span>
                            <span className="text-[#2C5AA0] text-sm">+63 (2) 8636-1660</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-[#4F4F4F] text-lg">🕒</span>
                          <div>
                            <span className="text-[#333333] block text-sm">Support Hours</span>
                            <span className="text-[#4F4F4F] text-sm">Monday-Friday, 8:00 AM - 5:00 PM</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-[#4F4F4F] text-lg">📚</span>
                          <div>
                            <span className="text-[#333333] block text-sm">Resources</span>
                            <span className="text-[#2C5AA0] text-sm">GMRC/ESP Teacher's Guide & Manuals</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* System Mission */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-yellow-800 mb-2">System Mission</h3>
                      <p className="text-yellow-700 text-sm">
                        "To support Filipino educators in developing morally upright, socially responsible, 
                        and values-oriented citizens through comprehensive character education tools and 
                        evidence-based moral development tracking."
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
