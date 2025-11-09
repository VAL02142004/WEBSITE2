// ScenarioReview.jsx
import React, { useState, useEffect } from 'react';
import { getSupabase } from '../service/supabase';

const ScenarioReview = () => {
  const [replays, setReplays] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [students, setStudents] = useState([]);
  const [gameEndings, setGameEndings] = useState([]);
  const [gameProgress, setGameProgress] = useState([]);
  const [selectedReplay, setSelectedReplay] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterScenario, setFilterScenario] = useState('');
  const [filterStudent, setFilterStudent] = useState('');

  // Load replays and related data from Supabase
  const loadData = async () => {
    try {
      setIsLoading(true);
      const supabaseClient = getSupabase();
      
      // Load replays with scenario and student information
      const { data: replaysData, error: replaysError } = await supabaseClient
        .from('scenario_replays')
        .select(`
          *,
          scenarios (
            title,
            description
          ),
          students (
            name,
            username,
            grade,
            section
          )
        `)
        .order('replay_date', { ascending: false });

      if (replaysError) throw replaysError;

      // Load scenarios for filter
      const { data: scenariosData, error: scenariosError } = await supabaseClient
        .from('scenarios')
        .select('id, title')
        .order('title');

      if (scenariosError) throw scenariosError;

      // Load students for filter
      const { data: studentsData, error: studentsError } = await supabaseClient
        .from('students')
        .select('id, name, username')
        .order('name');

      if (studentsError) throw studentsError;

      // Load game endings (for "A Filipino Story" and other scenarios)
      const { data: endingsData, error: endingsError } = await supabaseClient
        .from('game_endings')
        .select('*')
        .order('reached_at', { ascending: false });

      if (endingsError) {
        console.error('Endings error:', endingsError);
      }

      // Load game progress (for replay counting and time tracking)
      const { data: progressData, error: progressError } = await supabaseClient
        .from('game_progress')
        .select('*')
        .order('timestamp', { ascending: false });

      if (progressError) {
        console.error('Progress error:', progressError);
      }

      setReplays(replaysData || []);
      setScenarios(scenariosData || []);
      setStudents(studentsData || []);
      setGameEndings(endingsData || []);
      setGameProgress(progressData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getStatusColor = (status) => {
    const colors = {
      completed: 'bg-green-100 text-green-800',
      partial: 'bg-yellow-100 text-yellow-800',
      abandoned: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      completed: '✅',
      partial: '⚠️',
      abandoned: '❌'
    };
    return icons[status] || '❓';
  };

  const formatTimeSpent = (minutes) => {
    if (!minutes) return 'N/A';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderChoicesMade = (choicesData) => {
    if (!choicesData || !Array.isArray(choicesData)) return 'No choices recorded';
    
    return choicesData.map((choice, index) => (
      <div key={index} className="bg-blue-50 rounded-lg p-3 mb-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-semibold text-blue-800">Choice {index + 1}</span>
          {choice.timestamp && (
            <span className="text-xs text-blue-600">
              {new Date(choice.timestamp).toLocaleTimeString()}
            </span>
          )}
        </div>
        <p className="text-sm text-blue-700">{choice.text || choice.choice_text}</p>
        {choice.moral_score && (
          <div className="mt-1">
            <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">
              Moral Score: {choice.moral_score}
            </span>
          </div>
        )}
      </div>
    ));
  };

  const renderOutcomesExplored = (outcomesData) => {
    if (!outcomesData || !Array.isArray(outcomesData)) return 'No outcomes recorded';
    
    return outcomesData.map((outcome, index) => (
      <div key={index} className="bg-green-50 rounded-lg p-3 mb-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-semibold text-green-800">Outcome {index + 1}</span>
          {outcome.timestamp && (
            <span className="text-xs text-green-600">
              {new Date(outcome.timestamp).toLocaleTimeString()}
            </span>
          )}
        </div>
        <p className="text-sm text-green-700">{outcome.description || outcome.text}</p>
        {outcome.lesson_learned && (
          <div className="mt-2 p-2 bg-green-100 rounded">
            <span className="text-xs font-semibold text-green-800">Lesson:</span>
            <p className="text-xs text-green-700 mt-1">{outcome.lesson_learned}</p>
          </div>
        )}
      </div>
    ));
  };

  const filteredReplays = replays.filter(replay => {
    if (filterScenario && replay.scenario_id !== filterScenario) return false;
    if (filterStudent && replay.student_id !== filterStudent) return false;
    return true;
  });

  // Calculate student game progress for all scenarios
  const getStudentGameProgress = (scenarioTitle) => {
    const scenarioProgress = {};
    
    // Process game progress to count replays and track time
    if (gameProgress && Array.isArray(gameProgress)) {
      gameProgress.forEach(progress => {
        if (progress && progress.scenario_id === scenarioTitle) {
          const userId = progress.user_id;
          if (!scenarioProgress[userId]) {
            scenarioProgress[userId] = {
              userId,
              replayCount: 0,
              totalTimeSpent: 0,
              firstPlay: progress.timestamp,
              lastPlay: progress.timestamp,
              endings: []
            };
          }
          
          // Count scenario starts as replays
          if (progress.choice_text === "scenario_start") {
            scenarioProgress[userId].replayCount++;
          }
          
          // Update timestamps
          if (progress.timestamp && scenarioProgress[userId].firstPlay && scenarioProgress[userId].lastPlay) {
            if (new Date(progress.timestamp) < new Date(scenarioProgress[userId].firstPlay)) {
              scenarioProgress[userId].firstPlay = progress.timestamp;
            }
            if (new Date(progress.timestamp) > new Date(scenarioProgress[userId].lastPlay)) {
              scenarioProgress[userId].lastPlay = progress.timestamp;
            }
          }
        }
      });
    }
    
    // Add endings information
    if (gameEndings && Array.isArray(gameEndings)) {
      gameEndings.forEach(ending => {
        if (ending && ending.scenario_id === scenarioTitle) {
          const userId = ending.user_id;
          if (!scenarioProgress[userId]) {
            scenarioProgress[userId] = {
              userId,
              replayCount: 0,
              totalTimeSpent: 0,
              endings: []
            };
          }
          scenarioProgress[userId].endings.push({
            ending_type: ending.ending_type,
            ending_name: ending.ending_name,
            moral_score: ending.moral_score,
            reached_at: ending.reached_at
          });
        }
      });
    }
    
    // Convert to array and add student info
    return Object.values(scenarioProgress).map(progress => {
      // Try to find student by UUID (handles both UUID and string UUID)
      const student = students && Array.isArray(students) ? students.find(s => 
        s && (s.id === progress.userId || 
        String(s.id) === String(progress.userId) ||
        s.username === progress.userId)
      ) : null;
      
      // Calculate effective replay count
      // scenario_start tracking: subtract 1 to get replays (1st play = 0 replays)
      // If no scenario_start tracking: use ending count - 1 (1 ending = 0 replays)
      let effectiveReplayCount = 0;
      if (progress.replayCount > 0) {
        // Subtract 1 because the first play counts as 0 replays
        effectiveReplayCount = progress.replayCount - 1;
      } else if (progress.endings.length > 0) {
        // If no scenario_start but we have endings, use ending count - 1
        effectiveReplayCount = progress.endings.length - 1;
      }
      // Ensure non-negative
      effectiveReplayCount = Math.max(0, effectiveReplayCount);
      
      return {
        ...progress,
        replayCount: effectiveReplayCount,
        studentName: student?.name || 'Unknown',
        studentUsername: student?.username || progress.userId || 'unknown'
      };
    });
  };

  // Get all game scenarios from game_progress and game_endings
  const getAllGameScenarios = () => {
    const gameScenarioTitles = new Set();
    
    // Get unique scenario titles from game progress
    if (gameProgress && Array.isArray(gameProgress)) {
      gameProgress.forEach(progress => {
        if (progress && progress.scenario_id) {
          gameScenarioTitles.add(progress.scenario_id);
        }
      });
    }
    
    // Get unique scenario titles from game endings
    if (gameEndings && Array.isArray(gameEndings)) {
      gameEndings.forEach(ending => {
        if (ending && ending.scenario_id) {
          gameScenarioTitles.add(ending.scenario_id);
        }
      });
    }
    
    return Array.from(gameScenarioTitles);
  };

  const allGameScenarios = getAllGameScenarios();
  
  // Get progress for the selected scenario
  const getSelectedScenarioProgress = () => {
    if (!filterScenario) {
      // No filter selected - return all scenarios' progress
      const allProgress = [];
      if (allGameScenarios && Array.isArray(allGameScenarios)) {
        allGameScenarios.forEach(scenarioTitle => {
          const progress = getStudentGameProgress(scenarioTitle);
          if (progress && progress.length > 0) {
            allProgress.push({ scenarioTitle, progress });
          }
        });
      }
      return allProgress;
    } else {
      // Scenario filter selected - get progress for that specific scenario
      const selectedScenario = scenarios && Array.isArray(scenarios) ? scenarios.find(s => s && s.id === filterScenario) : null;
      if (selectedScenario) {
        const progress = getStudentGameProgress(selectedScenario.title);
        if (progress && progress.length > 0) {
          return [{ scenarioTitle: selectedScenario.title, progress }];
        }
      }
      return [];
    }
  };

  const scenarioProgressList = getSelectedScenarioProgress();

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#333333] mb-2">
            Scenario Review & Replay
          </h1>
          <p className="text-[#4F4F4F]">
            Track and review student scenario replays and learning progress
          </p>
        </div>
        <button
          onClick={loadData}
          className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
        >
          <span>🔄</span>
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 animate-pulse">
          <div className="flex items-center space-x-2">
            <span className="text-red-500">⚠</span>
            <p className="text-red-700 text-sm font-medium">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center space-x-2">
            <span className="text-green-500">✅</span>
            <p className="text-green-700 text-sm font-medium">{success}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 mb-8">
        <h3 className="text-lg font-semibold text-[#333333] mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">Scenario</label>
            <select
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
              value={filterScenario}
              onChange={(e) => setFilterScenario(e.target.value)}
            >
              <option value="">All Scenarios</option>
              {scenarios.map(scenario => (
                <option key={scenario.id} value={scenario.id}>{scenario.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">Student</label>
            <select
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
              value={filterStudent}
              onChange={(e) => setFilterStudent(e.target.value)}
            >
              <option value="">All Students</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>{student.name} ({student.username})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Game Scenario Progress Section - Show when data is available */}
      {scenarioProgressList && scenarioProgressList.length > 0 && scenarioProgressList.map(({ scenarioTitle, progress }) => {
        // Filter student progress based on student filter
        // If "All Students" is selected, show all students; otherwise show only selected student
        const filteredStudentProgress = filterStudent
          ? progress.filter(progressItem => {
              // Try to match by UUID or username
              return progressItem.userId === filterStudent || 
                     progressItem.studentUsername === filterStudent ||
                     String(progressItem.userId) === String(filterStudent);
            })
          : progress; // Show all if no student filter

        return filteredStudentProgress.length > 0 && (
          <div key={scenarioTitle} className="mb-8 bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
            <h2 className="text-2xl font-bold text-[#333333] mb-4 flex items-center">
              <span className="mr-3">📖</span>
              "{scenarioTitle}" - Student Progress
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {filteredStudentProgress.map((progressItem, index) => (
                <div key={progressItem.userId || index} className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                  <div className="flex items-start justify-between mb-4">
          <div>
                      <h3 className="text-xl font-bold text-[#333333] mb-2">
                        {progressItem.studentName}
                      </h3>
                      <p className="text-sm text-gray-600">@{progressItem.studentUsername}</p>
          </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Replay Count */}
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">🔄</span>
                        <h4 className="text-sm font-semibold text-blue-800">Replays</h4>
                      </div>
                      <p className="text-3xl font-bold text-blue-900">{progressItem.replayCount}</p>
                    </div>
                    
                    {/* Endings Achieved */}
                    <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">🏆</span>
                        <h4 className="text-sm font-semibold text-green-800">Endings Achieved</h4>
                      </div>
                      <p className="text-3xl font-bold text-green-900">{progressItem.endings.length}</p>
                    </div>
                    
                    {/* Last Played */}
                    <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">📅</span>
                        <h4 className="text-sm font-semibold text-purple-800">Last Played</h4>
                      </div>
                      <p className="text-sm font-semibold text-purple-900">
                        {progressItem.lastPlay ? formatDate(progressItem.lastPlay) : 'Never'}
                      </p>
        </div>
      </div>
                  
                  {/* Endings Details */}
                  {progressItem.endings.length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-lg font-semibold text-[#333333] mb-3 flex items-center">
                        <span className="mr-2">🎯</span>
                        Endings Reached
                      </h4>
                      <div className="space-y-2">
                        {progressItem.endings.map((ending, idx) => (
                          <div 
                            key={idx} 
                            className={`flex items-center justify-between p-3 rounded-lg border ${
                              ending.ending_type.includes('good') ? 'bg-green-50 border-green-300' :
                              ending.ending_type.includes('bad') ? 'bg-red-50 border-red-300' :
                              'bg-yellow-50 border-yellow-300'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                ending.ending_type.includes('good') ? 'bg-green-200 text-green-800' :
                                ending.ending_type.includes('bad') ? 'bg-red-200 text-red-800' :
                                'bg-yellow-200 text-yellow-800'
                              }`}>
                                {ending.ending_type}
                              </span>
                              <span className="text-sm font-medium text-gray-700">
                                {ending.ending_name}
                              </span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm">
                              <span className="text-gray-600">
                                ⭐ {ending.moral_score}
                              </span>
                              <span className="text-gray-500">
                                {formatDate(ending.reached_at)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Replays List */}
      <div className="space-y-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
            </div>
          ))
        ) : filteredReplays.length > 0 ? (
          filteredReplays.map((replay) => (
            <div
              key={replay.id}
              className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 hover:shadow-xl transition-all duration-300"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-[#333333] mb-2">
                    {replay.scenarios?.title || 'Unknown Scenario'}
                  </h3>
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {replay.students?.name || 'Unknown Student'} ({replay.students?.username})
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(replay.completion_status)}`}>
                      {getStatusIcon(replay.completion_status)} {replay.completion_status?.charAt(0).toUpperCase() + replay.completion_status?.slice(1)}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-semibold">
                      Replay #{replay.replay_number}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedReplay(replay)}
                  className="bg-[#2F80ED] hover:bg-[#2563EB] text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
                >
                  View Details
                </button>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <h4 className="text-sm font-semibold text-[#333333] mb-1">Date & Time</h4>
                  <p className="text-sm text-[#4F4F4F]">{formatDate(replay.replay_date)}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#333333] mb-1">Time Spent</h4>
                  <p className="text-sm text-[#4F4F4F]">{formatTimeSpent(replay.time_spent)}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#333333] mb-1">Student Grade</h4>
                  <p className="text-sm text-[#4F4F4F]">
                    {replay.students?.grade} - {replay.students?.section}
                  </p>
                </div>
              </div>

              {/* Preview of Choices */}
              <div>
                <h4 className="text-sm font-semibold text-[#333333] mb-2">Choices Made ({replay.choices_made?.length || 0})</h4>
                <div className="bg-gray-50 rounded-lg p-3">
                  {replay.choices_made && Array.isArray(replay.choices_made) && replay.choices_made.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {replay.choices_made.slice(0, 3).map((choice, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                          {choice.text || choice.choice_text || `Choice ${index + 1}`}
                        </span>
                      ))}
                      {replay.choices_made.length > 3 && (
                        <span className="bg-gray-200 text-gray-600 px-2 py-1 rounded text-xs">
                          +{replay.choices_made.length - 3} more
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No choices recorded</p>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🔄</div>
            <h3 className="text-xl font-semibold text-[#333333] mb-2">
              No Replays Found
            </h3>
            <p className="text-[#4F4F4F] mb-6">
              {filterScenario || filterStudent 
                ? 'No replays match your current filters'
                : 'No scenario replays have been recorded yet'
              }
            </p>
            {(filterScenario || filterStudent) && (
              <button
                onClick={() => {
                  setFilterScenario('');
                  setFilterStudent('');
                }}
                className="bg-[#2F80ED] hover:bg-[#2563EB] text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Replay Detail Modal */}
      {selectedReplay && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E0E0E0]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#333333] mb-2">
                    Replay Details
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {selectedReplay.scenarios?.title || 'Unknown Scenario'}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedReplay.completion_status)}`}>
                      {getStatusIcon(selectedReplay.completion_status)} {selectedReplay.completion_status?.charAt(0).toUpperCase() + selectedReplay.completion_status?.slice(1)}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-semibold">
                      Replay #{selectedReplay.replay_number}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedReplay(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Student Info */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Student Information</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm font-semibold text-[#333333]">Name:</span>
                      <span className="text-sm text-[#4F4F4F] ml-2">{selectedReplay.students?.name || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-[#333333]">Username:</span>
                      <span className="text-sm text-[#4F4F4F] ml-2">{selectedReplay.students?.username || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-[#333333]">Grade:</span>
                      <span className="text-sm text-[#4F4F4F] ml-2">{selectedReplay.students?.grade || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-[#333333]">Section:</span>
                      <span className="text-sm text-[#4F4F4F] ml-2">{selectedReplay.students?.section || 'Unknown'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scenario Info */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Scenario Information</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="font-semibold text-[#333333] mb-2">{selectedReplay.scenarios?.title || 'Unknown Scenario'}</h5>
                  <p className="text-[#4F4F4F]">{selectedReplay.scenarios?.description || 'No description available'}</p>
                </div>
              </div>

              {/* Replay Statistics */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Replay Statistics</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h5 className="font-semibold text-blue-800 mb-1">Date & Time</h5>
                    <p className="text-blue-700">{formatDate(selectedReplay.replay_date)}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <h5 className="font-semibold text-green-800 mb-1">Time Spent</h5>
                    <p className="text-green-700">{formatTimeSpent(selectedReplay.time_spent)}</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <h5 className="font-semibold text-purple-800 mb-1">Completion Status</h5>
                    <p className="text-purple-700">{selectedReplay.completion_status?.charAt(0).toUpperCase() + selectedReplay.completion_status?.slice(1)}</p>
                  </div>
                </div>
              </div>

              {/* Choices Made */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Choices Made</h4>
                <div className="space-y-3">
                  {renderChoicesMade(selectedReplay.choices_made)}
                </div>
              </div>

              {/* Outcomes Explored */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Outcomes Explored</h4>
                <div className="space-y-3">
                  {renderOutcomesExplored(selectedReplay.outcomes_explored)}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[#E0E0E0]">
              <button
                onClick={() => setSelectedReplay(null)}
                className="w-full bg-[#4F4F4F] hover:bg-[#333333] text-white py-3 rounded-xl font-semibold transition-all duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenarioReview;
