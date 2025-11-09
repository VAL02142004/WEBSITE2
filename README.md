# VNEthics Teacher Management System

A comprehensive web-based teacher management system for the VNEthics educational game, built with React.js and integrated with Supabase for real-time data management.

## 🎯 Overview

The VNEthics Teacher Management System provides educators with powerful tools to:
- **Manage Students**: Add, edit, and organize student records
- **Track Progress**: Monitor student performance in GMRC/ESP scenarios
- **Create Scenarios**: Design and manage educational content
- **Analyze Data**: View detailed analytics and reports

## ✨ Features

### 📚 Student Management
- **Add Students**: Create student profiles with automatic game account generation
- **Edit Information**: Update student details, grades, and sections
- **Delete Students**: Remove student records when needed
- **Auto-Generated Credentials**: Students get instant VNEthics game access

### 📊 Progress Tracking
- **Real-time Monitoring**: Track student choices and moral development
- **Core Values Assessment**: Monitor GMRC/ESP values demonstrated
- **Score Tracking**: View performance metrics and feedback
- **Date-based Analytics**: Track progress over time

### 🎮 Scenario Management
- **Create Scenarios**: Design new GMRC/ESP learning experiences
- **Edit Content**: Modify existing scenarios and learning objectives
- **Core Values Mapping**: Associate scenarios with specific values
- **Difficulty Levels**: Set appropriate challenge levels

### 📈 Analytics Dashboard
- **Student Performance**: Individual and class-wide statistics
- **Core Values Progress**: Track development of moral values
- **Scenario Effectiveness**: Analyze which scenarios work best
- **Export Capabilities**: Generate reports for assessment

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Local Supabase instance (see setup below)

### Installation

1. **Clone and Navigate**
   ```bash
   cd Site
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Local Supabase**
   ```bash
   npx supabase start
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Access the Application**
   - Open your browser to `http://localhost:5173`
   - The system is ready to use!

## 🗄️ Database Setup

### Local Supabase Configuration
The system uses a local Supabase instance for development:

- **Supabase URL**: `http://127.0.0.1:54321`
- **Database**: `postgresql://postgres:postgres@127.0.0.1:54322/postgres`
- **Studio**: `http://127.0.0.1:54323` (Database management interface)

### Database Schema
The system includes these key tables:

- **`students`**: Student information and game account linking
- **`student_progress`**: Detailed progress tracking with Core Values
- **`scenarios`**: Educational content and learning objectives
- **`classes`**: Class management and organization
- **`user_profiles`**: VNEthics game user accounts

### Sample Data
The database comes pre-loaded with:
- Sample GMRC/ESP scenarios
- Core Values definitions
- Learning objectives
- Assessment criteria

## 🎮 VNEthics Game Integration

### Automatic Account Creation
When you add a student through the Teacher Management System:

1. **Student Record**: Created in the `students` table
2. **Game Account**: Automatically generated in `user_profiles`
3. **Auth User**: Supabase authentication account created
4. **Credentials**: Username and password provided for game access

### Progress Synchronization
Student progress from the VNEthics game is automatically:
- **Tracked**: Every choice and moral decision recorded
- **Analyzed**: Core Values extracted and assessed
- **Displayed**: Real-time updates in the Progress Tracking tab
- **Stored**: Persistent data for long-term analysis

## 📱 User Interface

### Navigation Tabs
- **Student Management**: Add, edit, and manage student records
- **Progress Tracking**: View detailed student performance data
- **Scenario Management**: Create and manage educational content
- **Analytics**: Comprehensive reporting and analysis tools

### Key Components
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Updates**: Live data synchronization
- **Intuitive Interface**: Easy-to-use teacher-friendly design
- **Data Visualization**: Charts and graphs for better insights

## 🔧 Development

### Project Structure
```
Site/
├── src/
│   ├── components/          # React components
│   │   ├── StudentManagement.jsx
│   │   ├── ProgressTracking.jsx
│   │   └── ScenarioManagement.jsx
│   ├── service/
│   │   └── supabase.js      # Database client
│   └── App.jsx              # Main application
├── supabase/
│   ├── migrations/          # Database schema
│   └── seed.sql            # Sample data
└── package.json
```

### Key Technologies
- **React.js**: Frontend framework
- **Vite**: Build tool and development server
- **Supabase**: Backend-as-a-Service
- **Tailwind CSS**: Styling framework
- **Recharts**: Data visualization

### Environment Variables
Create a `.env.local` file for custom configuration:
```env
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
```

## 🛠️ Management Commands

### Supabase Operations
```bash
# Start local Supabase
npx supabase start

# Stop local Supabase
npx supabase stop

# Reset database (applies all migrations)
npx supabase db reset

# View logs
npx supabase logs

# Check status
npx supabase status
```

### Development Commands
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 📊 Core Values System

### GMRC/ESP Values Tracked
- **Empathy**: Understanding and sharing feelings of others
- **Kindness**: Being friendly, generous, and considerate
- **Responsibility**: Being accountable for actions and duties
- **Honesty**: Truthfulness and integrity
- **Respect**: Showing regard for others and their rights
- **Cooperation**: Working together toward common goals
- **Perseverance**: Persistence in the face of challenges
- **Generosity**: Willingness to give and share

### Assessment Criteria
- **Choice Analysis**: Automatic detection of values in student choices
- **Moral Impact**: Scoring based on positive/negative outcomes
- **Progress Tracking**: Long-term development monitoring
- **Feedback Generation**: Constructive comments for improvement

## 🔍 Troubleshooting

### Common Issues

**"Failed to load data" errors**
- Ensure Supabase is running: `npx supabase start`
- Check database connection in browser console
- Verify API keys are correct

**Student creation fails**
- Check if email is already in use
- Verify all required fields are filled
- Ensure Supabase is accessible

**Progress not showing**
- Verify student has played VNEthics scenarios
- Check if Core Values tracking is enabled
- Ensure game integration is working

### Debug Mode
Enable detailed logging by opening browser console (F12) to see:
- API request/response details
- Database connection status
- Error messages and stack traces

## 🎯 Best Practices

### For Teachers
1. **Regular Monitoring**: Check Progress Tracking tab weekly
2. **Scenario Review**: Analyze which scenarios are most effective
3. **Student Feedback**: Use progress data for individual guidance
4. **Class Analytics**: Use data to improve teaching strategies

### For Administrators
1. **Data Backup**: Regularly export important data
2. **User Management**: Monitor system usage and performance
3. **Content Updates**: Keep scenarios current and relevant
4. **Training**: Ensure teachers understand the system features

## 🔮 Future Enhancements

### Planned Features
- **Advanced Analytics**: Machine learning insights
- **Parent Portal**: Share progress with families
- **Curriculum Integration**: Align with official GMRC/ESP standards
- **Mobile App**: Native mobile application
- **Multi-language Support**: Filipino and English interfaces
- **Assessment Tools**: Automated grading and feedback

### Integration Possibilities
- **LMS Integration**: Connect with existing learning management systems
- **Gradebook Sync**: Export data to school gradebooks
- **Report Generation**: Automated report creation
- **API Access**: Third-party application integration

## 📞 Support

### Getting Help
1. **Check Documentation**: Review this README and related files
2. **Browser Console**: Look for error messages (F12)
3. **Supabase Studio**: Check database status at `http://127.0.0.1:54323`
4. **Logs**: Review system logs for detailed error information

### System Requirements
- **Browser**: Chrome, Firefox, Safari, or Edge (latest versions)
- **Internet**: Required for initial setup and updates
- **Storage**: ~100MB for application and data
- **RAM**: 4GB minimum, 8GB recommended

---

**VNEthics Teacher Management System** - Empowering educators to track and enhance student moral development through interactive learning experiences.