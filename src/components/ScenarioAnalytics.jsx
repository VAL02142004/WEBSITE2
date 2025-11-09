// ScenarioAnalytics.jsx - New component to display game progress and endings for scenarios
import React, { useState, useEffect } from 'react';
import { getSupabase } from '../service/supabase';

const ScenarioAnalytics = ({ scenarioId, scenarioTitle }) => {
  const [gameProgress, setGameProgress] = useState([]);
  const [gameEndings, setGameEndings] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (scenarioId) {
      loadAnalytics();
    }
  }, [scenarioId]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      setError('');
      const supabaseClient = getSupabase();
      
      // Load students for matching
      const { data: studentsData, error: studentsError } = await supabaseClient
        .from('students')
        .select('id, name, username');

      if (studentsError) {
        console.error('Students error:', studentsError);
      } else {
        setStudents(studentsData || []);
      }

      // Load game progress for this scenario
      const { data: progressData, error: progressError } = await supabaseClient
        .from('game_progress')
        .select('*')
        .eq('scenario_id', scenarioTitle) // Match by scenario title
        .order('timestamp', { ascending: false });

      if (progressError) {
        console.error('Progress error:', progressError);
        setError('Failed to load game progress: ' + progressError.message);
      } else {
        setGameProgress(progressData || []);
      }

      // Load game endings for this scenario
      const { data: endingsData, error: endingsError } = await supabaseClient
        .from('game_endings')
        .select('*')
        .eq('scenario_id', scenarioTitle) // Match by scenario title
        .order('reached_at', { ascending: false });

      if (endingsError) {
        console.error('Endings error:', endingsError);
        setError('Failed to load game endings: ' + endingsError.message);
      } else {
        setGameEndings(endingsData || []);
      }

    } catch (err) {
      console.error('Error loading analytics:', err);
      setError('Failed to load analytics: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getEndingColor = (endingType) => {
    const colors = {
      good: 'bg-green-100 text-green-800 border-green-300',
      bad: 'bg-red-100 text-red-800 border-red-300',
      neutral: 'bg-yellow-100 text-yellow-800 border-yellow-300'
    };
    
    // Handle scenario-specific endings
    if (endingType.includes('good')) return colors.good;
    if (endingType.includes('bad')) return colors.bad;
    if (endingType.includes('neutral')) return colors.neutral;
    if (endingType.includes('Good')) return colors.good;
    if (endingType.includes('Bad')) return colors.bad;
    if (endingType.includes('Neutral')) return colors.neutral;
    
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStudentName = (userId) => {
    if (!userId || !students || students.length === 0) return 'Unknown Student';
    const student = students.find(s => 
      String(s.id) === String(userId) || 
      s.username === userId
    );
    return student?.name || 'Unknown Student';
  };

  const getAnalyticsStats = () => {
    const uniqueUsers = new Set([
      ...gameProgress.map(p => p.user_id),
      ...gameEndings.map(e => e.user_id)
    ]);
    
    const endingsByType = {};
    gameEndings.forEach(ending => {
      endingsByType[ending.ending_type] = (endingsByType[ending.ending_type] || 0) + 1;
    });

    const avgMoralScore = gameEndings.length > 0
      ? (gameEndings.reduce((sum, e) => sum + (e.moral_score || 0), 0) / gameEndings.length).toFixed(1)
      : 0;

    return {
      totalProgressEntries: gameProgress.length,
      totalEndings: gameEndings.length,
      uniqueStudents: uniqueUsers.size,
      endingsByType,
      avgMoralScore
    };
  };

  const stats = getAnalyticsStats();

  return (
    <div className="space-y-6">
      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center space-x-2">
            <span className="text-red-500">⚠</span>
            <p className="text-red-700 text-sm font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-700 font-medium">Total Progress</p>
              <p className="text-2xl font-bold text-blue-900">{stats.totalProgressEntries}</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700 font-medium">Total Endings</p>
              <p className="text-2xl font-bold text-green-900">{stats.totalEndings}</p>
            </div>
            <div className="text-3xl">🎯</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-700 font-medium">Students</p>
              <p className="text-2xl font-bold text-purple-900">{stats.uniqueStudents}</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-700 font-medium">Avg Moral Score</p>
              <p className="text-2xl font-bold text-orange-900">{stats.avgMoralScore}</p>
            </div>
            <div className="text-3xl">⭐</div>
          </div>
        </div>
      </div>

      {/* Endings Distribution */}
      {Object.keys(stats.endingsByType).length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h4 className="text-lg font-semibold text-[#333333] mb-4 flex items-center">
            <span className="mr-2">📈</span>
            Endings Distribution
          </h4>
          <div className="space-y-3">
            {Object.entries(stats.endingsByType).map(([endingType, count]) => (
              <div key={endingType} className={`flex items-center justify-between p-3 rounded-lg border ${getEndingColor(endingType)}`}>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getEndingColor(endingType)}`}>
                    {endingType.charAt(0).toUpperCase() + endingType.slice(1)}
                  </span>
                  <span className="text-sm text-gray-600">
                    {((count / stats.totalEndings) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${(count / stats.totalEndings) * 100}%`,
                        backgroundColor: endingType.includes('good') ? '#10b981' : 
                                        endingType.includes('bad') ? '#ef4444' : '#eab308'
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold text-gray-800 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Endings */}
      {gameEndings.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h4 className="text-lg font-semibold text-[#333333] mb-4 flex items-center">
            <span className="mr-2">🏆</span>
            Recent Endings Achieved
          </h4>
          <div className="space-y-3">
            {gameEndings.slice(0, 10).map((ending, index) => (
              <div key={ending.id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-semibold text-[#333333]">{getStudentName(ending.user_id)}</span>
                    <span className="text-gray-400">•</span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getEndingColor(ending.ending_type)}`}>
                      {ending.ending_type}
                    </span>
                    {ending.ending_name && (
                      <span className="text-sm font-medium text-gray-700">{ending.ending_name}</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>⭐ Moral Score: {ending.moral_score || 0}</span>
                    <span>📅 {formatDate(ending.reached_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {gameEndings.length > 10 && (
            <p className="text-sm text-gray-500 text-center mt-3">
              Showing latest 10 of {gameEndings.length} total endings
            </p>
          )}
        </div>
      )}

      {/* Recent Progress Entries */}
      {gameProgress.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h4 className="text-lg font-semibold text-[#333333] mb-4 flex items-center">
            <span className="mr-2">🎮</span>
            Recent Game Progress
          </h4>
          <div className="space-y-2">
            {gameProgress
              .filter(p => p.choice_text && !p.choice_text.includes('scenario_'))
              .slice(0, 20)
              .map((progress, index) => (
                <div key={progress.id || index} className="flex items-start space-x-3 p-2 bg-gray-50 rounded border border-gray-200">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-semibold text-[#333333]">{getStudentName(progress.user_id)}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-xs text-gray-500">{formatDate(progress.timestamp)}</span>
                    </div>
                    <p className="text-sm text-gray-800">{progress.choice_text}</p>
                    <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                      {progress.moral_impact !== 0 && (
                        <span className={`font-medium ${progress.moral_impact > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          Impact: {progress.moral_impact > 0 ? '+' : ''}{progress.moral_impact}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
          {gameProgress.length > 20 && (
            <p className="text-sm text-gray-500 text-center mt-3">
              Showing latest 20 of {gameProgress.length} total progress entries
            </p>
          )}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && stats.totalProgressEntries === 0 && stats.totalEndings === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No Game Data Yet</h3>
          <p className="text-gray-600">
            No students have played "{scenarioTitle}" yet. Game progress and endings will appear here once students start playing.
          </p>
        </div>
      )}
    </div>
  );
};

export default ScenarioAnalytics;
