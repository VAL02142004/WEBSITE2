// ScenarioManagement.jsx
import React, { useState, useEffect } from 'react';
import { getSupabase } from '../service/supabase';
import ScenarioAnalytics from './ScenarioAnalytics';

const ScenarioManagement = () => {
  const [scenarios, setScenarios] = useState([]);
  const [showScenarioForm, setShowScenarioForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [usedScenarios, setUsedScenarios] = useState(new Set());
  const [isEditing, setIsEditing] = useState(false);
  const [viewAnalytics, setViewAnalytics] = useState(false);

  const [newScenario, setNewScenario] = useState({
    title: '',
    description: '',
    category: '',
    difficulty: 'beginner',
    core_values: [],
    learning_objectives: '',
    materials_needed: '',
    estimated_duration: '',
    assessment_criteria: '',
    tags: []
  });

  // Core values for GMRC/ESP
  const coreValues = [
    'Empathy',
    'Respect',
    'Honesty',
    'Responsibility',
    'Cooperation',
    'Perseverance',
    'Kindness',
    'Fairness'
  ];

  const categories = [
    'Moral Dilemmas',
    'Social Interactions',
    'Personal Development',
    'Community Awareness',
    'Digital Citizenship',
    'Environmental Ethics'
  ];

  const difficultyLevels = [
    { value: 'beginner', label: 'Beginner', color: 'bg-green-500' },
    { value: 'intermediate', label: 'Intermediate', color: 'bg-yellow-500' },
    { value: 'advanced', label: 'Advanced', color: 'bg-red-500' }
  ];

  // Load scenarios from Supabase
  const loadScenarios = async () => {
    try {
      setIsLoading(true);
      const supabaseClient = getSupabase();
      const { data, error } = await supabaseClient
        .from('scenarios')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setScenarios(data || []);
    } catch (error) {
      console.error('Error loading scenarios:', error);
      setError('Failed to load scenarios: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadScenarios();
    // Load used scenarios from localStorage
    const savedUsedScenarios = localStorage.getItem('usedScenarios');
    if (savedUsedScenarios) {
      setUsedScenarios(new Set(JSON.parse(savedUsedScenarios)));
    }
  }, []);

  const handleAddScenario = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validate required fields
      if (!newScenario.title || !newScenario.description || !newScenario.category) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      // Parse assessment_criteria if it's a JSON string
      let assessmentCriteria = newScenario.assessment_criteria;
      if (typeof assessmentCriteria === 'string' && assessmentCriteria.trim().startsWith('{')) {
        try {
          assessmentCriteria = JSON.parse(assessmentCriteria);
        } catch {
          console.warn('Assessment criteria is not valid JSON, storing as string');
        }
      }

      const scenarioData = {
        title: newScenario.title,
        description: newScenario.description,
        category: newScenario.category,
        difficulty: newScenario.difficulty,
        core_values: newScenario.core_values,
        learning_objectives: newScenario.learning_objectives,
        materials_needed: newScenario.materials_needed,
        estimated_duration: newScenario.estimated_duration,
        assessment_criteria: assessmentCriteria,
        tags: newScenario.tags,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const supabaseClient = getSupabase();
      const { error } = await supabaseClient
        .from('scenarios')
        .insert([scenarioData]);

      if (error) throw error;

      setSuccess('Scenario created successfully!');
      resetForm();
      setShowScenarioForm(false);
      loadScenarios(); // Reload scenarios
    } catch (error) {
      console.error('Error creating scenario:', error);
      setError('Failed to create scenario: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditScenario = async (e) => {
    e.preventDefault();
    if (!selectedScenario) return;

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validate required fields
      if (!newScenario.title || !newScenario.description || !newScenario.category) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      // Parse assessment_criteria if it's a JSON string
      let assessmentCriteria = newScenario.assessment_criteria;
      if (typeof assessmentCriteria === 'string' && assessmentCriteria.trim().startsWith('{')) {
        try {
          assessmentCriteria = JSON.parse(assessmentCriteria);
        } catch {
          console.warn('Assessment criteria is not valid JSON, storing as string');
        }
      }

      const scenarioData = {
        title: newScenario.title,
        description: newScenario.description,
        category: newScenario.category,
        difficulty: newScenario.difficulty,
        core_values: newScenario.core_values,
        learning_objectives: newScenario.learning_objectives,
        materials_needed: newScenario.materials_needed,
        estimated_duration: newScenario.estimated_duration,
        assessment_criteria: assessmentCriteria,
        tags: newScenario.tags,
        updated_at: new Date().toISOString()
      };

      const supabaseClient = getSupabase();
      const { error } = await supabaseClient
        .from('scenarios')
        .update(scenarioData)
        .eq('id', selectedScenario.id);

      if (error) throw error;

      setSuccess('Scenario updated successfully!');
      resetForm();
      setShowScenarioForm(false);
      setSelectedScenario(null);
      setIsEditing(false);
      loadScenarios(); // Reload scenarios
    } catch (error) {
      console.error('Error updating scenario:', error);
      setError('Failed to update scenario: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteScenario = async (scenarioId) => {
    if (!window.confirm('Are you sure you want to delete this scenario? This action cannot be undone.')) {
      return;
    }

    try {
      setIsLoading(true);
      const supabaseClient = getSupabase();
      const { error } = await supabaseClient
        .from('scenarios')
        .delete()
        .eq('id', scenarioId);

      if (error) throw error;

      setSuccess('Scenario deleted successfully!');
      
      // Remove from used scenarios if it was used
      const newUsedScenarios = new Set(usedScenarios);
      newUsedScenarios.delete(scenarioId);
      setUsedScenarios(newUsedScenarios);
      localStorage.setItem('usedScenarios', JSON.stringify([...newUsedScenarios]));

      // Close modals if open
      setSelectedScenario(null);
      setIsEditing(false);
      setShowScenarioForm(false);
      
      loadScenarios(); // Reload scenarios
    } catch (error) {
      console.error('Error deleting scenario:', error);
      setError('Failed to delete scenario: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseScenario = (scenario) => {
    try {
      // Add scenario to used scenarios
      const newUsedScenarios = new Set(usedScenarios);
      newUsedScenarios.add(scenario.id);
      setUsedScenarios(newUsedScenarios);
      
      // Save to localStorage
      localStorage.setItem('usedScenarios', JSON.stringify([...newUsedScenarios]));
      
      // Show success message
      setSuccess(`Scenario "${scenario.title}" is now being used in your lesson!`);
      
      // Close modal if open
      if (selectedScenario) {
        setSelectedScenario(null);
      }
      
      console.log('Using scenario:', scenario);
      
      setTimeout(() => {
        // You can add navigation or other actions here
      }, 1000);
      
    } catch {
      console.error('Error using scenario');
      setError('Failed to use scenario');
    }
  };

  const handleCoreValueToggle = (value) => {
    setNewScenario(prev => ({
      ...prev,
      core_values: prev.core_values.includes(value)
        ? prev.core_values.filter(v => v !== value)
        : [...prev.core_values, value]
    }));
  };

  const handleTagInput = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      e.preventDefault();
      const newTag = e.target.value.trim();
      if (!newScenario.tags.includes(newTag)) {
        setNewScenario(prev => ({
          ...prev,
          tags: [...prev.tags, newTag]
        }));
      }
      e.target.value = '';
    }
  };

  const removeTag = (tagToRemove) => {
    setNewScenario(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const getDifficultyColor = (difficulty) => {
    const level = difficultyLevels.find(d => d.value === difficulty);
    return level ? level.color : 'bg-gray-500';
  };

  const isScenarioUsed = (scenarioId) => {
    return usedScenarios.has(scenarioId);
  };

  // Reset form to initial state
  const resetForm = () => {
    setNewScenario({
      title: '',
      description: '',
      category: '',
      difficulty: 'beginner',
      core_values: [],
      learning_objectives: '',
      materials_needed: '',
      estimated_duration: '',
      assessment_criteria: '',
      tags: []
    });
  };

  // Start editing a scenario
  const startEditing = (scenario) => {
    setNewScenario({
      title: scenario.title || '',
      description: scenario.description || '',
      category: scenario.category || '',
      difficulty: scenario.difficulty || 'beginner',
      core_values: scenario.core_values || [],
      learning_objectives: scenario.learning_objectives || '',
      materials_needed: scenario.materials_needed || '',
      estimated_duration: scenario.estimated_duration || '',
      assessment_criteria: scenario.assessment_criteria || '',
      tags: scenario.tags || []
    });
    setSelectedScenario(scenario);
    setIsEditing(true);
    setShowScenarioForm(true);
  };

  // Cancel editing
  const cancelEditing = () => {
    resetForm();
    setIsEditing(false);
    setSelectedScenario(null);
    setShowScenarioForm(false);
  };

  // Fixed function to safely render assessment criteria
  const renderAssessmentCriteria = (criteria) => {
    if (!criteria) return null;
    
    try {
      // If it's already an object
      if (typeof criteria === 'object' && criteria !== null) {
        return (
          <div className="space-y-2">
            {Object.entries(criteria).map(([key, value]) => (
              <div key={key} className="flex justify-between items-center">
                <span className="text-sm font-medium text-[#333333] capitalize">
                  {key.replace('_', ' ')}:
                </span>
                <span className="text-sm text-[#4F4F4F]">{value}/10</span>
              </div>
            ))}
          </div>
        );
      }
      
      // If it's a JSON string
      if (typeof criteria === 'string') {
        const parsed = JSON.parse(criteria);
        return (
          <div className="space-y-2">
            {Object.entries(parsed).map(([key, value]) => (
              <div key={key} className="flex justify-between items-center">
                <span className="text-sm font-medium text-[#333333] capitalize">
                  {key.replace('_', ' ')}:
                </span>
                <span className="text-sm text-[#4F4F4F]">{value}/10</span>
              </div>
            ))}
          </div>
        );
      }
      
      // If it's just a plain string
      return <p className="text-[#4F4F4F] leading-relaxed">{criteria}</p>;
    } catch {
      // If parsing fails, render as plain text
      return <p className="text-[#4F4F4F] leading-relaxed">{String(criteria)}</p>;
    }
  };

  const getScenarioStats = () => {
    const stats = {
      total: scenarios.length,
      byCategory: {},
      byDifficulty: {
        beginner: 0,
        intermediate: 0,
        advanced: 0
      },
      byCoreValue: {},
      used: usedScenarios.size
    };

    scenarios.forEach(scenario => {
      // Count by category
      stats.byCategory[scenario.category] = (stats.byCategory[scenario.category] || 0) + 1;
      
      // Count by difficulty
      stats.byDifficulty[scenario.difficulty] = (stats.byDifficulty[scenario.difficulty] || 0) + 1;
      
      // Count by core values - FIX: Check if core_values exists and is an array
      if (scenario.core_values && Array.isArray(scenario.core_values)) {
        scenario.core_values.forEach(value => {
          stats.byCoreValue[value] = (stats.byCoreValue[value] || 0) + 1;
        });
      }
    });

    return stats;
  };

  const stats = getScenarioStats();

  // Safe render functions for arrays
  const renderCoreValues = (coreValues) => {
    if (!coreValues || !Array.isArray(coreValues)) return null;
    
    return coreValues.map((value) => (
      <span
        key={value}
        className="px-2 py-1 bg-gradient-to-r from-[#EAF2FD] to-[#F0F7FF] text-[#2F80ED] rounded-lg text-xs font-medium"
      >
        {value}
      </span>
    ));
  };

  const renderTags = (tags) => {
    if (!tags || !Array.isArray(tags)) return null;
    
    return tags.map((tag, index) => (
      <span
        key={index}
        className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
      >
        #{tag}
      </span>
    ));
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#333333] mb-2">
            Scenario Management
          </h1>
          <p className="text-[#4F4F4F]">
            Create and manage ethical scenarios for GMRC/ESP lessons
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsEditing(false);
            setShowScenarioForm(true);
          }}
          className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
        >
          <span>➕</span>
          <span>Create Scenario</span>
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

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Total Scenarios</h3>
              <p className="text-3xl font-bold text-[#2F80ED] mt-2">{stats.total}</p>
            </div>
            <div className="text-3xl">📚</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Used Scenarios</h3>
              <p className="text-3xl font-bold text-[#9B51E0] mt-2">{stats.used}</p>
            </div>
            <div className="text-3xl">🎯</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Beginner</h3>
              <p className="text-3xl font-bold text-[#27AE60] mt-2">{stats.byDifficulty.beginner}</p>
            </div>
            <div className="text-3xl">🟢</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Intermediate</h3>
              <p className="text-3xl font-bold text-[#F2C94C] mt-2">{stats.byDifficulty.intermediate}</p>
            </div>
            <div className="text-3xl">🟡</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#333333]">Advanced</h3>
              <p className="text-3xl font-bold text-[#EB5757] mt-2">{stats.byDifficulty.advanced}</p>
            </div>
            <div className="text-3xl">🔴</div>
          </div>
        </div>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          // Loading state
          Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
              <div className="flex space-x-2 mb-2">
                <div className="h-6 bg-gray-200 rounded flex-1"></div>
                <div className="h-6 bg-gray-200 rounded flex-1"></div>
              </div>
            </div>
          ))
        ) : scenarios.length > 0 ? (
          scenarios.map((scenario) => (
            <div
              key={scenario.id}
              className={`bg-white rounded-2xl shadow-lg border border-[#E0E0E0]/50 p-6 hover:shadow-xl transition-all duration-300 ${
                isScenarioUsed(scenario.id) ? 'ring-2 ring-green-500' : ''
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-[#333333] mb-2 line-clamp-2">
                    {scenario.title}
                  </h3>
                  <div className="flex items-center space-x-2 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${getDifficultyColor(scenario.difficulty)}`}>
                      {scenario.difficulty?.charAt(0).toUpperCase() + scenario.difficulty?.slice(1) || 'Unknown'}
                    </span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {scenario.category || 'Uncategorized'}
                    </span>
                    {isScenarioUsed(scenario.id) && (
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                        Used
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-[#4F4F4F] mb-4 line-clamp-3">
                {scenario.description}
              </p>

              {/* Core Values */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-[#333333] mb-2">Core Values:</h4>
                <div className="flex flex-wrap gap-1">
                  {renderCoreValues(scenario.core_values)}
                </div>
              </div>

              {/* Metadata */}
              <div className="space-y-2 text-sm text-[#4F4F4F]">
                {scenario.estimated_duration && (
                  <div className="flex items-center space-x-2">
                    <span>⏱️</span>
                    <span>{scenario.estimated_duration}</span>
                  </div>
                )}
                {scenario.learning_objectives && (
                  <div className="flex items-start space-x-2">
                    <span>🎯</span>
                    <span className="line-clamp-2">{scenario.learning_objectives}</span>
                  </div>
                )}
              </div>

              {/* Tags */}
              {scenario.tags && scenario.tags.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[#E0E0E0]">
                  <div className="flex flex-wrap gap-1">
                    {renderTags(scenario.tags)}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-2 mt-4 pt-4 border-t border-[#E0E0E0]">
                <button
                  onClick={() => {
                    setViewAnalytics(false);
                    setSelectedScenario(scenario);
                  }}
                  className="flex-1 bg-[#2F80ED] hover:bg-[#2563EB] text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
                >
                  View Details
                </button>
                <button 
                  onClick={() => handleUseScenario(scenario)}
                  disabled={isScenarioUsed(scenario.id)}
                  className={`py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isScenarioUsed(scenario.id)
                      ? 'bg-green-600 text-white cursor-default'
                      : 'bg-[#4F4F4F] hover:bg-[#333333] text-white'
                  }`}
                >
                  {isScenarioUsed(scenario.id) ? 'Used' : 'Use Scenario'}
                </button>
              </div>

              {/* Edit and Delete Buttons */}
              <div className="flex space-x-2 mt-2">
                <button
                  onClick={() => startEditing(scenario)}
                  className="flex-1 bg-[#F2C94C] hover:bg-[#E2B93B] text-[#333333] py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteScenario(scenario.id)}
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
              No Scenarios Created Yet
            </h3>
            <p className="text-[#4F4F4F] mb-6">
              Create your first ethical scenario to get started with GMRC/ESP lessons
            </p>
            <button
              onClick={() => {
                resetForm();
                setIsEditing(false);
                setShowScenarioForm(true);
              }}
              className="bg-gradient-to-r from-[#2F80ED] to-[#56CCF2] hover:from-[#2563EB] hover:to-[#4EC0E4] text-white py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Create Your First Scenario
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Scenario Modal */}
      {showScenarioForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E0E0E0]">
              <h3 className="text-xl font-bold text-[#333333]">
                {isEditing ? 'Edit Scenario' : 'Create New Scenario'}
              </h3>
            </div>

            <form onSubmit={isEditing ? handleEditScenario : handleAddScenario} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Scenario Title *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    placeholder="Enter scenario title"
                    value={newScenario.title}
                    onChange={(e) => setNewScenario({...newScenario, title: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Category *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newScenario.category}
                    onChange={(e) => setNewScenario({...newScenario, category: e.target.value})}
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Difficulty Level
                  </label>
                  <select
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    value={newScenario.difficulty}
                    onChange={(e) => setNewScenario({...newScenario, difficulty: e.target.value})}
                  >
                    {difficultyLevels.map(level => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                    Estimated Duration
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                    placeholder="e.g., 45 minutes"
                    value={newScenario.estimated_duration}
                    onChange={(e) => setNewScenario({...newScenario, estimated_duration: e.target.value})}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Scenario Description *
                </label>
                <textarea
                  rows="4"
                  required
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="Describe the ethical scenario, situation, or dilemma..."
                  value={newScenario.description}
                  onChange={(e) => setNewScenario({...newScenario, description: e.target.value})}
                />
              </div>

              {/* Core Values */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Core Values Addressed
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {coreValues.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => handleCoreValueToggle(value)}
                      className={`py-2 px-3 rounded-lg border transition-all text-sm ${
                        newScenario.core_values.includes(value)
                          ? 'bg-blue-500 text-white border-blue-500'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Selected: {newScenario.core_values.join(', ') || 'None'}
                </p>
              </div>

              {/* Learning Objectives */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Learning Objectives
                </label>
                <textarea
                  rows="3"
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="What should students learn from this scenario?"
                  value={newScenario.learning_objectives}
                  onChange={(e) => setNewScenario({...newScenario, learning_objectives: e.target.value})}
                />
              </div>

              {/* Assessment Criteria */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Assessment Criteria
                </label>
                <textarea
                  rows="3"
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder='How will student responses be evaluated? Use JSON format: {"honesty": 10, "empathy": 8, "responsibility": 9} or plain text'
                  value={newScenario.assessment_criteria}
                  onChange={(e) => setNewScenario({...newScenario, assessment_criteria: e.target.value})}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter as JSON object (e.g., {"{"}"honesty": 10, "empathy": 8{"}"}) or plain text description
                </p>
              </div>

              {/* Materials Needed */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Materials Needed
                </label>
                <textarea
                  rows="2"
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="List any required materials or resources"
                  value={newScenario.materials_needed}
                  onChange={(e) => setNewScenario({...newScenario, materials_needed: e.target.value})}
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-semibold text-[#4F4F4F] mb-2">
                  Tags
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-[#E0E0E0] rounded-xl focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent bg-white text-[#333333]"
                  placeholder="Type a tag and press Enter"
                  onKeyDown={handleTagInput}
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {newScenario.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="flex items-center space-x-1 bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="text-gray-500 hover:text-gray-700 ml-1"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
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
                    isEditing ? 'Update Scenario' : 'Create Scenario'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Scenario Detail Modal */}
      {selectedScenario && !isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E0E0E0]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#333333] mb-2">
                    {selectedScenario.title}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${getDifficultyColor(selectedScenario.difficulty)}`}>
                      {selectedScenario.difficulty?.charAt(0).toUpperCase() + selectedScenario.difficulty?.slice(1) || 'Unknown'}
                    </span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      {selectedScenario.category || 'Uncategorized'}
                    </span>
                    {isScenarioUsed(selectedScenario.id) && (
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                        Used
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedScenario(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="px-6 border-b border-[#E0E0E0]">
              <div className="flex space-x-4">
                <button
                  onClick={() => setViewAnalytics(false)}
                  className={`py-3 px-4 font-semibold border-b-2 transition-colors ${
                    !viewAnalytics
                      ? 'border-[#2F80ED] text-[#2F80ED]'
                      : 'border-transparent text-gray-500 hover:text-[#2F80ED]'
                  }`}
                >
                  Details
                </button>
                <button
                  onClick={() => setViewAnalytics(true)}
                  className={`py-3 px-4 font-semibold border-b-2 transition-colors ${
                    viewAnalytics
                      ? 'border-[#2F80ED] text-[#2F80ED]'
                      : 'border-transparent text-gray-500 hover:text-[#2F80ED]'
                  }`}
                >
                  Game Analytics
                </button>
              </div>
            </div>

            <div className="p-6">
              {viewAnalytics ? (
                /* Analytics View */
                <ScenarioAnalytics
                  scenarioId={selectedScenario.id}
                  scenarioTitle={selectedScenario.title}
                />
              ) : (
                /* Details View */
                <div className="space-y-6">
                  {/* Description */}
                  <div>
                    <h4 className="text-lg font-semibold text-[#333333] mb-3">Scenario Description</h4>
                    <p className="text-[#4F4F4F] leading-relaxed">
                      {selectedScenario.description}
                    </p>
                  </div>

              {/* Core Values */}
              <div>
                <h4 className="text-lg font-semibold text-[#333333] mb-3">Core Values</h4>
                <div className="flex flex-wrap gap-2">
                  {renderCoreValues(selectedScenario.core_values)}
                </div>
              </div>

              {/* Learning Objectives */}
              {selectedScenario.learning_objectives && (
                <div>
                  <h4 className="text-lg font-semibold text-[#333333] mb-3">Learning Objectives</h4>
                  <p className="text-[#4F4F4F] leading-relaxed">
                    {selectedScenario.learning_objectives}
                  </p>
                </div>
              )}

              {/* Assessment Criteria - FIXED */}
              {selectedScenario.assessment_criteria && (
                <div>
                  <h4 className="text-lg font-semibold text-[#333333] mb-3">Assessment Criteria</h4>
                  {renderAssessmentCriteria(selectedScenario.assessment_criteria)}
                </div>
              )}

              {/* Materials and Duration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedScenario.materials_needed && (
                  <div>
                    <h4 className="text-lg font-semibold text-[#333333] mb-3">Materials Needed</h4>
                    <p className="text-[#4F4F4F] leading-relaxed">
                      {selectedScenario.materials_needed}
                    </p>
                  </div>
                )}
                {selectedScenario.estimated_duration && (
                  <div>
                    <h4 className="text-lg font-semibold text-[#333333] mb-3">Estimated Duration</h4>
                    <p className="text-[#4F4F4F] leading-relaxed">
                      {selectedScenario.estimated_duration}
                    </p>
                  </div>
                )}
              </div>

                  {/* Tags */}
                  {selectedScenario.tags && selectedScenario.tags.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-[#333333] mb-3">Tags</h4>
                      <div className="flex flex-wrap gap-2">
                        {renderTags(selectedScenario.tags)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[#E0E0E0]">
              <div className="flex space-x-4">
                <button
                  onClick={() => startEditing(selectedScenario)}
                  className="flex-1 bg-[#F2C94C] hover:bg-[#E2B93B] text-[#333333] py-3 rounded-xl font-semibold transition-all duration-200"
                >
                  Edit Scenario
                </button>
                <button 
                  onClick={() => handleUseScenario(selectedScenario)}
                  disabled={isScenarioUsed(selectedScenario.id)}
                  className={`flex-1 py-3 rounded-xl font-semibold transition-all duration-200 ${
                    isScenarioUsed(selectedScenario.id)
                      ? 'bg-green-600 text-white cursor-default'
                      : 'bg-[#2F80ED] hover:bg-[#2563EB] text-white'
                  }`}
                >
                  {isScenarioUsed(selectedScenario.id) ? 'Scenario Used' : 'Use This Scenario'}
                </button>
                <button
                  onClick={() => setSelectedScenario(null)}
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

export default ScenarioManagement;