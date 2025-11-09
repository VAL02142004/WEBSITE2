// contexts/PreferencesContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../src/service/supabase';

const PreferencesContext = createContext();

export const usePreferences = () => {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
};

export const PreferencesProvider = ({ children }) => {
  const [preferences, setPreferences] = useState({
    theme: 'light',
    language: 'english',
    fontSize: 'medium',
    autoSave: true,
    showTutorial: false,
    dataSharing: false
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

  const [loading, setLoading] = useState(true);

  // Load preferences from Supabase
  const loadPreferences = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Load preferences
      const { data: preferencesData } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (preferencesData) {
        setPreferences({
          theme: preferencesData.theme || 'light',
          language: preferencesData.language || 'english',
          fontSize: preferencesData.font_size || 'medium',
          autoSave: preferencesData.auto_save !== undefined ? preferencesData.auto_save : true,
          showTutorial: preferencesData.show_tutorial !== undefined ? preferencesData.show_tutorial : false,
          dataSharing: preferencesData.data_sharing !== undefined ? preferencesData.data_sharing : false
        });
      }

      // Load notifications
      const { data: notificationsData } = await supabase
        .from('user_notifications')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (notificationsData) {
        setNotifications({
          email: notificationsData.email !== undefined ? notificationsData.email : true,
          sms: notificationsData.sms !== undefined ? notificationsData.sms : false,
          progress: notificationsData.progress !== undefined ? notificationsData.progress : true,
          reports: notificationsData.reports !== undefined ? notificationsData.reports : true,
          system: notificationsData.system !== undefined ? notificationsData.system : false,
          announcements: notificationsData.announcements !== undefined ? notificationsData.announcements : true,
          parent_notifications: notificationsData.parent_notifications !== undefined ? notificationsData.parent_notifications : true,
          behavior_updates: notificationsData.behavior_updates !== undefined ? notificationsData.behavior_updates : true
        });
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  // Update preference in database and state
  const updatePreference = async (key, value) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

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

      setPreferences(prev => ({ ...prev, [key]: value }));
      
      // Apply theme immediately
      if (key === 'theme') {
        applyTheme(value);
      }
      
      // Apply language immediately
      if (key === 'language') {
        applyLanguage(value);
      }
      
      // Apply font size immediately
      if (key === 'fontSize') {
        applyFontSize(value);
      }
    } catch (error) {
      console.error('Error updating preference:', error);
      throw error;
    }
  };

  // Update notification in database and state
  const updateNotification = async (key, value) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('user_notifications')
        .upsert({
          user_id: user.id,
          [key]: value,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      setNotifications(prev => ({ ...prev, [key]: value }));
    } catch (error) {
      console.error('Error updating notification:', error);
      throw error;
    }
  };

  // Apply theme to document
  const applyTheme = (theme) => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else if (theme === 'auto') {
      // Auto theme based on system preference
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  };

  // Apply language
  const applyLanguage = (language) => {
    // Store language preference for future use
    localStorage.setItem('preferred-language', language);
    // You can trigger language change events here if needed
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: language }));
  };

  // Apply font size
  const applyFontSize = (fontSize) => {
    const root = document.documentElement;
    const sizes = {
      small: '14px',
      medium: '16px',
      large: '18px',
      'x-large': '20px'
    };
    root.style.fontSize = sizes[fontSize] || '16px';
    localStorage.setItem('preferred-font-size', fontSize);
  };

  // Initialize preferences on mount
  useEffect(() => {
    loadPreferences();
  }, []);

  // Apply preferences when they change
  useEffect(() => {
    if (!loading) {
      applyTheme(preferences.theme);
      applyLanguage(preferences.language);
      applyFontSize(preferences.fontSize);
    }
  }, [preferences, loading]);

  // Auto-save functionality
  useEffect(() => {
    if (preferences.autoSave) {
      const handleBeforeUnload = () => {
        // Auto-save logic can be implemented here
        console.log('Auto-saving progress...');
      };
      
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [preferences.autoSave]);

  // Tutorial functionality
  useEffect(() => {
    if (preferences.showTutorial) {
      // Show tutorials logic can be implemented here
      console.log('Tutorials enabled');
    }
  }, [preferences.showTutorial]);

  // Data sharing functionality
  useEffect(() => {
    if (preferences.dataSharing) {
      // Anonymous data sharing logic can be implemented here
      console.log('Anonymous data sharing enabled');
    }
  }, [preferences.dataSharing]);

  const value = {
    preferences,
    notifications,
    loading,
    updatePreference,
    updateNotification,
    loadPreferences
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
};

export default PreferencesContext;