# Architecture Documentation

## System Overview

The Video Processing Platform is a full-stack application built with a React frontend and Node.js/Express backend, utilizing MongoDB for data persistence and Socket.IO for real-time communication.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   React Application                   │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │   │
│  │  │   Auth     │  │ Dashboard  │  │   Admin    │     │   │
│  │  │ Components │  │ Components │  │   Panel    │     │   │
│  │  └────────────┘  └────────────┘  └────────────┘     │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │   │
│  │  │   Upload   │  │  Library   │  │   Player   │     │   │
│  │  │ Components │  │ Components │  │ Component  │     │   │
│  │  └────────────┘  └────────────┘  └────────────┘     │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                    │
│  ┌──────────────────────┴──────────────────────────────┐   │
│  │              Services Layer                          │   │
│  │  ┌──────────────┐        ┌──────────────┐          │   │
│  │  │  API Service │        │Socket Service│          │   │
│  │  │   (Axios)    │        │  (Socket.IO) │          │   │
│  │  └──────────────┘        └──────────────┘          │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          │
                ┌─────────┴─────────┐
                │                   │
             HTTP/S            WebSocket
                │                   │
┌───────────────┴───────────────────┴─────────────────────────┐
│                         Backend                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                 Express Server                        │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │   │
│  │  │   Auth     │  │   Video    │  │   Admin    │     │   │
│  │  │   Routes   │  │   Routes   │  │   Routes   │     │   │
│  │  └────────────┘  └────────────┘  └────────────┘     │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                    │
│  ┌──────────────────────┴──────────────────────────────┐   │
│  │              Middleware Layer                        │   │
│  │  ┌──────────────┐        ┌──────────────┐          │   │
│  │  │     Auth     │        │     RBAC     │          │   │
│  │  │  Middleware  │        │  Middleware  │          │   │
│  │  └──────────────┘        └──────────────┘          │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                    │
│  ┌──────────────────────┴──────────────────────────────┐   │
│  │              Business Logic Layer                    │   │
│  │  ┌──────────────┐        ┌──────────────┐          │   │
│  │  │    Video     │        │  Sensitivity │          │   │
│  │  │  Processor   │        │   Analyzer   │          │   │
│  │  └──────────────┘        └──────────────┘          │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                    │
│  ┌──────────────────────┴──────────────────────────────┐   │
│  │                 Data Layer                           │   │
│  │  ┌──────────────┐        ┌──────────────┐          │   │
│  │  │     User     │        │    Video     │          │   │
│  │  │    Model     │        │    Model     │          │   │
│  │  └──────────────┘        └──────────────┘          │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          │
                          │
                    ┌─────┴─────┐
                    │  MongoDB  │
                    │ Database  │
                    └───────────┘
```

## Component Architecture

### Frontend Components

#### 1. Authentication Layer
- **Login/Register Components**: Handle user authentication
- **AuthContext**: Global authentication state management
- **ProtectedRoute**: Route guard for authenticated users

#### 2. Layout Components
- **Sidebar**: Navigation with role-aware menu items
- **Navbar**: Top navigation bar (legacy, not actively used)
- **Layout**: Wrapper component providing consistent structure

#### 3. Feature Components
- **Dashboard**: Overview of user's videos and statistics
- **VideoUpload**: Multi-step upload form with real-time progress
- **VideoLibrary**: Grid/list view of accessible videos
- **VideoCard**: Individual video item with metadata and actions
- **VideoPlayer**: Streaming video player component
- **AdminPanel**: Comprehensive admin interface with tabs

#### 4. Services
- **API Service**: Centralized HTTP client with interceptors
- **Socket Service**: WebSocket connection management

### Backend Architecture

#### 1. API Routes Layer
Handles HTTP requests and delegates to business logic:
- **auth.js**: User registration, login, token management
- **videos.js**: CRUD operations, streaming, sharing
- **admin.js**: Platform management operations

#### 2. Middleware Layer
Processes requests before reaching route handlers:
- **authenticate**: Validates JWT tokens, attaches user to request
- **authorize**: Checks user roles, enforces RBAC policies
- **multer**: Handles multipart form data for file uploads
- **CORS**: Cross-origin resource sharing configuration
- **Error Handler**: Centralized error processing

#### 3. Business Logic Layer
Core application functionality:
- **videoProcessor**: Orchestrates video processing pipeline
- **sensitivityAnalyzer**: Content analysis and scoring

#### 4. Data Access Layer
Database models and schemas:
- **User Model**: User data, authentication, roles
- **Video Model**: Video metadata, access control, processing state

## Data Flow

### Video Upload Flow

```
User Submits Upload Form
        │
        ↓
Frontend validates file
        │
        ↓
POST /api/videos/upload (with file)
        │
        ↓
authenticate middleware → authorize middleware
        │
        ↓
multer processes file upload
        │
        ↓
Create Video document in MongoDB
        │
        ↓
Trigger async video processing
        │
        ├─────────────────────────┐
        ↓                         ↓
Return success response    Start processing pipeline
        │                         │
        ↓                         ↓
Update UI                  Emit progress via Socket.IO
                                  │
                    ┌─────────────┼─────────────┐
                    ↓             ↓             ↓
            Metadata       Sensitivity    Finalization
            Extraction      Analysis       
                    │             │             │
                    └─────────────┴─────────────┘
                                  │
                                  ↓
                    Update Video document (completed)
                                  │
                                  ↓
                    Emit completion via Socket.IO
                                  │
                                  ↓
                    Frontend updates UI
```

### Authentication Flow

```
User submits credentials
        │
        ↓
POST /api/auth/login
        │
        ↓
Find user in database
        │
        ├─ Not found → 401 Unauthorized
        │
        ↓
Compare password hash
        │
        ├─ Mismatch → 401 Unauthorized
        │
        ↓
Generate JWT token
        │
        ↓
Return token + user data
        │
        ↓
Frontend stores token in memory
        │
        ↓
Include token in Authorization header
        │
        ↓
Backend validates token on protected routes
```

### RBAC Flow

```
User makes request to protected route
        │
        ↓
authenticate middleware extracts token
        │
        ↓
Verify JWT and decode user ID
        │
        ├─ Invalid → 401 Unauthorized
        │
        ↓
Fetch user from database
        │
        ↓
attach user to req.user
        │
        ↓
authorize middleware checks user.role
        │
        ├─ Insufficient permissions → 403 Forbidden
        │
        ↓
Route handler executes
        │
        ↓
Apply resource-level access control
        │
        ├─ Admin: Access all resources
        ├─ Editor: Access own + public + shared
        └─ Viewer: Access public + shared
```

## Database Schema

### User Schema
```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  role: String (enum: ['viewer', 'editor', 'admin']),
  createdAt: Date
}
```

### Video Schema
```javascript
{
  title: String (required),
  description: String,
  filename: String (required),
  originalName: String (required),
  filePath: String (required),
  fileSize: Number (required),
  duration: Number,
  mimeType: String (required),
  userId: ObjectId (ref: User, required),
  isPublic: Boolean (default: false),
  sharedWith: [ObjectId] (ref: User),
  status: String (enum: ['uploading', 'processing', 'completed', 'failed']),
  processingProgress: Number (0-100),
  sensitivityStatus: String (enum: ['pending', 'safe', 'flagged']),
  sensitivityScore: Number (0-100),
  sensitivityDetails: {
    violence: Number,
    adult: Number,
    offensive: Number
  },
  uploadedAt: Date,
  processedAt: Date
}
```

## Security Architecture

### Authentication
- **JWT-based**: Stateless authentication using JSON Web Tokens
- **Token expiry**: 7-day token lifetime
- **Password hashing**: bcrypt with 12 salt rounds
- **No password exposure**: Passwords excluded from queries

### Authorization
- **Multi-level**: Route-level and resource-level access control
- **Role hierarchy**: Admin > Editor > Viewer
- **Resource ownership**: Users can only modify their own resources
- **Flexible sharing**: Owners can share private resources

### Data Protection
- **CORS**: Restricted to frontend origin
- **Input validation**: express-validator on critical endpoints
- **File upload limits**: 500MB max file size
- **Allowed file types**: Video MIME types only

## Real-time Communication

### Socket.IO Implementation

**Connection Flow:**
```
Client connects → Server authenticates → Join user room → Emit events
```

**Events:**
- `video-progress`: Processing updates (progress, status, message)
- `join-room`: User subscribes to personal update channel

**Room Strategy:**
- Each user has a private room identified by their user ID
- Events are emitted to specific user rooms
- Ensures users only receive their own updates

## Scalability Considerations

### Current Architecture
- Single server instance
- Local file storage
- In-memory session management

### Future Enhancements
1. **Horizontal Scaling**
   - Load balancer distribution
   - Session persistence (Redis)
   - Sticky sessions for Socket.IO

2. **Storage Optimization**
   - Cloud storage (S3, Azure Blob)
   - CDN for video delivery
   - Thumbnail generation

3. **Processing Pipeline**
   - Queue system (Bull, RabbitMQ)
   - Worker processes
   - Distributed transcoding

4. **Database**
   - Read replicas
   - Sharding by user/video
   - Caching layer (Redis)

## Performance Optimizations

### Frontend
- Code splitting by route
- Lazy loading components
- Virtual scrolling for large lists
- Thumbnail caching

### Backend
- Database indexing on frequently queried fields
- Pagination for list endpoints
- Streaming for large file transfers
- Connection pooling

### Video Processing
- Chunked upload support
- Progressive processing
- Asynchronous pipeline
- Status-based polling reduction

## Monitoring & Logging

### Current Implementation
- Console logging for errors
- Request logging for debugging
- Real-time status updates

### Production Recommendations
- Structured logging (Winston, Pino)
- Error tracking (Sentry)
- Performance monitoring (New Relic, DataDog)
- Log aggregation (ELK stack)

## Deployment Architecture

### Development
```
Frontend: Vite dev server (localhost:5173)
Backend: Node.js (localhost:5000)
Database: MongoDB local instance
```

### Production Recommendations
```
Frontend: Static hosting (Vercel, Netlify)
Backend: Container orchestration (Docker + Kubernetes)
Database: MongoDB Atlas (managed)
Storage: Cloud object storage
CDN: CloudFlare, CloudFront
```

## Technology Choices

### Why React?
- Component reusability
- Rich ecosystem
- Virtual DOM performance
- Strong community support

### Why Express?
- Lightweight and flexible
- Middleware ecosystem
- Easy integration with Socket.IO
- Well-documented

### Why MongoDB?
- Flexible schema for video metadata
- Good performance for read-heavy workloads
- Native ObjectId for relationships
- Horizontal scaling support

### Why Socket.IO?
- Automatic reconnection
- Fallback mechanisms
- Room-based broadcasting
- Cross-browser compatibility

## Design Patterns

### Frontend
- **Container/Presentational**: Separation of logic and UI
- **Context API**: Global state management
- **Custom Hooks**: Reusable stateful logic
- **Protected Routes**: Authentication guard pattern

### Backend
- **MVC**: Separation of routes, controllers, and models
- **Middleware Chain**: Request processing pipeline
- **Service Layer**: Business logic extraction
- **Repository Pattern**: Data access abstraction

## Future Roadmap

1. **Enhanced Processing**
   - Video transcoding (multiple resolutions)
   - Thumbnail generation
   - Subtitle extraction

2. **Advanced Features**
   - Video comments and reactions
   - Playlist management
   - Advanced search and filtering
   - Analytics dashboard

3. **Performance**
   - Video CDN integration
   - Progressive upload
   - Client-side compression
   - Adaptive streaming (HLS/DASH)

4. **Security**
   - Two-factor authentication
   - OAuth integration
   - DRM protection
   - Watermarking
