// EthicalLessons.jsx
import React, { useState, useEffect } from 'react';
import { getSupabase } from '../service/supabase';

const EthicalLessons = () => {
  const [lessons, setLessons] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [newLesson, setNewLesson] = useState({
    scenario_id: '',
    lesson_type: 'implicit',
    title: '',
    content: '',
    decision_outcome: '',
    moral_principle: '',
    grade_level: 'Grade 5',
    subject: 'GMRC/ESP'
  });

  const lessonTypes = [
    { value: 'implicit', label: 'Implicit Lesson', description: 'Embedded within the story outcomes' },
    { value: 'explicit', label: 'Explicit Lesson', description: 'Directly stated ethical teaching' },
    { value: 'consequence', label: 'Consequence Lesson', description: 'Focuses on decision outcomes' },
    { value: 'principle', label: 'Principle Lesson', description: 'Teaches moral principles' }
  ];

  const gradeLevels = ['Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'];
  const subjects = ['GMRC/ESP', 'Values Education', 'Character Education'];

  // Load lessons and scenarios from Supabase
  const loadData = async () => {
    try {
      setIsLoading(true);
      const supabaseClient = getSupabase();
      
      // Load lessons with scenario information
      const { data: lessonsData, error: lessonsError } = await supabaseClient
        .from('ethical_lessons')
        .select(`
          *,
          scenarios (
            title,
            description
          )
        `)
        .order('created_at', { ascending: false });

      if (lessonsError) throw lessonsError;

      // Load scenarios for dropdown
      const { data: scenariosData, error: scenariosError } = await supabaseClient
        .from('scenarios')
        .select('id, title, description, grade_level, subject')
        .order('title');

      if (scenariosError) throw scenariosError;

      setLessons(lessonsData || []);
      setScenarios(scenariosData || []);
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

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!newLesson.scenario_id || !newLesson.title || !newLesson.content) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      const supabaseClient = getSupabase();
      const { error } = await supabaseClient
        .from('ethical_lessons')
        .insert([newLesson]);

      if (error) throw error;

      setSuccess('Ethical lesson created successfully!');
      resetForm();
      setShowLessonForm(false);
      loadData();
    } catch (error) {
      console.error('Error creating lesson:', error);
      setError('Failed to create lesson: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditLesson = async (e) => {
    e.preventDefault();
    if (!selectedLesson) return;

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!newLesson.scenario_id || !newLesson.title || !newLesson.content) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      const supabaseClient = getSupabase();
      const { error } = await supabaseClient
        .from('ethical_lessons')
        .update(newLesson)
        .eq('id', selectedLesson.id);

      if (error) throw error;

      setSuccess('Ethical lesson updated successfully!');
      resetForm();
      setShowLessonForm(false);
      setSelectedLesson(null);
      setIsEditing(false);
      loadData();
    } catch (error) {
      console.error('Error updating lesson:', error);
      setError('Failed to update lesson: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) {
      return;
    }

    try {
      setIsLoading(true);
      const supabaseClient = getSupabase();
      const { error } = await supabaseClient
        .from('ethical_lessons')
        .delete()
        .eq('id', lessonId);

      if (error) throw error;

      setSuccess('Lesson deleted successfully!');
      setSelectedLesson(null);
      setShowLessonForm(false);
      loadData();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      setError('Failed to delete lesson: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const startEditing = (lesson) => {
    setNewLesson({
      scenario_id: lesson.scenario_id,
      lesson_type: lesson.lesson_type,
      title: lesson.title,
      content: lesson.content,
      decision_outcome: lesson.decision_outcome || '',
      moral_principle: lesson.moral_principle || '',
      grade_level: lesson.grade_level,
      subject: lesson.subject
    });
    setSelectedLesson(lesson);
    setIsEditing(true);
    setShowLessonForm(true);
  };

  const resetForm = () => {
    setNewLesson({
      scenario_id: '',
      lesson_type: 'implicit',
      title: '',
      content: '',
      decision_outcome: '',
      moral_principle: '',
      grade_level: 'Grade 5',
      subject: 'GMRC/ESP'
    });
  };

  const cancelEditing = () => {
    resetForm();
    setIsEditing(false);
    setSelectedLesson(null);
    setShowLessonForm(false);
  };

  const getLessonTypeColor = (type) => {
    const colors = {
      implicit: 'bg-blue-100 text-blue-800',
      explicit: 'bg-green-100 text-green-800',
      consequence: 'bg-orange-100 text-orange-800',
      principle: 'bg-purple-100 text-purple-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getLessonTypeIcon = (type) => {
    const icons = {
      implicit: '💡',
      explicit: '📚',
      consequence: '⚖️',
      principle: '🎯'
    };
    return icons[type] || '📖';
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#333333] mb-2">
            Integrated Ethical Lessons
          </h1>
          <p className="text-[#4F4F4F]">
            Create and manage ethical lessons embedded within scenarios
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsEditing(false);
            setShowLessonForm(true);
          }}
          className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
        >
          <span>📝</span>
          <span>Create Lesson</span>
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

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Total Lessons</h3>
              <p className="text-3xl font-bold text-[#2F80ED] mt-2">{lessons.length}</p>
            </div>
            <div className="text-3xl">📚</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Implicit Lessons</h3>
              <p className="text-3xl font-bold text-[#56CCF2] mt-2">
                {lessons.filter(l => l.lesson_type === 'implicit').length}
              </p>
            </div>
            <div className="text-3xl">💡</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Explicit Lessons</h3>
              <p className="text-3xl font-bold text-[#27AE60] mt-2">
                {lessons.filter(l => l.lesson_type === 'explicit').length}
              </p>
            </div>
            <div className="text-3xl">📖</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Scenarios with Lessons</h3>
              <p className="text-3xl font-bold text-[#9B51E0] mt-2">
                {new Set(lessons.map(l => l.scenario_id)).size}
              </p>
            </div>
            <div className="text-3xl">🎯</div>
          </div>
        </div>
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
            </div>
          ))
        ) : lessons.length > 0 ? (
          lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 hover:shadow-xl transition-all duration-300"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-[#333333] mb-2 line-clamp-2">
                    {lesson.title}
                  </h3>
                  <div className="flex items-center space-x-2 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getLessonTypeColor(lesson.lesson_type)}`}>
                      {getLessonTypeIcon(lesson.lesson_type)} {lesson.lesson_type?.charAt(0).toUpperCase() + lesson.lesson_type?.slice(1)}
                    </span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {lesson.grade_level}
                    </span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <p className="text-[#4F4F4F] mb-4 line-clamp-3">
                {lesson.content}
              </p>

              {/* Scenario Info */}
              {lesson.scenarios && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-semibold text-[#333333] mb-1">Related Scenario:</h4>
                  <p className="text-sm text-[#4F4F4F]">{lesson.scenarios.title}</p>
                </div>
              )}

              {/* Moral Principle */}
              {lesson.moral_principle && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-[#333333] mb-1">Moral Principle:</h4>
                  <p className="text-sm text-[#4F4F4F]">{lesson.moral_principle}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-2 mt-4 pt-4 border-t border-[#E0E0E0]">
                <button
                  onClick={() => setSelectedLesson(lesson)}
                  className="flex-1 bg-[#2F80ED] hover:bg-[#2563EB] text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
                >
                  View Details
                </button>
                <button
                  onClick={() => startEditing(lesson)}
                  className="flex-1 bg-[#F2C94C] hover:bg-[#E2B93B] text-[#333333] py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteLesson(lesson.id)}
                  className="flex-1 bg-[#EB5757] hover:bg-[#DB4747] text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-3 text-center py-12">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-[#333333] mb-2">
              No Ethical Lessons Created Yet
            </h3>
            <p className="text-[#4F4F4F] mb-6">
              Create your first ethical lesson to embed learning within scenarios
            </p>
            <button
              onClick={() => {
                resetForm();
                setIsEditing(false);
                setShowLessonForm(true);
              }}
              className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Create Your First Lesson
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Lesson Modal */}
      {showLessonForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E0E0E0]">
              <h3 className="text-xl font-bold text-[#333333]">
                {isEditing ? 'Edit Ethical Lesson' : 'Create New Ethical Lesson'}
              </h3>
            </div>

            <form onSubmit={isEditing ? handleEditLesson : handleAddLesson} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Related Scenario *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newLesson.scenario_id}
                    onChange={(e) => setNewLesson({...newLesson, scenario_id: e.target.value})}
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
                    Lesson Type *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newLesson.lesson_type}
                    onChange={(e) => setNewLesson({...newLesson, lesson_type: e.target.value})}
                  >
                    {lessonTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {lessonTypes.find(t => t.value === newLesson.lesson_type)?.description}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Grade Level
                  </label>
                  <select
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newLesson.grade_level}
                    onChange={(e) => setNewLesson({...newLesson, grade_level: e.target.value})}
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
                    value={newLesson.subject}
                    onChange={(e) => setNewLesson({...newLesson, subject: e.target.value})}
                  >
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Lesson Title */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Lesson Title *
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="Enter lesson title"
                  value={newLesson.title}
                  onChange={(e) => setNewLesson({...newLesson, title: e.target.value})}
                />
              </div>

              {/* Lesson Content */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Lesson Content *
                </label>
                <textarea
                  rows="6"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="Describe the ethical lesson, its purpose, and how it relates to the scenario..."
                  value={newLesson.content}
                  onChange={(e) => setNewLesson({...newLesson, content: e.target.value})}
                />
              </div>

              {/* Decision Outcome */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Decision Outcome Context
                </label>
                <textarea
                  rows="3"
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="Describe what decision or outcome this lesson addresses..."
                  value={newLesson.decision_outcome}
                  onChange={(e) => setNewLesson({...newLesson, decision_outcome: e.target.value})}
                />
              </div>

              {/* Moral Principle */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Moral Principle
                </label>
                <textarea
                  rows="3"
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="What moral principle or value does this lesson teach?"
                  value={newLesson.moral_principle}
                  onChange={(e) => setNewLesson({...newLesson, moral_principle: e.target.value})}
                />
              </div>

              {/* Form Actions */}
              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={cancelEditing}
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
                      {isEditing ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    isEditing ? 'Update Lesson' : 'Create Lesson'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Detail Modal */}
      {selectedLesson && !isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E0E0E0]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#333333] mb-2">
                    {selectedLesson.title}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getLessonTypeColor(selectedLesson.lesson_type)}`}>
                      {getLessonTypeIcon(selectedLesson.lesson_type)} {selectedLesson.lesson_type?.charAt(0).toUpperCase() + selectedLesson.lesson_type?.slice(1)}
                    </span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {selectedLesson.grade_level}
                    </span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                      {selectedLesson.subject}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedLesson(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Lesson Content */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Lesson Content</h4>
                <p className="text-[#4F4F4F] leading-relaxed">
                  {selectedLesson.content}
                </p>
              </div>

              {/* Related Scenario */}
              {selectedLesson.scenarios && (
                <div>
                  <h4 className="text-lg font-semibold text-[#333333] mb-3">Related Scenario</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h5 className="font-semibold text-[#333333] mb-2">{selectedLesson.scenarios.title}</h5>
                    <p className="text-[#4F4F4F]">{selectedLesson.scenarios.description}</p>
                  </div>
                </div>
              )}

              {/* Decision Outcome */}
              {selectedLesson.decision_outcome && (
                <div>
                  <h4 className="text-lg font-semibold text-[#333333] mb-3">Decision Outcome Context</h4>
                  <p className="text-[#4F4F4F] leading-relaxed">
                    {selectedLesson.decision_outcome}
                  </p>
                </div>
              )}

              {/* Moral Principle */}
              {selectedLesson.moral_principle && (
                <div>
                  <h4 className="text-lg font-semibold text-[#333333] mb-3">Moral Principle</h4>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-[#4F4F4F] leading-relaxed">
                      {selectedLesson.moral_principle}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[#E0E0E0]">
              <div className="flex space-x-4">
                <button
                  onClick={() => startEditing(selectedLesson)}
                  className="flex-1 bg-[#F2C94C] hover:bg-[#E2B93B] text-[#333333] py-3 rounded-xl font-semibold transition-all duration-200"
                >
                  Edit Lesson
                </button>
                <button
                  onClick={() => setSelectedLesson(null)}
                  className="flex-1 bg-[#4F4F4F] hover:bg-[#333333] text-white py-3 rounded-xl font-semibold transition-all duration-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EthicalLessons;
