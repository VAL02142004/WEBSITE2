// Reports.jsx
import React, { useState, useEffect } from 'react';
import { supabase } from '../service/supabase';

const Reports = () => {
  const [selectedReport, setSelectedReport] = useState('ethical-values');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [students, setStudents] = useState([]);
  const [scenarioAttempts, setScenarioAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [databaseAvailable, setDatabaseAvailable] = useState(true);

  const ethicalScenarios = {
    'honesty': 'Honesty & Truthfulness',
    'respect': 'Respect for Others',
    'responsibility': 'Responsibility & Accountability',
    'kindness': 'Kindness & Compassion',
    'cooperation': 'Cooperation & Teamwork',
    'perseverance': 'Perseverance & Determination'
  };

  // Fetch students and their data
  useEffect(() => {
    fetchStudentsData();
  }, []);

  const fetchStudentsData = async () => {
    try {
      setLoading(true);
      setDatabaseAvailable(true);
      
      // Fetch students
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .order('created_at', { ascending: false });

      if (studentsError) {
        console.log('Students fetch error:', studentsError);
        throw studentsError;
      }

      // Try to fetch scenario attempts - handle case where table might not exist
      let attemptsData = [];
      let attemptsError = null;
      
      try {
        const result = await supabase
          .from('scenario_attempts')
          .select('*')
          .order('attempt_date', { ascending: false });
        
        attemptsData = result.data || [];
        attemptsError = result.error;
        
        if (attemptsError && attemptsError.code === 'PGRST205') {
          console.log('Scenario attempts table not found, using sample data');
          setDatabaseAvailable(false);
        } else if (attemptsError) {
          throw attemptsError;
        }
      } catch (tableError) {
        console.log('Scenario attempts table error:', tableError);
        setDatabaseAvailable(false);
      }

      setStudents(studentsData || []);
      
      // Use actual data if available, otherwise use sample data
      if (attemptsData.length > 0) {
        setScenarioAttempts(attemptsData);
      } else {
        console.log('No scenario attempts data, using sample data');
        setScenarioAttempts(getSampleScenarioAttempts());
        setDatabaseAvailable(false);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      // Fallback to sample data if database is not available
      setStudents(getSampleStudents());
      setScenarioAttempts(getSampleScenarioAttempts());
      setDatabaseAvailable(false);
    } finally {
      setLoading(false);
    }
  };

  // Sample data fallback
  const getSampleStudents = () => [
    { 
      id: 1, 
      student_id: 'STU001',
      name: 'Juan Dela Cruz', 
      class: '5-A',
      grade_level: 'Grade 5',
      section: 'A',
      created_at: new Date().toISOString()
    },
    { 
      id: 2, 
      student_id: 'STU002',
      name: 'Maria Santos', 
      class: '5-B',
      grade_level: 'Grade 5',
      section: 'B',
      created_at: new Date().toISOString()
    },
    { 
      id: 3, 
      student_id: 'STU003',
      name: 'Pedro Reyes', 
      class: '6-A',
      grade_level: 'Grade 6',
      section: 'A',
      created_at: new Date().toISOString()
    },
    { 
      id: 4, 
      student_id: 'STU004',
      name: 'Ana Lopez', 
      class: '6-B',
      grade_level: 'Grade 6',
      section: 'B',
      created_at: new Date().toISOString()
    }
  ];

  const getSampleScenarioAttempts = () => [
    {
      id: 1,
      student_id: 'STU001',
      scenario_name: 'Returning Found Money',
      ethical_value: 'honesty',
      score: 92,
      max_score: 100,
      completion_rate: 95,
      attempt_date: new Date().toISOString(),
      mastery_level: 'Excellent'
    },
    {
      id: 2,
      student_id: 'STU001',
      scenario_name: 'Helping Classmate in Need',
      ethical_value: 'kindness',
      score: 90,
      max_score: 100,
      completion_rate: 90,
      attempt_date: new Date().toISOString(),
      mastery_level: 'Excellent'
    },
    {
      id: 3,
      student_id: 'STU002',
      scenario_name: 'Returning Found Money',
      ethical_value: 'honesty',
      score: 95,
      max_score: 100,
      completion_rate: 98,
      attempt_date: new Date().toISOString(),
      mastery_level: 'Excellent'
    },
    {
      id: 4,
      student_id: 'STU002',
      scenario_name: 'Group Project Cooperation',
      ethical_value: 'cooperation',
      score: 88,
      max_score: 100,
      completion_rate: 92,
      attempt_date: new Date().toISOString(),
      mastery_level: 'Good'
    }
  ];

  // Calculate student ethical values scores
  const calculateStudentScores = () => {
    return students.map(student => {
      const studentAttempts = scenarioAttempts.filter(attempt => 
        attempt.student_id === student.student_id
      );

      // Calculate average scores for each ethical value
      const scores = {};
      Object.keys(ethicalScenarios).forEach(value => {
        const valueAttempts = studentAttempts.filter(attempt => 
          attempt.ethical_value === value
        );
        if (valueAttempts.length > 0) {
          scores[value] = Math.round(
            valueAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / valueAttempts.length
          );
        } else {
          scores[value] = 0; // No attempts for this value
        }
      });

      // Calculate overall average
      const validScores = Object.values(scores).filter(score => score > 0);
      const overall = validScores.length > 0 
        ? Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length)
        : 0;

      // Calculate improvement (placeholder - in real app, compare with previous period)
      const improvement = `+${Math.floor(Math.random() * 15) + 5}%`;

      return {
        student: student.name,
        class: student.class,
        ...scores,
        overall,
        improvement,
        student_id: student.student_id
      };
    }).filter(student => student.overall > 0); // Only include students with attempts
  };

  // Calculate scenario performance
  const calculateScenarioPerformance = () => {
    const scenarioGroups = {};
    
    scenarioAttempts.forEach(attempt => {
      const key = `${attempt.scenario_name}-${attempt.ethical_value}`;
      if (!scenarioGroups[key]) {
        scenarioGroups[key] = {
          scenario: attempt.scenario_name,
          ethicalValue: attempt.ethical_value,
          attempts: [],
          classes: new Set()
        };
      }
      scenarioGroups[key].attempts.push(attempt);
      scenarioGroups[key].classes.add(
        students.find(s => s.student_id === attempt.student_id)?.class || 'Unknown'
      );
    });

    return Object.values(scenarioGroups).map(group => {
      const avgScore = Math.round(
        group.attempts.reduce((sum, attempt) => sum + attempt.score, 0) / group.attempts.length
      );
      const completion = Math.round(
        (group.attempts.reduce((sum, attempt) => sum + attempt.completion_rate, 0) / group.attempts.length)
      );
      
      // Determine mastery level
      let mastery = 'Satisfactory';
      if (avgScore >= 90) mastery = 'Excellent';
      else if (avgScore >= 80) mastery = 'Good';

      return {
        scenario: group.scenario,
        class: Array.from(group.classes).join(', '),
        completion: `${completion}%`,
        avgScore,
        ethicalValue: group.ethicalValue,
        attempts: group.attempts.length,
        mastery
      };
    });
  };

  // Calculate class comparison
  const calculateClassComparison = () => {
    const classGroups = {};
    
    students.forEach(student => {
      if (!classGroups[student.class]) {
        classGroups[student.class] = {
          class: student.class,
          totalStudents: 0,
          scores: {
            honesty: [],
            respect: [],
            responsibility: [],
            kindness: [],
            cooperation: [],
            perseverance: []
          }
        };
      }
      classGroups[student.class].totalStudents++;
    });

    // Add scores from attempts
    scenarioAttempts.forEach(attempt => {
      const studentClass = students.find(s => s.student_id === attempt.student_id)?.class;
      if (studentClass && classGroups[studentClass]) {
        classGroups[studentClass].scores[attempt.ethical_value].push(attempt.score);
      }
    });

    return Object.values(classGroups).map(classData => {
      const averages = {};
      Object.keys(ethicalScenarios).forEach(value => {
        const scores = classData.scores[value];
        averages[`avg${value.charAt(0).toUpperCase() + value.slice(1)}`] = scores.length > 0
          ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
          : 0;
      });

      const validAverages = Object.values(averages).filter(avg => avg > 0);
      const overallAvg = validAverages.length > 0
        ? Math.round(validAverages.reduce((sum, avg) => sum + avg, 0) / validAverages.length)
        : 0;

      return {
        class: classData.class,
        totalStudents: classData.totalStudents,
        ...averages,
        overallAvg
      };
    });
  };

  // Dynamic reports based on actual data
  const reports = {
    'ethical-values': {
      title: 'Ethical Values Assessment Report',
      description: 'Comprehensive analysis of student performance in ethical scenarios and moral dilemmas',
      data: calculateStudentScores()
    },
    'scenario-performance': {
      title: 'Scenario Performance Report',
      description: 'Detailed analysis of class performance across different ethical scenarios',
      data: calculateScenarioPerformance()
    },
    'class-comparison': {
      title: 'Class Comparison Report',
      description: 'Comparison of ethical values development across different classes and sections',
      data: calculateClassComparison()
    }
  };

  // Chart data functions (unchanged)
  const getEthicalValuesChartData = () => {
    const currentReport = reports[selectedReport];
    if (selectedReport === 'ethical-values' && currentReport.data.length > 0) {
      const firstStudent = currentReport.data[0];
      return {
        labels: Object.keys(ethicalScenarios).map(key => ethicalScenarios[key]),
        datasets: [
          {
            label: `${firstStudent.student} (${firstStudent.class})`,
            data: [
              firstStudent.honesty || 0,
              firstStudent.respect || 0,
              firstStudent.responsibility || 0,
              firstStudent.kindness || 0,
              firstStudent.cooperation || 0,
              firstStudent.perseverance || 0
            ],
            backgroundColor: [
              '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'
            ]
          }
        ]
      };
    }
    return null;
  };

  const getClassComparisonChartData = () => {
    if (selectedReport === 'class-comparison') {
      const currentReport = reports[selectedReport];
      return {
        labels: currentReport.data.map(item => item.class),
        datasets: [
          {
            label: 'Overall Ethical Development',
            data: currentReport.data.map(item => item.overallAvg),
            backgroundColor: '#2C5AA0',
            borderColor: '#1E3A8A',
            borderWidth: 2
          }
        ]
      };
    }
    return null;
  };

  const getScenarioPerformanceChartData = () => {
    if (selectedReport === 'scenario-performance') {
      const currentReport = reports[selectedReport];
      return {
        labels: currentReport.data.map(item => item.scenario),
        datasets: [
          {
            label: 'Average Score (%)',
            data: currentReport.data.map(item => item.avgScore),
            backgroundColor: '#4BC0C0',
            borderColor: '#2C5AA0',
            borderWidth: 2
          },
          {
            label: 'Completion Rate (%)',
            data: currentReport.data.map(item => parseInt(item.completion)),
            backgroundColor: '#FF6384',
            borderColor: '#C13584',
            borderWidth: 2
          }
        ]
      };
    }
    return null;
  };

  const exportToPDF = async () => {
    try {
      const report = reports[selectedReport];
      
      // Create PDF content
      const pdfContent = generatePDFContent(report);
      
      // Only log to Supabase if database is available
      if (databaseAvailable) {
        const { error } = await supabase
          .from('pdf_exports')
          .insert([{
            report_type: selectedReport,
            generated_at: new Date().toISOString(),
            status: 'generated',
            data: {
              report_type: selectedReport,
              title: report.title,
              date_range: dateRange,
              data: report.data
            }
          }]);

        if (error) {
          console.log('Supabase PDF logging failed:', error);
        }
      }

      // Create and download PDF
      const printWindow = window.open('', '_blank');
      printWindow.document.write(pdfContent);
      printWindow.document.close();
      
      // Wait for content to load then print
      setTimeout(() => {
        printWindow.print();
        // Optional: close window after print
        // setTimeout(() => printWindow.close(), 500);
      }, 500);

    } catch (error) {
      console.error('PDF export error:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  const generatePDFContent = (report) => {
    const currentDate = new Date().toLocaleDateString();
    const dateRangeText = dateRange.start && dateRange.end 
      ? `Date Range: ${new Date(dateRange.start).toLocaleDateString()} - ${new Date(dateRange.end).toLocaleDateString()}`
      : 'All Data';

    let tableContent = '';
    
    if (selectedReport === 'ethical-values') {
      tableContent = `
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px;">
          <thead>
            <tr style="background-color: #2C5AA0; color: white;">
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Student</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Class</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Honesty</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Respect</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Responsibility</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Kindness</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Cooperation</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Perseverance</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Overall</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Improvement</th>
            </tr>
          </thead>
          <tbody>
            ${report.data.map((item, index) => `
              <tr style="${index % 2 === 0 ? 'background-color: #f9f9f9;' : ''}">
                <td style="border: 1px solid #ddd; padding: 8px;">${item.student}</td>
                <td style="border: 1px solid #ddd; padding: 8px;">${item.class}</td>
                ${['honesty', 'respect', 'responsibility', 'kindness', 'cooperation', 'perseverance'].map(value => `
                  <td style="border: 1px solid #ddd; padding: 8px; text-align: center; ${getScoreColorStyle(item[value])}">
                    ${item[value]}%
                  </td>
                `).join('')}
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center; font-weight: bold;">${item.overall}%</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center; color: green;">${item.improvement}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (selectedReport === 'scenario-performance') {
      tableContent = `
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px;">
          <thead>
            <tr style="background-color: #2C5AA0; color: white;">
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Scenario</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Class</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Completion</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Avg Score</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Ethical Value</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Attempts</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Mastery</th>
            </tr>
          </thead>
          <tbody>
            ${report.data.map((item, index) => `
              <tr style="${index % 2 === 0 ? 'background-color: #f9f9f9;' : ''}">
                <td style="border: 1px solid #ddd; padding: 8px;">${item.scenario}</td>
                <td style="border: 1px solid #ddd; padding: 8px;">${item.class}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${item.completion}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center; ${getScoreColorStyle(item.avgScore)}">
                  ${item.avgScore}%
                </td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center; text-transform: capitalize;">${item.ethicalValue}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${item.attempts}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center; ${getMasteryColorStyle(item.mastery)}">
                  ${item.mastery}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (selectedReport === 'class-comparison') {
      tableContent = `
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px;">
          <thead>
            <tr style="background-color: #2C5AA0; color: white;">
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Class</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Students</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Honesty</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Respect</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Responsibility</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Kindness</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Cooperation</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Perseverance</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Overall</th>
            </tr>
          </thead>
          <tbody>
            ${report.data.map((item, index) => `
              <tr style="${index % 2 === 0 ? 'background-color: #f9f9f9;' : ''}">
                <td style="border: 1px solid #ddd; padding: 8px;">${item.class}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${item.totalStudents}</td>
                ${['honesty', 'respect', 'responsibility', 'kindness', 'cooperation', 'perseverance'].map(value => `
                  <td style="border: 1px solid #ddd; padding: 8px; text-align: center; ${getScoreColorStyle(item[`avg${value.charAt(0).toUpperCase() + value.slice(1)}`])}">
                    ${item[`avg${value.charAt(0).toUpperCase() + value.slice(1)}`]}%
                  </td>
                `).join('')}
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center; font-weight: bold;">${item.overallAvg}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${report.title}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            color: #333;
          }
          .header { 
            text-align: center; 
            margin-bottom: 30px;
            border-bottom: 2px solid #2C5AA0;
            padding-bottom: 20px;
          }
          .school-name {
            font-size: 24px;
            font-weight: bold;
            color: #2C5AA0;
            margin-bottom: 5px;
          }
          .report-title {
            font-size: 20px;
            font-weight: bold;
            margin: 10px 0;
          }
          .report-info {
            font-size: 14px;
            color: #666;
            margin: 5px 0;
          }
          .summary {
            background-color: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
            font-size: 14px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th {
            background-color: #2C5AA0;
            color: white;
            font-weight: bold;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="school-name">GMRC/ESP Character Development System</div>
          <div class="report-title">${report.title}</div>
          <div class="report-info">Generated on: ${currentDate}</div>
          <div class="report-info">${dateRangeText}</div>
          <div class="report-info">Total Records: ${report.data.length}</div>
          ${!databaseAvailable ? '<div class="report-info" style="color: orange;">Note: Using Sample Data</div>' : ''}
        </div>
        
        <div class="summary">
          <strong>Report Summary:</strong> ${report.description}<br>
          <strong>Total Students:</strong> ${students.length} | 
          <strong>Total Attempts:</strong> ${scenarioAttempts.length} | 
          <strong>Active Classes:</strong> ${[...new Set(students.map(s => s.class))].length}
        </div>

        ${tableContent}

        <div style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
          <hr>
          <p>GMRC/ESP Character Development System - Confidential Educational Report</p>
          <p>Page generated automatically on ${new Date().toLocaleString()}</p>
        </div>
      </body>
      </html>
    `;
  };

  const getScoreColorStyle = (score) => {
    if (score >= 90) return 'color: #16a34a; font-weight: bold;';
    if (score >= 80) return 'color: #2563eb; font-weight: bold;';
    if (score >= 70) return 'color: #ca8a04;';
    return 'color: #dc2626;';
  };

  const getMasteryColorStyle = (mastery) => {
    switch (mastery) {
      case 'Excellent': return 'color: #16a34a; font-weight: bold;';
      case 'Good': return 'color: #2563eb; font-weight: bold;';
      default: return 'color: #ca8a04;';
    }
  };

  const SimpleBarChart = ({ data, title }) => {
    if (!data) return null;

    const maxValue = Math.max(...data.datasets.flatMap(dataset => dataset.data));
    
    return (
      <div className="bg-white p-4 rounded-lg border border-[#E0E0E0]">
        <h4 className="font-semibold text-[#333333] mb-4">{title}</h4>
        <div className="space-y-3">
          {data.labels.map((label, index) => (
            <div key={label} className="flex items-center space-x-3">
              <span className="text-xs text-[#4F4F4F] w-32 truncate">{label}</span>
              <div className="flex-1 bg-gray-200 rounded-full h-4">
                <div
                  className="bg-[#2C5AA0] rounded-full h-4 transition-all duration-500"
                  style={{ 
                    width: `${(data.datasets[0].data[index] / maxValue) * 100}%` 
                  }}
                ></div>
              </div>
              <span className="text-xs font-medium text-[#333333] w-8">
                {data.datasets[0].data[index]}%
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const SimplePieChart = ({ data, title }) => {
    if (!data) return null;

    const total = data.datasets[0].data.reduce((sum, value) => sum + value, 0);
    
    return (
      <div className="bg-white p-4 rounded-lg border border-[#E0E0E0]">
        <h4 className="font-semibold text-[#333333] mb-4">{title}</h4>
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative w-32 h-32 mx-auto">
              {data.datasets[0].data.map((value, index) => {
                const percentage = (value / total) * 100;
                const rotation = data.datasets[0].data
                  .slice(0, index)
                  .reduce((sum, val) => sum + (val / total) * 360, 0);
                
                return (
                  <div
                    key={index}
                    className="absolute top-0 left-0 w-full h-full rounded-full"
                    style={{
                      background: `conic-gradient(transparent 0deg, transparent ${rotation}deg, ${data.datasets[0].backgroundColor[index]} ${rotation}deg, ${data.datasets[0].backgroundColor[index]} ${rotation + (value / total) * 360}deg, transparent ${rotation + (value / total) * 360}deg)`
                    }}
                  ></div>
                );
              })}
            </div>
          </div>
          <div className="flex-1 min-w-[150px]">
            <div className="space-y-2">
              {data.labels.map((label, index) => (
                <div key={label} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: data.datasets[0].backgroundColor[index] }}
                  ></div>
                  <span className="text-xs text-[#333333]">{label}</span>
                  <span className="text-xs font-medium text-[#4F4F4F]">
                    {((data.datasets[0].data[index] / total) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderChart = () => {
    switch (selectedReport) {
      case 'ethical-values':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <SimplePieChart 
              data={getEthicalValuesChartData()} 
              title="Ethical Values Distribution"
            />
            <SimpleBarChart 
              data={getEthicalValuesChartData()} 
              title="Values Performance Comparison"
            />
          </div>
        );
      case 'class-comparison':
        return (
          <div className="mb-6">
            <SimpleBarChart 
              data={getClassComparisonChartData()} 
              title="Class Overall Ethical Development Comparison"
            />
          </div>
        );
      case 'scenario-performance':
        return (
          <div className="mb-6">
            <SimpleBarChart 
              data={getScenarioPerformanceChartData()} 
              title="Scenario Performance Metrics"
            />
          </div>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2C5AA0] mx-auto"></div>
          <p className="mt-4 text-[#666]">Loading reports data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-[#2C5AA0] mb-2">GMRC/ESP Reports & Analytics</h1>
            <p className="text-[#666]">Comprehensive analysis of student ethical development and character growth</p>
            {!databaseAvailable && (
              <div className="mt-2 bg-yellow-100 border border-yellow-400 text-yellow-800 px-3 py-1 rounded text-sm inline-flex items-center">
                <span className="mr-2">⚠️</span>
                Using sample data - Database tables not fully configured
              </div>
            )}
          </div>
          <button
            onClick={fetchStudentsData}
            className="bg-[#2C5AA0] hover:bg-[#1E3A8A] text-white px-4 py-2 rounded-lg font-semibold transition-colors text-sm"
          >
            Refresh Data
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg border border-[#E0E0E0]">
            <h3 className="text-sm font-medium text-[#4F4F4F]">Total Students</h3>
            <p className="text-2xl font-bold text-[#2C5AA0]">{students.length}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#E0E0E0]">
            <h3 className="text-sm font-medium text-[#4F4F4F]">Scenario Attempts</h3>
            <p className="text-2xl font-bold text-[#2C5AA0]">{scenarioAttempts.length}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-[#E0E0E0]">
            <h3 className="text-sm font-medium text-[#4F4F4F]">Active Classes</h3>
            <p className="text-2xl font-bold text-[#2C5AA0]">
              {[...new Set(students.map(s => s.class))].length}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Report Selection */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E0E0E0] sticky top-8">
              <h2 className="text-lg font-semibold text-[#333333] mb-4">Report Types</h2>
              <div className="space-y-2">
                {Object.keys(reports).map(reportKey => (
                  <button
                    key={reportKey}
                    onClick={() => setSelectedReport(reportKey)}
                    className={`w-full text-left p-3 rounded-lg transition-colors text-sm ${
                      selectedReport === reportKey
                        ? 'bg-[#EAF2FD] text-[#2C5AA0] font-semibold border border-[#2C5AA0]'
                        : 'text-[#4F4F4F] hover:bg-[#F0F7FF] hover:text-[#2C5AA0]'
                    }`}
                  >
                    {reports[reportKey].title}
                  </button>
                ))}
              </div>

              {/* Date Range Filter */}
              <div className="mt-6">
                <h3 className="text-sm font-medium text-[#4F4F4F] mb-3">Date Range</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-[#4F4F4F] mb-1">Start Date</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border border-[#E0E0E0] rounded-lg bg-white text-[#333333] text-sm"
                      value={dateRange.start}
                      onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#4F4F4F] mb-1">End Date</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border border-[#E0E0E0] rounded-lg bg-white text-[#333333] text-sm"
                      value={dateRange.end}
                      onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Export Button */}
              <button
                onClick={exportToPDF}
                className="w-full mt-6 bg-[#2C5AA0] hover:bg-[#1E3A8A] text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
              >
                <span>📄</span>
                <span>Export to PDF</span>
              </button>
            </div>
          </div>

          {/* Report Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-[#E0E0E0]">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#333333]">
                    {reports[selectedReport].title}
                  </h2>
                  <p className="text-[#666] mt-1">
                    {reports[selectedReport].description}
                  </p>
                </div>
              </div>

              {/* Charts */}
              {renderChart()}

              {/* Data Table */}
              <div className="overflow-x-auto">
                {selectedReport === 'ethical-values' && (
                  <table className="min-w-full bg-white border border-[#E0E0E0] rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-[#2C5AA0] text-white">
                        <th className="py-3 px-4 text-left font-semibold text-sm">Student</th>
                        <th className="py-3 px-4 text-left font-semibold text-sm">Class</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Honesty</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Respect</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Responsibility</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Kindness</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Cooperation</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Perseverance</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Overall</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Improvement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports[selectedReport].data.map((item, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'}>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-sm font-medium text-[#333333]">
                            {item.student}
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-sm text-[#4F4F4F]">
                            {item.class}
                          </td>
                          {['honesty', 'respect', 'responsibility', 'kindness', 'cooperation', 'perseverance'].map(value => (
                            <td key={value} className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm">
                              <span style={{ color: item[value] >= 90 ? '#16a34a' : item[value] >= 80 ? '#2563eb' : item[value] >= 70 ? '#ca8a04' : '#dc2626', fontWeight: item[value] >= 80 ? 'bold' : 'normal' }}>
                                {item[value]}%
                              </span>
                            </td>
                          ))}
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm font-bold text-[#2C5AA0]">
                            {item.overall}%
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm text-green-600 font-semibold">
                            {item.improvement}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {selectedReport === 'scenario-performance' && (
                  <table className="min-w-full bg-white border border-[#E0E0E0] rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-[#2C5AA0] text-white">
                        <th className="py-3 px-4 text-left font-semibold text-sm">Scenario</th>
                        <th className="py-3 px-4 text-left font-semibold text-sm">Class</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Completion</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Avg Score</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Ethical Value</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Attempts</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Mastery</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports[selectedReport].data.map((item, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'}>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-sm font-medium text-[#333333]">
                            {item.scenario}
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-sm text-[#4F4F4F]">
                            {item.class}
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm">
                            {item.completion}
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm">
                            <span style={{ color: item.avgScore >= 90 ? '#16a34a' : item.avgScore >= 80 ? '#2563eb' : item.avgScore >= 70 ? '#ca8a04' : '#dc2626', fontWeight: item.avgScore >= 80 ? 'bold' : 'normal' }}>
                              {item.avgScore}%
                            </span>
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm capitalize">
                            {item.ethicalValue}
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm">
                            {item.attempts}
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm">
                            <span style={{ 
                              color: item.mastery === 'Excellent' ? '#16a34a' : item.mastery === 'Good' ? '#2563eb' : '#ca8a04',
                              fontWeight: 'bold'
                            }}>
                              {item.mastery}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {selectedReport === 'class-comparison' && (
                  <table className="min-w-full bg-white border border-[#E0E0E0] rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-[#2C5AA0] text-white">
                        <th className="py-3 px-4 text-left font-semibold text-sm">Class</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Students</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Honesty</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Respect</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Responsibility</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Kindness</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Cooperation</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Perseverance</th>
                        <th className="py-3 px-4 text-center font-semibold text-sm">Overall</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports[selectedReport].data.map((item, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'}>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-sm font-medium text-[#333333]">
                            {item.class}
                          </td>
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm">
                            {item.totalStudents}
                          </td>
                          {['honesty', 'respect', 'responsibility', 'kindness', 'cooperation', 'perseverance'].map(value => (
                            <td key={value} className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm">
                              <span style={{ color: item[`avg${value.charAt(0).toUpperCase() + value.slice(1)}`] >= 90 ? '#16a34a' : item[`avg${value.charAt(0).toUpperCase() + value.slice(1)}`] >= 80 ? '#2563eb' : item[`avg${value.charAt(0).toUpperCase() + value.slice(1)}`] >= 70 ? '#ca8a04' : '#dc2626', fontWeight: item[`avg${value.charAt(0).toUpperCase() + value.slice(1)}`] >= 80 ? 'bold' : 'normal' }}>
                                {item[`avg${value.charAt(0).toUpperCase() + value.slice(1)}`]}%
                              </span>
                            </td>
                          ))}
                          <td className="py-3 px-4 border-b border-[#E0E0E0] text-center text-sm font-bold text-[#2C5AA0]">
                            {item.overallAvg}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {reports[selectedReport].data.length === 0 && (
                <div className="text-center py-8 text-[#666]">
                  No data available for the selected report and date range.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;