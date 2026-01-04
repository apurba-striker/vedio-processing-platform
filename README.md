# Video Processing Platform

A full-stack video processing platform with role-based access control (RBAC), real-time processing updates, content sensitivity analysis, and a premium dark-themed UI with glassmorphism design.

## Features

### Core Functionality
- **Video Upload & Processing**: Upload videos with real-time processing progress tracking
- **Content Sensitivity Analysis**: Intelligent analysis of video content for violence, adult content, and offensive material
- **Real-time Updates**: WebSocket-based live progress updates during video processing
- **Video Streaming**: Stream processed videos with range request support

### Access Control
- **Role-Based Access Control (RBAC)**: Three user roles with distinct permissions
  - **Viewer**: Read-only access to public and shared videos
  - **Editor**: Upload, manage own videos, share with others
  - **Admin**: Full platform management, user role administration
- **Visibility Control**: Videos can be public or private
- **Selective Sharing**: Share private videos with specific users

### Admin Features
- **User Management**: View all users, modify user roles
- **Video Management**: View, manage, and delete all videos
- **Visibility Toggle**: Change video visibility (public/private)
- **Platform Statistics**: Dashboard with user counts, video metrics, and content analysis data
- **Role Distribution**: Visual breakdown of user roles across the platform

### UI/UX
- **Premium Dark Theme**: Modern dark mode with glassmorphism effects
- **Responsive Design**: Mobile-friendly responsive layouts
- **Real-time Indicators**: Live processing status and progress bars
- **Intuitive Navigation**: Clean sidebar navigation with role-aware menu items

## Tech Stack

### Frontend
- **React 18** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Socket.IO Client** - Real-time communication
- **Lucide React** - Modern icon library
- **Tailwind CSS** - Utility-first CSS framework

### Backend
- **Node.js & Express** - Server framework
- **MongoDB & Mongoose** - Database and ODM
- **Socket.IO** - WebSocket server
- **JWT** - Authentication
- **bcrypt.js** - Password hashing
- **Multer** - File upload handling

## Project Structure

```
video-processing-platform/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Admin/         # Admin panel components
│   │   │   ├── Auth/          # Login & registration
│   │   │   ├── Dashboard/     # Main dashboard
│   │   │   ├── Layout/        # Navigation, sidebar
│   │   │   ├── Library/       # Video library & cards
│   │   │   ├── Player/        # Video player
│   │   │   └── Upload/        # Video upload
│   │   ├── context/           # React context (Auth)
│   │   ├── services/          # API & Socket services
│   │   ├── index.css          # Global styles & theme
│   │   └── App.jsx            # Main app component
│   └── package.json
│
└── backend/
    ├── config/                # Configuration files
    │   ├── db.js             # MongoDB connection
    │   └── multer.js         # File upload config
    ├── middleware/           # Express middleware
    │   ├── auth.js          # JWT authentication
    │   └── rbac.js          # Role-based access control
    ├── models/              # Mongoose models
    │   ├── User.js          # User schema
    │   └── Video.js         # Video schema
    ├── routes/              # API routes
    │   ├── auth.js          # Authentication endpoints
    │   ├── videos.js        # Video CRUD & streaming
    │   └── admin.js         # Admin operations
    ├── services/            # Business logic
    │   ├── videoProcessor.js       # Video processing pipeline
    │   └── sensitivityAnalyzer.js  # Content analysis
    ├── uploads/             # Video storage directory
    ├── server.js            # Express server setup
    └── package.json
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/video-platform
JWT_SECRET=your_secure_jwt_secret_key_here
FRONTEND_URL=http://localhost:5173
```

4. Start the server:
```bash
node server.js
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

### Creating an Account
1. Navigate to the registration page
2. Enter username, email, and password
3. Select role (Viewer or Editor)
4. Submit to create account

### Uploading Videos (Editor/Admin)
1. Navigate to Upload page
2. Select video file (max 500MB)
3. Enter title and description
4. Set visibility (Public/Private)
5. Upload and track real-time processing progress

### Managing Videos
- **View Library**: Browse all accessible videos
- **Play Videos**: Stream completed videos
- **Edit Metadata**: Update title and description
- **Toggle Visibility**: Make videos public or private
- **Share Videos**: Grant access to specific users
- **Delete Videos**: Remove videos permanently

### Admin Operations
1. Access Admin Panel from navigation
2. **Statistics Tab**: View platform metrics
3. **Users Tab**: Manage user roles
4. **Videos Tab**: Manage all videos, toggle visibility

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Videos
- `POST /api/videos/upload` - Upload video (Editor/Admin)
- `GET /api/videos` - Get all accessible videos
- `GET /api/videos/:id` - Get single video
- `GET /api/videos/stream/:id` - Stream video
- `PUT /api/videos/:id` - Update video metadata (Editor/Admin)
- `PATCH /api/videos/:id/visibility` - Toggle visibility (Editor/Admin)
- `POST /api/videos/:id/share` - Share video (Editor/Admin)
- `DELETE /api/videos/:id` - Delete video (Editor/Admin)

### Admin
- `GET /api/admin/stats` - Get platform statistics (Admin)
- `GET /api/admin/users` - Get all users (Admin)
- `PUT /api/admin/users/:id/role` - Update user role (Admin)
- `GET /api/admin/videos` - Get all videos (Admin)
- `PATCH /api/admin/videos/:id/visibility` - Toggle video visibility (Admin)
- `DELETE /api/admin/videos/:id` - Delete any video (Admin)

## Environment Variables

### Backend
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGODB_URI` | MongoDB connection string | - |
| `JWT_SECRET` | JWT signing secret | - |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:5173 |

### Frontend
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | http://localhost:5000/api |

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **RBAC Middleware**: Route-level access control
- **CORS Protection**: Configured for frontend origin
- **Input Validation**: Express-validator for data validation
- **Secure File Uploads**: Multer with file type and size restrictions

## Real-time Features

The platform uses Socket.IO for real-time updates:
- Video processing progress
- Status changes (processing → completed/failed)
- Sensitivity analysis results
- User notifications

## Content Analysis

Videos are analyzed for:
- **Violence**: Detection of violent content
- **Adult Content**: Identification of mature themes
- **Offensive Material**: Recognition of inappropriate content

Each category receives a score (0-100), and videos are flagged if scores exceed thresholds.

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
