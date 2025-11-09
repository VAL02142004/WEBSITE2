// PostScenarioReflection.jsx
import React, { useState, useEffect } from 'react';
import { getSupabase } from '../service/supabase';

const PostScenarioReflection = () => {
  const [reflections, setReflections] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedReflection, setSelectedReflection] = useState(null);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [showQuestionsView, setShowQuestionsView] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterScenario, setFilterScenario] = useState('');
  const [filterStudent, setFilterStudent] = useState('');
  const [filterQuestionType, setFilterQuestionType] = useState('');

  const [newQuestion, setNewQuestion] = useState({
    scenario_id: '',
    question_type: 'decision',
    question_text: '',
    grade_level: 'Grade 5',
    subject: 'GMRC/ESP'
  });

  const questionTypes = [
    { value: 'decision', label: 'Decision Reflection', description: 'Reflect on choices made' },
    { value: 'consequence', label: 'Consequence Analysis', description: 'Analyze outcomes of decisions' },
    { value: 'principle', label: 'Principle Understanding', description: 'Understand moral principles' },
    { value: 'alternative', label: 'Alternative Thinking', description: 'Consider other options' },
    { value: 'learning', label: 'Learning Reflection', description: 'Reflect on what was learned' }
  ];

  const gradeLevels = ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'];
  const subjects = ['GMRC/ESP', 'Values Education', 'Character Education'];

  // Load reflections and related data from Supabase
  const loadData = async () => {
    try {
      setIsLoading(true);
      const supabaseClient = getSupabase();
      
      // Load reflections with scenario, question, and student information
      const { data: reflectionsData, error: reflectionsError } = await supabaseClient
        .from('student_reflections')
        .select(`
          *,
          scenarios (
            title,
            description
          ),
          reflection_questions (
            question_type,
            question_text
          ),
          students (
            name,
            username,
            grade,
            section
          )
        `)
        .order('reflection_date', { ascending: false });

      if (reflectionsError) throw reflectionsError;

      // Load reflection questions
      const { data: questionsData, error: questionsError } = await supabaseClient
        .from('reflection_questions')
        .select(`
          *,
          scenarios (
            title
          )
        `)
        .order('created_at', { ascending: false });

      if (questionsError) throw questionsError;

      // Load scenarios for filters and forms
      const { data: scenariosData, error: scenariosError } = await supabaseClient
        .from('scenarios')
        .select('id, title, grade_level, subject')
        .order('title');

      if (scenariosError) throw scenariosError;

      // Load students for filter
      const { data: studentsData, error: studentsError } = await supabaseClient
        .from('students')
        .select('id, name, username')
        .order('name');

      if (studentsError) throw studentsError;

      
      console.log('Loaded reflections:', reflectionsData?.length || 0);
      console.log('Sample reflection:', reflectionsData?.[0]);
      
      setReflections(reflectionsData || []);
      setQuestions(questionsData || []);
      setScenarios(scenariosData || []);
      setStudents(studentsData || []);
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

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!newQuestion.scenario_id || !newQuestion.question_text) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      const supabaseClient = getSupabase();
      const { error } = await supabaseClient
        .from('reflection_questions')
        .insert([newQuestion]);

      if (error) throw error;

      setSuccess('Reflection question created successfully!');
      resetQuestionForm();
      setShowQuestionForm(false);
      loadData();
    } catch (error) {
      console.error('Error creating question:', error);
      setError('Failed to create question: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!window.confirm('Are you sure you want to delete this reflection question? This will also delete all related student reflections.')) {
      return;
    }

    try {
      setIsLoading(true);
      const supabaseClient = getSupabase();
      const { error } = await supabaseClient
        .from('reflection_questions')
        .delete()
        .eq('id', questionId);

      if (error) throw error;

      setSuccess('Reflection question deleted successfully!');
      loadData();
    } catch (error) {
      console.error('Error deleting question:', error);
      setError('Failed to delete question: ' + error.message);
    } finally {
      setIsLoading(false);
    }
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

  const resetQuestionForm = () => {
    setNewQuestion({
      scenario_id: '',
      question_type: 'decision',
      question_text: '',
      grade_level: 'Grade 5',
      subject: 'GMRC/ESP'
    });
  };

  const filteredReflections = reflections.filter(reflection => {
    if (filterScenario && reflection.scenario_id !== filterScenario) return false;
    if (filterStudent && reflection.student_id !== filterStudent) return false;
    if (filterQuestionType && reflection.reflection_questions?.question_type !== filterQuestionType) return false;
    return true;
  });

  const getReflectionStats = () => {
    const stats = {
      total: reflections.length,
      byType: {},
      byScenario: {},
      recent: reflections.filter(r => {
        const reflectionDate = new Date(r.reflection_date);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return reflectionDate > weekAgo;
      }).length
    };

    reflections.forEach(reflection => {
      const type = reflection.reflection_questions?.question_type || 'unknown';
      const scenario = reflection.scenarios?.title || 'unknown';
      
      stats.byType[type] = (stats.byType[type] || 0) + 1;
      stats.byScenario[scenario] = (stats.byScenario[scenario] || 0) + 1;
    });

    return stats;
  };

  const stats = getReflectionStats();

  const getQuestionTypeIcon = (type) => {
    const icons = {
      decision: '🤔',
      consequence: '📊',
      principle: '💡',
      alternative: '🔄',
      learning: '📚'
    };
    return icons[type] || '❓';
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#333333] mb-2">
            Post-Scenario Reflection
          </h1>
          <p className="text-[#4F4F4F]">
            Manage reflection questions and review student reflections
          </p>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={() => setShowQuestionsView(!showQuestionsView)}
            className={`py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2 ${
              showQuestionsView 
                ? 'bg-gradient-to-r from-[#27AE60] to-[#2ECC71] hover:from-[#229954] hover:to-[#27AE60] text-white' 
                : 'bg-gradient-to-r from-[#9B51E0] to-[#BB6BD9] hover:from-[#8E44AD] hover:to-[#A569BD] text-white'
            }`}
          >
            <span>📚</span>
            <span>{showQuestionsView ? 'Hide Questions' : 'View Questions'}</span>
          </button>
          <button
            onClick={() => setShowQuestionForm(true)}
            className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
          >
            <span>❓</span>
            <span>Add Question</span>
          </button>
          <button
            onClick={loadData}
            className="bg-[#4F4F4F] hover:bg-[#333333] text-white py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
          >
            <span>🔄</span>
            <span>Refresh</span>
          </button>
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

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center space-x-2">
            <span className="text-green-500">✅</span>
            <p className="text-green-700 text-sm font-medium">{success}</p>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Total Reflections</h3>
              <p className="text-3xl font-bold text-[#2F80ED] mt-2">{stats.total}</p>
            </div>
            <div className="text-3xl">💭</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Reflection Questions</h3>
              <p className="text-3xl font-bold text-[#56CCF2] mt-2">{questions.length}</p>
            </div>
            <div className="text-3xl">❓</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">This Week</h3>
              <p className="text-3xl font-bold text-[#27AE60] mt-2">{stats.recent}</p>
            </div>
            <div className="text-3xl">📅</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Unique Students</h3>
              <p className="text-3xl font-bold text-[#9B51E0] mt-2">
                {new Set(reflections.map(r => r.student_id)).size}
              </p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 mb-8">
        <h3 className="text-lg font-semibold text-[#333333] mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

          <div>
            <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">Question Type</label>
            <select
              className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
              value={filterQuestionType}
              onChange={(e) => setFilterQuestionType(e.target.value)}
            >
              <option value="">All Types</option>
              {questionTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Questions View */}
      {showQuestionsView && (
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
            <h2 className="text-2xl font-bold text-[#333333] mb-6 flex items-center">
              <span className="mr-3">📚</span>
              Reflection Questions Library
            </h2>
            
            {questions.length > 0 ? (
              <div className="space-y-4">
                {questions.map((question) => (
                  <div
                    key={question.id}
                    className="bg-gray-50 rounded-xl p-4 border border-[#E0E0E0] hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="text-lg font-bold text-gray-800">
                            {getQuestionTypeIcon(question.question_type)} {question.question_type?.charAt(0).toUpperCase() + question.question_type?.slice(1)}
                          </span>
                          <span className="text-base font-semibold text-blue-600">
                            {question.scenarios?.title || 'Unknown Scenario'}
                          </span>
                          <span className="text-sm font-medium text-gray-600">
                            {question.grade_level} - {question.subject}
                          </span>
                        </div>
                        <p className="text-[#333333] font-medium">
                          {question.question_text}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteQuestion(question.id)}
                        className="ml-4 text-red-500 hover:text-red-700 transition-colors duration-200"
                        title="Delete Question"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">📝</div>
                <h3 className="text-xl font-semibold text-[#333333] mb-2">No Questions Found</h3>
                <p className="text-[#4F4F4F] mb-4">Create your first reflection question to get started.</p>
                <button
                  onClick={() => setShowQuestionForm(true)}
                  className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-2 px-6 rounded-lg font-semibold transition-all duration-200"
                >
                  Create Question
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reflections List */}
      <div className="space-y-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
            </div>
          ))
        ) : filteredReflections.length > 0 ? (
          filteredReflections.map((reflection) => (
            <div
              key={reflection.id}
              className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 hover:shadow-xl transition-all duration-300"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-[#333333] mb-2">
                    {reflection.scenarios?.title || 'Unknown Scenario'}
                  </h3>
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {reflection.students?.name || 'Unknown Student'} ({reflection.students?.username})
                    </span>
                    <span className="text-sm font-semibold text-gray-700">
                      {getQuestionTypeIcon(reflection.reflection_questions?.question_type)} {reflection.reflection_questions?.question_type?.charAt(0).toUpperCase() + reflection.reflection_questions?.question_type?.slice(1)}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-semibold">
                      {formatDate(reflection.reflection_date)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedReflection(reflection)}
                  className="bg-[#2F80ED] hover:bg-[#2563EB] text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
                >
                  View Response
                </button>
              </div>

              {/* Question */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-[#333333] mb-2">Question:</h4>
                <p className="text-[#4F4F4F] bg-gray-50 rounded-lg p-3">
                  {reflection.reflection_questions?.question_text || 'No question text available'}
                </p>
              </div>

              {/* Response Preview */}
              <div>
                <h4 className="text-sm font-semibold text-[#333333] mb-2">Student Response:</h4>
                <p className="text-[#4F4F4F] bg-blue-50 rounded-lg p-3 line-clamp-3">
                  {reflection.response_text}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">💭</div>
            <h3 className="text-xl font-semibold text-[#333333] mb-2">
              No Reflections Found
            </h3>
            <p className="text-[#4F4F4F] mb-6">
              {filterScenario || filterStudent || filterQuestionType 
                ? 'No reflections match your current filters'
                : 'No student reflections have been submitted yet'
              }
            </p>
            {(filterScenario || filterStudent || filterQuestionType) && (
              <button
                onClick={() => {
                  setFilterScenario('');
                  setFilterStudent('');
                  setFilterQuestionType('');
                }}
                className="bg-[#2F80ED] hover:bg-[#2563EB] text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add Question Modal */}
      {showQuestionForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E0E0E0]">
              <h3 className="text-xl font-bold text-[#333333]">Create Reflection Question</h3>
            </div>

            <form onSubmit={handleAddQuestion} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Related Scenario *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newQuestion.scenario_id}
                    onChange={(e) => setNewQuestion({...newQuestion, scenario_id: e.target.value})}
                  >
                    <option value="">Select a Scenario</option>
                    {scenarios.map(scenario => (
                      <option key={scenario.id} value={scenario.id}>
                        {scenario.title} ({scenario.grade_level})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Question Type *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newQuestion.question_type}
                    onChange={(e) => setNewQuestion({...newQuestion, question_type: e.target.value})}
                  >
                    {questionTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {questionTypes.find(t => t.value === newQuestion.question_type)?.description}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Grade Level
                  </label>
                  <select
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newQuestion.grade_level}
                    onChange={(e) => setNewQuestion({...newQuestion, grade_level: e.target.value})}
                  >
                    {gradeLevels.map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Subject
                  </label>
                  <select
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newQuestion.subject}
                    onChange={(e) => setNewQuestion({...newQuestion, subject: e.target.value})}
                  >
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Question Text *
                </label>
                <textarea
                  rows="4"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="Enter the reflection question for students..."
                  value={newQuestion.question_text}
                  onChange={(e) => setNewQuestion({...newQuestion, question_text: e.target.value})}
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    resetQuestionForm();
                    setShowQuestionForm(false);
                  }}
                  className="flex-1 bg-[#4F4F4F] hover:bg-[#333333] text-white py-3 rounded-xl font-semibold transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    'Create Question'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reflection Detail Modal */}
      {selectedReflection && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E0E0E0]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#333333] mb-2">
                    Student Reflection Response
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {selectedReflection.scenarios?.title || 'Unknown Scenario'}
                    </span>
                    <span className="text-sm font-semibold text-gray-700">
                      {getQuestionTypeIcon(selectedReflection.reflection_questions?.question_type)} {selectedReflection.reflection_questions?.question_type?.charAt(0).toUpperCase() + selectedReflection.reflection_questions?.question_type?.slice(1)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedReflection(null)}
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
                      <span className="text-sm text-[#4F4F4F] ml-2">{selectedReflection.students?.name || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-[#333333]">Username:</span>
                      <span className="text-sm text-[#4F4F4F] ml-2">{selectedReflection.students?.username || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-[#333333]">Grade:</span>
                      <span className="text-sm text-[#4F4F4F] ml-2">{selectedReflection.students?.grade || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-[#333333]">Section:</span>
                      <span className="text-sm text-[#4F4F4F] ml-2">{selectedReflection.students?.section || 'Unknown'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Question */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Reflection Question</h4>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-[#4F4F4F] leading-relaxed">
                    {selectedReflection.reflection_questions?.question_text || 'No question text available'}
                  </p>
                </div>
              </div>

              {/* Student Response */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Student Response</h4>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-[#4F4F4F] leading-relaxed whitespace-pre-wrap">
                    {selectedReflection.response_text}
                  </p>
                </div>
              </div>

              {/* Reflection Date */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Reflection Date</h4>
                <p className="text-[#4F4F4F]">{formatDate(selectedReflection.reflection_date)}</p>
              </div>
            </div>

            <div className="p-6 border-t border-[#E0E0E0]">
              <button
                onClick={() => setSelectedReflection(null)}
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

export default PostScenarioReflection;
