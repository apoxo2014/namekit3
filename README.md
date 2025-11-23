# LLM Name Generator - 智能姓名生成器

🎯 AI-powered Chinese name generator with cloud sync and admin management

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16-brightgreen)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/vite-%5E5.0-646CFF?logo=vite)](https://vitejs.dev/)

## ✨ Features

### 🎨 Core Features
- **AI-Powered Name Generation** - Generate 5-10 Chinese name suggestions using LLM (DeepSeek/OpenAI/Claude)
- **Customizable Criteria** - Gender, surname, tone preferences, cultural elements
- **Pinyin Romanization** - Automatic pinyin conversion with tone marks
- **English Name Suggestions** - Generate matching English names for each Chinese name
- **Content Filtering** - Automatic filtering of inappropriate suggestions

### ☁️ Cloud Features (Supabase)
- **User Authentication** - Secure sign up and login
- **History Sync** - Save and access your generation history across devices
- **Cloud Storage** - All your name generations stored securely

### 👑 Admin Panel
- **User Management** - View all registered users with statistics
- **History Viewing** - Access any user's generation history
- **Bulk Operations** - Delete individual records or clear user history
- **Role-Based Access** - Secure admin-only features with RLS policies

### 📱 User Experience
- **Responsive Design** - Works seamlessly on desktop and mobile
- **Fast Performance** - <5 second generation time
- **Offline Support** - Local storage fallback when offline
- **Bilingual UI** - Chinese and English interface

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- LLM API key (DeepSeek/OpenAI/Anthropic)
- Supabase account (optional, for cloud features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/namekit3.git
   cd namekit3
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your API keys:
   ```env
   # Required: LLM API Key
   VITE_LLM_PROVIDER=deepseek
   VITE_LLM_API_KEY=your-api-key-here
   
   # Optional: Supabase (for cloud features)
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   
   Visit http://localhost:3000

### Supabase Setup (Optional - for Cloud Features)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Copy URL and anon key to `.env`

2. **Run Database Setup**
   - Open Supabase SQL Editor
   - Run the SQL from `src/db/schema.sql`
   - For admin features, run `specs/004-admin-management/database-setup.sql`

3. **Set Admin User**
   ```sql
   INSERT INTO user_roles (user_id, role)
   SELECT id, 'admin' FROM auth.users 
   WHERE email = 'your-email@example.com';
   ```

## 📖 Usage

### Basic Name Generation

1. **Enter Criteria**
   - Gender: Male/Female/Neutral
   - Surname (optional)
   - Tone preference
   - Cultural elements

2. **Generate Names**
   - Click "Generate Names" button
   - Wait for AI to generate 5-10 suggestions

3. **View Results**
   - Chinese characters with pinyin
   - Meaning/reasoning for each name
   - Click any name for English name suggestions

### Using History

- **Save**: Names auto-save when logged in
- **View**: Click "📜 历史" to see past generations
- **Delete**: Remove unwanted entries

### Admin Panel (Admin Only)

1. **Access**: Click user menu → "🔧 管理面板"
2. **User List**: View all users with statistics
3. **User History**: Click "📋 历史" to see user's generations
4. **Delete**: Remove users or their data

## 🛠️ Tech Stack

### Frontend
- **Framework**: Vanilla JavaScript (ES2020+)
- **Build Tool**: Vite 5.x
- **Styling**: CSS3 with CSS Variables
- **Chinese Processing**: pinyin-pro

### Backend & Services
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage + LocalStorage fallback
- **LLM Integration**: DeepSeek/OpenAI/Anthropic

### Development
- **Package Manager**: npm
- **Module System**: ES Modules
- **Code Style**: ESLint + Prettier

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client [Frontend Application]
        UI[UI Components]
        Main[Main Controller]
        
        subgraph Services [Service Layer]
            NGS[NameGeneratorService]
            LLMS[LLMService]
            SupaS[SupabaseService]
            AdminS[AdminService]
        end
        
        subgraph Storage [Local Storage]
            LS[LocalStorage]
        end
    end
    
    subgraph Cloud [Cloud Services]
        LLM[LLM API Provider]
        Supa[Supabase Platform]
        
        subgraph SupabaseFeatures [Supabase Features]
            Auth[Authentication]
            DB[(PostgreSQL DB)]
            RLS[RLS Policies]
        end
    end
    
    UI --> Main
    Main --> NGS
    Main --> SupaS
    Main --> AdminS
    
    NGS --> LLMS
    LLMS --> LLM
    
    SupaS --> Supa
    AdminS --> Supa
    
    Supa --> Auth
    Supa --> DB
    DB --> RLS
    
    SupaS -.-> LS
```

## 📁 Project Structure

```
namekit3/
├── src/
│   ├── services/          # Business logic
│   │   ├── LLMService.js         # LLM API integration
│   │   ├── SupabaseService.js    # Cloud sync
│   │   ├── AdminService.js       # Admin operations
│   │   └── NameGeneratorService.js
│   ├── ui/                # UI components
│   │   ├── NameInputForm.js
│   │   ├── NameDisplayList.js
│   │   ├── HistoryView.js
│   │   ├── AdminPanel.js
│   │   └── AdminUserList.js
│   ├── utils/             # Utilities
│   │   ├── pinyin.js
│   │   └── validation.js
│   ├── db/                # Database schemas
│   └── main.js            # Entry point
├── specs/                 # Feature specifications
│   ├── 001-llm-name-generator/
│   ├── 002-name-expectations/
│   ├── 003-user-auth-save/
│   └── 004-admin-management/
├── public/
│   └── styles.css
├── index.html
├── package.json
└── vite.config.js
```

## 🎯 Features Implementation Status

- ✅ **Feature 001**: LLM Name Generation
- ✅ **Feature 002**: Name Expectations & Filtering
- ✅ **Feature 003**: User Authentication & History Sync
- ✅ **Feature 004**: Admin User & History Management

## 🔐 Security

- ✅ Environment variables for API keys
- ✅ Row-Level Security (RLS) policies
- ✅ Admin role verification (frontend + backend)
- ✅ Content filtering for inappropriate names
- ✅ Secure authentication via Supabase
- ⚠️ API keys exposed in frontend (use backend proxy in production)

## 🚢 Deployment

### Build for Production

```bash
npm run build
```

Output in `dist/` directory.

### Deploy Options

1. **Vercel** (Recommended)
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Netlify**
   ```bash
   npm run build
   # Deploy dist/ folder
   ```

3. **GitHub Pages**
   ```bash
   npm run build
   # Push dist/ to gh-pages branch
   ```

### Environment Variables in Production

Set these in your hosting platform:
- `VITE_LLM_API_KEY`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [DeepSeek](https://www.deepseek.com/) - LLM API provider
- [Supabase](https://supabase.com/) - Backend as a Service
- [Vite](https://vitejs.dev/) - Build tool
- [pinyin-pro](https://github.com/zh-lx/pinyin-pro) - Chinese romanization

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/your-username/namekit3/issues)
- **Docs**: See `specs/` directory for detailed specifications
- **Email**: your-email@example.com

---

Made with ❤️ using AI-powered name generation
