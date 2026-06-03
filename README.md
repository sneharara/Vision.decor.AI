# VisionDecor AI - Modern Interior Styling Platform (MVP)

VisionDecor AI is an AI-powered interior design and decor recommendation platform. Users can upload images of rooms, describe desired decor modifications (style prompts), generate redesigned layouts using AI, and receive product recommendations with direct shopping links (Amazon, Flipkart, Meesho).

## Tech Stack

- **Frontend:** React.js, Tailwind CSS v3, React Router, Lucide Icons, Axios.
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), Multer, JWT authentication, bcryptjs.

---

## Directory Structure

```
vision-decor-ai/
├── package.json (root runner config)
├── backend/
│   ├── config/db.js (database connection)
│   ├── controllers/ (authentication, designs, and products business logic)
│   ├── middleware/authMiddleware.js (JWT route protection)
│   ├── models/ (User, Design, and Product Mongoose schemas)
│   ├── services/aiService.js (AI Service abstraction layer)
│   ├── routes/ (Express router definitions)
│   ├── uploads/ (local repository for user-uploaded room blueprints)
│   ├── seed.js (database seeder script for mock products)
│   ├── server.js (main API server startup file)
│   └── .env (backend config)
└── frontend/
    ├── src/
    │   ├── components/ (Layout, Sidebar, ComparisonSlider, DesignCard, PrivateRoute)
    │   ├── context/AuthContext.jsx (global authentication token context)
    │   ├── pages/ (Login, Signup, Dashboard, DesignGenerator, DesignResults, Products)
    │   ├── services/api.js (Axios wrapper with interceptors)
    │   ├── App.jsx (routing mapping)
    │   ├── index.css (custom scrollbars and animations loading)
    │   └── main.jsx
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    └── package.json
```

---

## Prerequisites

- **Node.js** (v16.0.0 or higher)
- **MongoDB** running locally or a MongoDB Atlas connection string.

---

## Setup & Running the Application

### 1. Configure the Environment
Open `backend/.env` and verify your MongoDB URI and port configuration:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/vision-decor-ai
JWT_SECRET=visiondecor_secret_jwt_key_987654321_abcdef
NODE_ENV=development
```

### 2. Install Dependencies
You can install dependencies for the root, backend, and frontend at once by executing the following command in the root folder:
```bash
npm run install-all
```

### 3. Seed the Database
Run the seed script to populate your MongoDB with the mock decor products:
```bash
npm run seed
```

### 4. Start the Application
Boot the backend API server and Vite frontend dev environment concurrently:
```bash
npm run dev
```

The application will load at:
- **Frontend Dev URL:** http://localhost:5173
- **Backend API URL:** http://localhost:5000

---

## AI Service Abstraction Layer & Future Integrations

The MVP is built with a clean separation of concerns in the backend:
- `controllers/` call `services/aiService.js` to trigger room alterations.
- `aiService.js` is an abstraction layer. For the MVP, it simulates generation latency and returns a mock styled room and a list of elements added (e.g. wallpaper, ergonomic chair) according to the user's selected style.
- **Plugging in DALL-E 3 / Stable Diffusion:** You can replace the mock generation inside `aiService.js` with the official OpenAI SDK calls without modifying any controller or frontend React code.
- **Plugging in Product Recommendation Matching:** In the future, you can send the list of extracted items returned by the AI service to query the `Product` collection automatically to recommend real matches within the user's budget bracket.
