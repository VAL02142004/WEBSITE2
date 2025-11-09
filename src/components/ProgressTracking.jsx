// ProgressTracking.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../service/supabase';

const ProgressTracking = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [gameProgress, setGameProgress] = useState([]);
  const [gameEndings, setGameEndings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Load students and assessments from Supabase
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Load students from students table
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .order('first_name');

      // Load assessments from student_progress table
      const { data: assessmentsData, error: assessmentsError } = await supabase
        .from('student_progress')
        .select(`
          *,
          students (
            first_name,
            last_name,
            grade,
            section
          )
        `)
        .order('created_at', { ascending: false });

      // Load game progress from game_progress table
      const { data: gameProgressData, error: gameProgressError } = await supabase
        .from('game_progress')
        .select('*')
        .order('timestamp', { ascending: false });

      // Load game endings from game_endings table
      const { data: gameEndingsData, error: gameEndingsError } = await supabase
        .from('game_endings')
        .select('*')
        .order('reached_at', { ascending: false });

      if (studentsError) throw studentsError;
      if (assessmentsError) throw assessmentsError;
      if (gameProgressError) throw gameProgressError;
      if (gameEndingsError) throw gameEndingsError;

      console.log('Loaded assessments:', assessmentsData?.length || 0);
      console.log('Loaded game progress:', gameProgressData?.length || 0);
      console.log('Loaded game endings:', gameEndingsData?.length || 0);

      setStudents(studentsData || []);
      setAssessments(assessmentsData || []);
      setGameProgress(gameProgressData || []);
      setGameEndings(gameEndingsData || []);
      
      // Auto-select first student if none selected
      if (!selectedStudent && studentsData && studentsData.length > 0) {
        setSelectedStudent(studentsData[0]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  }, [selectedStudent]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getStudentGameProgress = (studentId) => {
    return gameProgress.filter(progress => progress.user_id === studentId);
  };

  // Get total replays for a student across all scenarios
  const getTotalReplays = (studentId) => {
    if (!gameProgress || !Array.isArray(gameProgress) || !gameEndings || !Array.isArray(gameEndings)) return 0;
    
    // Get all unique scenario titles
    const scenarioTitles = new Set();
    gameProgress.forEach(progress => {
      if (progress && progress.scenario_id) {
        scenarioTitles.add(progress.scenario_id);
      }
    });
    gameEndings.forEach(ending => {
      if (ending && ending.scenario_id) {
        scenarioTitles.add(ending.scenario_id);
      }
    });
    
    // Calculate replays for each scenario
    let totalReplays = 0;
    scenarioTitles.forEach(scenarioTitle => {
      // Count scenario starts for this scenario
      const scenarioStarts = gameProgress.filter(progress => 
        progress.user_id === studentId && 
        progress.scenario_id === scenarioTitle &&
        progress.choice_text === "scenario_start"
      );
      
      // Count endings for this scenario
      const scenarioEndings = gameEndings.filter(ending => 
        ending.user_id === studentId && 
        ending.scenario_id === scenarioTitle
      );
      
      // Calculate replay count for this scenario
      let scenarioReplays = 0;
      if (scenarioStarts.length > 0) {
        // Use scenario_start count (subtract 1 because first play = 0 replays)
        scenarioReplays = Math.max(0, scenarioStarts.length - 1);
      } else if (scenarioEndings.length > 0) {
        // Fallback: use ending count - 1 if no scenario_start tracking
        scenarioReplays = Math.max(0, scenarioEndings.length - 1);
      }
      
      totalReplays += scenarioReplays;
    });

    return totalReplays;
  };

  // Get total endings achieved for a student across all scenarios
  const getTotalEndings = (studentId) => {
    if (!gameEndings || !Array.isArray(gameEndings)) return 0;
    
    return gameEndings.filter(ending => ending.user_id === studentId).length;
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#333333] mb-2">
            Progress Tracking
          </h1>
          <p className="text-[#4F4F4F]">
            Monitor and assess student development in GMRC/ESP values
          </p>
        </div>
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

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-blue-700 text-sm font-medium">Loading data...</p>
          </div>
        </div>
      )}

      {/* Students Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Students List */}
        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <h3 className="text-lg font-semibold text-[#333333] mb-4">Students Progress</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {students.length > 0 ? (
              students.map((student) => {
                return (
                  <div
                    key={student.id}
                    className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                      selectedStudent?.id === student.id
                        ? 'bg-gradient-to-r from-[#EAF2FD] to-[#F0F7FF] border-[#2F80ED]'
                        : 'bg-white border-[#E0E0E0] hover:border-[#2F80ED]'
                    }`}
                    onClick={() => setSelectedStudent(student)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] rounded-xl flex items-center justify-center text-white font-bold text-sm">
                          {student.first_name.charAt(0)}{student.last_name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-semibold text-[#333333]">
                            {student.first_name} {student.last_name}
                          </h4>
                          <p className="text-[#4F4F4F] text-sm">
                            Grade {student.grade} - {student.section}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-[#333333]">
                          🔄 {getTotalReplays(student.id)}
                        </div>
                        <div className="text-[#4F4F4F] text-sm">
                          🏆 {getTotalEndings(student.id)} endings
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">📊</div>
                <p className="text-[#4F4F4F]">No students found</p>
                <p className="text-sm text-[#4F4F4F]">
                  Add students first to track their progress
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Selected Student Details */}
        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          {selectedStudent ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-[#333333]">
                    {selectedStudent.first_name} {selectedStudent.last_name}
                  </h3>
                  <p className="text-[#4F4F4F] text-sm">
                    Grade {selectedStudent.grade} - {selectedStudent.section}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] rounded-xl flex items-center justify-center text-white font-bold text-lg">
                  {selectedStudent.first_name.charAt(0)}{selectedStudent.last_name.charAt(0)}
                </div>
              </div>

              {/* Game Statistics */}
              <div className="mb-6">
                <h4 className="font-semibold text-[#333333] mb-3">Game Statistics</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-blue-700 font-medium">Total Replays</span>
                      <span className="text-2xl">🔄</span>
                  </div>
                    <div className="text-3xl font-bold text-blue-900">
                      {getTotalReplays(selectedStudent.id)}
                </div>
              </div>
                  <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-green-700 font-medium">Total Endings</span>
                      <span className="text-2xl">🏆</span>
                          </div>
                    <div className="text-3xl font-bold text-green-900">
                      {getTotalEndings(selectedStudent.id)}
                        </div>
                      </div>
                </div>
              </div>

              {/* Game Progress */}
              <div>
                <h4 className="font-semibold text-[#333333] mb-3">Game Progress</h4>
                {getStudentGameProgress(selectedStudent.id).length > 0 ? (
                  <div className="space-y-2">
                    {getStudentGameProgress(selectedStudent.id).slice(0, 5).map((progress) => (
                      <div key={progress.id} className="flex items-center justify-between p-3 bg-[#F0F8FF] rounded-lg border border-blue-200">
                        <div>
                          <div className="text-[#333333] font-medium">
                            Scenario: {progress.scenario_id}
                          </div>
                          <div className="text-[#4F4F4F] text-sm">
                            Choice: {progress.choice_text}
                          </div>
                          <div className="text-[#4F4F4F] text-xs">
                            {new Date(progress.timestamp).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium ${progress.moral_impact > 0 ? 'text-green-600' : progress.moral_impact < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                            {progress.choice_result}
                          </div>
                          <div className="text-xs text-[#4F4F4F]">
                            Impact: {progress.moral_impact > 0 ? '+' : ''}{progress.moral_impact}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#4F4F4F] text-sm text-center py-4">
                    No game progress recorded yet
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">👆</div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">
                Select a Student
              </h3>
              <p className="text-[#4F4F4F]">
                Click on a student from the list to view their detailed progress
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressTracking;