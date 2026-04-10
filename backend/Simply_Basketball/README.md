# Simply Basketball - Basketball Club Management System

A comprehensive basketball club/team management system based on Spring Boot, providing all-around features including player management, match management, training management, and notification management.

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Database Configuration](#-database-configuration)
- [API Documentation](#-api-documentation)


## 🛠️ Tech Stack

### Backend Framework
- **Spring Boot** 3.4.4
- **Java** 17
- **MyBatis-Plus** 3.5.5
- **MySQL** 8.0+

### Dependencies
- **Lombok** 1.18.30 - Simplify Java code
- **JWT (jjwt)** 0.11.5 - JSON Web Token authentication
- **Jakarta Servlet** 6.0.0 - Servlet API

### Development Tools
- **Maven** - Project build and dependency management
- **IntelliJ IDEA** 

## 📁 Project Structure

```
Simply_Basketball/
├── src/main/
│   ├── java/com/simply_basketball/
│   │   ├── common/              # Common classes (result wrapper, exception handling)
│   │   ├── config/              # Configuration classes (CORS, MyBatis-Plus, Web, etc.)
│   │   ├── controller/          # REST API controllers
│   │   ├── dto/                 # Data Transfer Objects
│   │   ├── entity/              # Entity classes
│   │   │   └── enums/           # Enumerations
│   │   ├── interceptor/         # Interceptors (JWT authentication)
│   │   ├── mapper/              # MyBatis Mapper interfaces
│   │   ├── repository/          # JPA Repository
│   │   ├── service/             # Business logic layer
│   │   │   └── impl/            # Service implementations
│   │   ├── utils/               # Utility classes
│   │   └── SimplyBasketballApplication.java  # Application entry point
│   └── resources/
│       ├── db/migration/        # Database migration scripts
│       ├── static/              # Static resources
│       ├── templates/           # Template files
│       └── application.yml      # Application configuration file
├── basketball.sql               # Database initialization script
├── permission.sql               # Permission data script
├── pom.xml                      # Maven configuration file
└── cudr.md                      # CRUD API completeness analysis document
```

## 🚀 Quick Start

### Prerequisites
- JDK 17+
- MySQL 8.0+
- Maven 3.6+

### Installation Steps

#### 1. Clone the project
```bash
git clone <repository-url>
cd Simply_Basketball
```

#### 2. Configure database

Create MySQL database and execute initialization script:

```sql
CREATE DATABASE basketball CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE basketball;
```

Import table structure and initial data:

```bash
# Execute in MySQL command line
source basketball.sql
source permission.sql
```

#### 3. Modify configuration file

Edit `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/basketball?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai
    username: root
    password: yourpassword  # Change to your database password
```

#### 4. Build the project

```bash
mvn clean install
```

#### 5. Run the application

```bash
mvn spring-boot:run
```

Or run `SimplyBasketballApplication.java` using IDE


## 🗄️ Database Configuration

### Database Tables Overview

| Table Name | Description |
|------|------|
| `users` | Users table |
| `players` | Players table |
| `coaches` | Coaches table |
| `teams` | Teams table |
| `matches` | Matches table |
| `training_session` | Training sessions table |
| `training_attendance` | Training attendance table |
| `training_injury` | Training injury table |
| `player_skill` | Player skills table |
| `skill_item` | Skill items table |
| `skill_category` | Skill categories table |
| `permission` | Permissions table |
| `role` | Roles table |
| `notifications` | Notifications table |
| `youth_player` | Youth players table |

For detailed table structure, please refer to [`basketball.sql`](basketball.sql) file.

## 📚 API Documentation

### API Base Path

All API endpoints are rooted at `/api`.

### Main Modules

| Module | Base Path | Description |
|------|-----------|------|
| User | `/api/user` | User registration, login, user management |
| Player | `/api/players` | Player information management, skill assessment |
| Coach | `/api/coaches` | Coach information query |
| Team | `/api/teams` | Team information management |
| Match | `/api/matches` | Match records, result management |
| Training | `/api/trainings` | Training plans, attendance management |
| Notification | `/api/notifications` | System notification publishing and management |
| Menu | `/api/user/menus` | User menu permissions |
| Route Permission | `/api/user/routes` | User route permissions |

### Complete API Documentation

For detailed CRUD API documentation, please refer to [`cudr.md`](cudr.md) file.

### Example Requests

#### User Login
```http
POST /api/user/login
Content-Type: application/json

{
  "username": "test",
  "password": "123456"
}
```

#### Get Player List
```http
GET /api/players?teamId=1
Authorization: Bearer <token>
```

#### Create Match
```http
POST /api/matches/up
Authorization: Bearer <token>
Content-Type: application/json

{
  "teamId": 1,
  "opponentName": "Opponent Team",
  "location": "HOME",
  "gameDate": "2026-03-25",
  "kickoffTime": "14:00:00"
}
```




