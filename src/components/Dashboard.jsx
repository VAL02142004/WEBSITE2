// Dashboard.jsx
import React, { useState, useEffect } from 'react';
import StudentManagement from './StudentManagement';
import ProgressTracking from './ProgressTracking';
import ClassManagement from './ClassManagement';
import Reports from './Reports';
import Settings from './Settings';
import ScenarioManagement from './ScenarioManagement';
import EthicalLessons from './EthicalLessons';
import ScenarioReview from './ScenarioReview';
import PostScenarioReflection from './PostScenarioReflection';
import { supabase } from '../service/supabase';

// Chart components
const PieChart = ({ data, colors }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let cumulativePercent = 0;

  // If total is zero, show an empty circle
  if (total === 0) {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <circle cx="50" cy="50" r="40" fill="#f0f0f0" stroke="#e0e0e0" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="25" fill="white" />
        <text x="50" y="50" textAnchor="middle" dy="0.3em" fontSize="8" fontWeight="bold">
          0
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      {data.map((item, index) => {
        const percent = (item.value / total) * 100;
        const startPercent = cumulativePercent;
        cumulativePercent += percent;

        const startAngle = (startPercent / 100) * 360 - 90;
        const endAngle = (cumulativePercent / 100) * 360 - 90;

        const startX = 50 + 40 * Math.cos(startAngle * Math.PI / 180);
        const startY = 50 + 40 * Math.sin(startAngle * Math.PI / 180);
        const endX = 50 + 40 * Math.cos(endAngle * Math.PI / 180);
        const endY = 50 + 40 * Math.sin(endAngle * Math.PI / 180);

        const largeArcFlag = percent > 50 ? 1 : 0;

        const pathData = [
          `M 50 50`,
          `L ${startX} ${startY}`,
          `A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY}`,
          `Z`
        ].join(' ');

        return (
          <path
            key={index}
            d={pathData}
            fill={colors[index % colors.length]}
            stroke="white"
            strokeWidth="0.5"
          />
        );
      })}
      <circle cx="50" cy="50" r="25" fill="white" />
      <text x="50" y="50" textAnchor="middle" dy="0.3em" fontSize="8" fontWeight="bold">
        {total}
      </text>
    </svg>
  );
};

const BarChart = ({ data, colors }) => {
  const maxValue = Math.max(...data.map(item => item.value), 1); // Ensure at least 1 to avoid division by zero
  
  return (
    <div className="w-full h-48 flex items-end justify-between space-x-2 px-4">
      {data.map((item, index) => (
        <div key={index} className="flex flex-col items-center flex-1">
          <div
            className="w-full rounded-t transition-all duration-500 hover:opacity-80"
            style={{
              height: `${(item.value / maxValue) * 100}%`,
              backgroundColor: colors[index % colors.length],
              minHeight: item.value > 0 ? '20px' : '0px'
            }}
          />
          <div className="text-xs mt-2 text-center font-medium text-[#4F4F4F]">
            {item.label}
          </div>
          <div className="text-xs font-bold text-[#333333]">
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
};

const Dashboard = ({ user, onLogout }) => {
  const [currentView, setCurrentView] = useState('dashboard');

  // Initialize theme and font size on component mount
  useEffect(() => {
    // Apply saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);
    
    // Apply saved font size
    const savedFontSize = localStorage.getItem('fontSize') || 'medium';
    applyFontSize(savedFontSize);
  }, []);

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
  };
  const [realTimeData, setRealTimeData] = useState({
    totalStudents: 0,
    activeClasses: 0,
    averagePerformance: 0,
    pendingAssessments: 0,
    recentActivities: []
  });
  
  const [gameProgress, setGameProgress] = useState([]);
  const [gameEndings, setGameEndings] = useState([]);

  // Load real data from Supabase
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch data from Supabase
        const { data: studentsData } = await supabase
          .from('students')
          .select('*');

        const { data: classesData } = await supabase
          .from('classes')
          .select('*');

        const { data: progressData } = await supabase
          .from('student_progress')
          .select('score');

        // Fetch game progress and endings for recent activity and analytics
        const { data: gameProgressData } = await supabase
          .from('game_progress')
          .select('*')
          .order('timestamp', { ascending: false });

        const { data: gameEndingsData } = await supabase
          .from('game_endings')
          .select('*')
          .order('reached_at', { ascending: false });

        if (studentsData) {
          const totalStudents = studentsData.length;
          const activeClasses = classesData ? classesData.length : 0;
          
          // Calculate average performance from real progress data
          let averagePerformance = 0;
          if (progressData && progressData.length > 0) {
            const totalScore = progressData.reduce((sum, record) => sum + (record.score || 0), 0);
            averagePerformance = Math.round(totalScore / progressData.length);
          }

          // Combine game progress and endings for recent activity
          const recentActivities = [];
          
          // Add recent game progress entries
          if (gameProgressData && gameProgressData.length > 0) {
            gameProgressData.forEach(progress => {
              const student = studentsData.find(s => 
                String(s.id) === String(progress.user_id) || 
                s.username === progress.user_id
              );
              recentActivities.push({
                activity: student ? `${student.name} made progress in "${progress.scenario_id}"` : `Progress in "${progress.scenario_id}"`,
                time: new Date(progress.timestamp).toLocaleString(),
                icon: '🎮',
                studentName: student?.name || 'Unknown'
              });
            });
          }
          
          // Add recent game endings
          if (gameEndingsData && gameEndingsData.length > 0) {
            gameEndingsData.forEach(ending => {
              const student = studentsData.find(s => 
                String(s.id) === String(ending.user_id) || 
                s.username === ending.user_id
              );
              recentActivities.push({
                activity: student ? `${student.name} reached ${ending.ending_type} ending in "${ending.scenario_id}"` : `${ending.ending_type} ending in "${ending.scenario_id}"`,
                time: new Date(ending.reached_at).toLocaleString(),
                icon: '🏆',
                studentName: student?.name || 'Unknown'
              });
            });
          }
          
          // Sort by time and take the 5 most recent
          recentActivities.sort((a, b) => new Date(b.time) - new Date(a.time));
          const topRecentActivities = recentActivities.slice(0, 5);

          setRealTimeData(prev => ({
            ...prev,
            totalStudents,
            activeClasses,
            averagePerformance,
            pendingAssessments: 0, // Will be calculated based on real data
            recentActivities: topRecentActivities
          }));
        }
        
        // Store game data for analytics
        setGameProgress(gameProgressData || []);
        setGameEndings(gameEndingsData || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    fetchDashboardData();
  }, []);

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'scenarios', label: 'Scenarios', icon: '🎭' },
    { id: 'ethical-lessons', label: 'Ethical Lessons', icon: '📚' },
    { id: 'scenario-review', label: 'Scenario Review', icon: '🔄' },
    { id: 'reflections', label: 'Reflections', icon: '💭' },
    { id: 'students', label: 'Students', icon: '👨‍🎓' },
    { id: 'progress', label: 'Progress', icon: '📈' },
    { id: 'classes', label: 'Classes', icon: '🏫' },
    { id: 'reports', label: 'Reports', icon: '📋' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  const performanceData = [
    { label: 'Beginner', value: 45 },
    { label: 'Intermediate', value: 30 },
    { label: 'Advanced', value: 25 }
  ];

  const valueDistribution = [
    { label: 'Empathy', value: 35 },
    { label: 'Respect', value: 25 },
    { label: 'Honesty', value: 20 },
    { label: 'Responsibility', value: 20 }
  ];

  const chartColors = ['#2F80ED', '#56CCF2', '#27AE60', '#F2C94C', '#EB5757'];

  // Get analytics for recent scenarios
  const getRecentScenarioAnalytics = () => {
    if (!gameProgress || gameProgress.length === 0 && (!gameEndings || gameEndings.length === 0)) {
      return [];
    }

    // Get all unique scenario titles with their most recent activity time
    const scenariosWithTime = [];
    const scenarioSet = new Set();
    
    gameProgress.forEach(progress => {
      if (progress && progress.scenario_id) {
        scenarioSet.add(progress.scenario_id);
      }
    });
    gameEndings.forEach(ending => {
      if (ending && ending.scenario_id) {
        scenarioSet.add(ending.scenario_id);
      }
    });

    // Find the most recent activity time for each scenario
    scenarioSet.forEach(scenarioTitle => {
      const scenarioEndings = gameEndings.filter(e => e && e.scenario_id === scenarioTitle);
      const scenarioProgress = gameProgress.filter(p => p && p.scenario_id === scenarioTitle);
      
      let mostRecentTime = null;
      
      scenarioEndings.forEach(ending => {
        const endingTime = new Date(ending.reached_at);
        if (!mostRecentTime || endingTime > mostRecentTime) {
          mostRecentTime = endingTime;
        }
      });
      
      scenarioProgress.forEach(progress => {
        const progressTime = new Date(progress.timestamp);
        if (!mostRecentTime || progressTime > mostRecentTime) {
          mostRecentTime = progressTime;
        }
      });
      
      if (mostRecentTime) {
        scenariosWithTime.push({ title: scenarioTitle, mostRecentTime });
      }
    });

    // Sort by most recent and take top 4
    scenariosWithTime.sort((a, b) => b.mostRecentTime - a.mostRecentTime);
    const topScenarios = scenariosWithTime.slice(0, 4);

    // Calculate analytics for each scenario
    return topScenarios.map(({ title, mostRecentTime }) => {
      const scenarioEndings = gameEndings.filter(e => e && e.scenario_id === title);
      const scenarioProgress = gameProgress.filter(p => p && p.scenario_id === title);

      // Get unique students
      const uniqueStudents = new Set();
      scenarioProgress.forEach(progress => {
        if (progress.user_id) uniqueStudents.add(progress.user_id);
      });
      scenarioEndings.forEach(ending => {
        if (ending.user_id) uniqueStudents.add(ending.user_id);
      });

      // Calculate endings distribution
      const endingsByType = {};
      scenarioEndings.forEach(ending => {
        const type = ending.ending_type;
        endingsByType[type] = (endingsByType[type] || 0) + 1;
      });

      // Calculate average moral score
      const avgMoralScore = scenarioEndings.length > 0
        ? (scenarioEndings.reduce((sum, e) => sum + (e.moral_score || 0), 0) / scenarioEndings.length).toFixed(1)
        : 0;

      // Calculate total replays
      const scenarioStarts = scenarioProgress.filter(p => p.choice_text === "scenario_start");
      const totalReplays = Math.max(0, scenarioStarts.length - 1);

      return {
        scenarioTitle: title,
        totalStudents: uniqueStudents.size,
        totalEndings: scenarioEndings.length,
        totalReplays,
        endingsByType,
        avgMoralScore
      };
    });
  };

  const getEndingColor = (endingType) => {
    const colors = {
      good: 'bg-green-100 text-green-800 border-green-300',
      bad: 'bg-red-100 text-red-800 border-red-300',
      neutral: 'bg-yellow-100 text-yellow-800 border-yellow-300'
    };
    
    if (endingType.includes('good')) return colors.good;
    if (endingType.includes('bad')) return colors.bad;
    if (endingType.includes('neutral')) return colors.neutral;
    
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const renderCurrentView = () => {
    try {
      switch (currentView) {
        case 'dashboard':
          return (
            <div className="p-8">
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-[#333333] mb-2">
                  Welcome back, {user?.email || 'Teacher'}! 👋
                </h1>
                <p className="text-[#4F4F4F]">
                  Here's what's happening with your GMRC/ESP classes today.
                </p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-[#333333]">Total Students</h3>
                      <p className="text-3xl font-bold text-[#2F80ED] mt-2">{realTimeData.totalStudents}</p>
                    </div>
                    <div className="text-3xl">👨‍🎓</div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-[#333333]">Active Classes</h3>
                      <p className="text-3xl font-bold text-[#27AE60] mt-2">{realTimeData.activeClasses}</p>
                    </div>
                    <div className="text-3xl">🏫</div>
                  </div>
                </div>
              </div>

              {/* Recent Scenario Analytics */}
              {(() => {
                const scenariosData = getRecentScenarioAnalytics();
                return scenariosData && scenariosData.length > 0 ? (
                  <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 mb-8">
                    <h3 className="text-lg font-bold text-[#333333] mb-4">Recent Scenario Analytics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {scenariosData.map((scenarioData, idx) => (
                        <div key={idx} className="bg-gradient-to-br from-[#F8F9FA] to-white rounded-lg border border-gray-200 p-4">
                          <h4 className="text-sm font-semibold text-[#333333] mb-3 truncate" title={scenarioData.scenarioTitle}>
                            "{scenarioData.scenarioTitle}"
                          </h4>
                          <div className="space-y-2 mb-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-600">👥 Students</span>
                              <span className="font-bold text-gray-800">{scenarioData.totalStudents}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-600">🎯 Endings Achieved</span>
                              <span className="font-bold text-gray-800">{scenarioData.totalEndings}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-600">⭐ Avg Score</span>
                              <span className="font-bold text-gray-800">{scenarioData.avgMoralScore}</span>
                            </div>
                          </div>
                          {Object.keys(scenarioData.endingsByType).length > 0 && (
                            <div className="space-y-1">
                              <div className="text-xs font-semibold text-gray-700 mb-1">Endings</div>
                              {Object.entries(scenarioData.endingsByType).slice(0, 2).map(([endingType, count]) => (
                                <div key={endingType} className={`text-xs flex items-center justify-between p-1 rounded ${getEndingColor(endingType)}`}>
                                  <span className="font-medium">{endingType.charAt(0).toUpperCase() + endingType.slice(1)}</span>
                                  <span className="font-bold">{count}</span>
                                </div>
                              ))}
                              {Object.keys(scenarioData.endingsByType).length > 2 && (
                                <div className="text-xs text-gray-500 text-center">
                                  +{Object.keys(scenarioData.endingsByType).length - 2} more
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null;
              })()}

              {/* Recent Activity */}
              <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
                <h3 className="text-xl font-bold text-[#333333] mb-6">Recent Activity</h3>
                <div className="space-y-4">
                  {realTimeData.recentActivities.length > 0 ? (
                    realTimeData.recentActivities.map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-[#F8F9FF] to-[#F0F7FF] rounded-xl">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] rounded-full flex items-center justify-center text-white text-sm">
                            {activity.icon || '📝'}
                          </div>
                          <span className="text-[#4F4F4F] font-medium">{activity.activity}</span>
                        </div>
                        <span className="text-[#828282] text-sm">{activity.time}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-[#4F4F4F]">
                      No recent activities to display
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        case 'scenarios':
          return <ScenarioManagement />;
        case 'ethical-lessons':
          return <EthicalLessons />;
        case 'scenario-review':
          return <ScenarioReview />;
        case 'reflections':
          return <PostScenarioReflection />;
        case 'students':
          return <StudentManagement />;
        case 'progress':
          return <ProgressTracking />;
        case 'classes':
          return <ClassManagement />;
        case 'reports':
          return <Reports />;
        case 'settings':
          return <Settings />;
        default:
          return (
            <div className="p-8">
              <h1 className="text-3xl font-bold text-[#333333]">Page Not Found</h1>
            </div>
          );
      }
    } catch (error) {
      console.error('Error rendering component:', error);
      return (
        <div className="p-8">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <h2 className="text-xl font-bold text-red-800 mb-2">Component Error</h2>
            <p className="text-red-700 mb-4">
              An error occurred while rendering the {currentView} component.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8F9FF] via-[#F0F7FF] to-[#EAF2FD]">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-xl border-r border-[#E0E0E0]/50">
        {/* Logo */}
        <div className="p-6 border-b border-[#E0E0E0]/50">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] bg-clip-text text-transparent">
            GMRC/ESP Pro
          </h1>
          <p className="text-sm text-[#4F4F4F] mt-1">Teacher Dashboard</p>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                currentView === item.id
                  ? 'bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] text-white shadow-lg'
                  : 'text-[#4F4F4F] hover:bg-[#F8F9FF]'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-semibold">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User Profile */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#E0E0E0]/50 bg-white">
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#F8F9FF]">
            <div className="w-10 h-10 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] rounded-full flex items-center justify-center text-white font-semibold">
              {user?.email?.charAt(0).toUpperCase() || 'T'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#333333] truncate">
                {user?.email || 'Teacher'}
              </p>
              <p className="text-xs text-[#4F4F4F]">Educator</p>
            </div>
            <button
              onClick={onLogout}
              className="p-2 text-[#4F4F4F] hover:text-[#EB5757] hover:bg-red-50 rounded-lg transition-all duration-200"
              title="Logout"
            >
              <span className="text-lg">🚪</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64">
        {renderCurrentView()}
      </div>
    </div>
  );
};

export default Dashboard;