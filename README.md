# **PROJECT TITLE:🌸DERMA SENSE AI**
![Face Analysis](Images/Face_Analysis.png)
# DERMA-SENSE AI
### AI-Powered Skin Analysis and Personalized Skincare Recommendation Platform

<p align="center">
  <strong>Understand Your Skin. Build Your Routine. Track Your Progress.</strong>
</p>

DERMA-SENSE AI is an AI-powered skincare platform designed to help users understand their skin, identify their skin type, receive personalized skincare recommendations, and monitor changes in their skin over time.

The platform combines Machine Learning, Artificial Intelligence, Computer Vision, and a modern web application architecture to make skincare guidance more accessible, personalized, and data-driven.

The system is designed to support users with different skin types and skincare concerns through intelligent skin assessment, branded skincare product recommendations, skincare education, and progress tracking.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Project Objectives](#3-project-objectives)
4. [Key Features](#4-key-features)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture](#6-system-architecture)
7. [Machine Learning Model](#7-machine-learning-model)
8. [AI Skincare Assistant – Lumi](#8-ai-skincare-assistant--lumi)
9. [Product Recommendation System](#9-product-recommendation-system)
10. [Product Identification](#10-product-identification)
11. [Skin Progress Tracking](#11-skin-progress-tracking)
12. [Project Structure](#12-project-structure)
13. [Installation and Setup](#13-installation-and-setup)
14. [Environment Configuration](#14-environment-configuration)
15. [Running the Application](#15-running-the-application)
16. [API Documentation](#16-api-documentation)
17. [Machine Learning Model Information](#17-machine-learning-model-information)
18. [Database and Data Management](#18-database-and-data-management)
19. [Security and Privacy](#19-security-and-privacy)
20. [Future Improvements](#20-future-improvements)
21. [Testing](#21-testing)
22. [Contributing](#22-contributing)
23. [Disclaimer](#23-disclaimer)
24. [Author](#24-author)

---

# 1. Project Overview

DERMA-SENSE AI is a web-based skincare intelligence platform that uses artificial intelligence and machine learning to help users make more informed skincare decisions.

Traditional skincare selection often involves trial and error, generic product recommendations, and difficulty understanding individual skin characteristics.

DERMA-SENSE AI aims to address these challenges by integrating intelligent skin assessment with personalized skincare guidance.

Users can:

- Upload or capture facial images for AI-powered skin type analysis.
- Understand their predicted skin type.
- Record skin concerns and affected facial regions.
- Receive recommendations for specific branded skincare products.
- Identify skincare products using product information.
- Interact with an AI-powered skincare assistant called Lumi.
- Monitor their skincare journey through saved assessments and progress records.

The platform is designed for both Kenyan and international users, with an emphasis on internationally recognized skincare brands and accessible product information.

# 2. Problem Statement

Many skincare users experience difficulties identifying their skin type and selecting suitable skincare products.

Common challenges include:

- Difficulty distinguishing between different skin types.
- Lack of personalized skincare guidance.
- Confusion when choosing between skincare ingredients and products.
- Limited knowledge of product suitability.
- Inconsistent skincare routines.
- Difficulty monitoring changes in skin condition over time.
- Overreliance on generic skincare advice.

DERMA-SENSE AI addresses these challenges through an integrated platform that combines machine learning predictions, personalized recommendations, AI-assisted skincare education, and progress monitoring.

# 3. Project Objectives

The main objectives are:

1. Develop a machine learning model capable of predicting skin types from facial images.
2. Build an accessible web application for skin assessment.
3. Provide personalized recommendations based on skin type and skincare concerns.
4. Integrate an AI-powered skincare assistant for interactive guidance.
5. Enable users to track their skin assessments over time.
6. Support skincare product identification.
7. Build a scalable backend capable of supporting multiple users.
8. Provide a foundation for integrating more advanced AI and skincare intelligence features.

# 4. Key Features

## 4.1 User Authentication

DERMA-SENSE AI includes an authentication system that supports:

- User registration.
- User login.
- Password hashing.
- Token-based authentication.
- Protected application functionality.
- User-specific data access.

Authentication is implemented using FastAPI, SQLAlchemy, Argon2 password hashing, and JWT-based authentication.

## 4.2 AI Skin Assessment

<image-placeholder />

The Skin Assessment module allows users to submit facial images for machine learning analysis.

Supported assessment functionality includes:

- Image upload.
- Camera capture.
- Image processing.
- Skin type prediction.
- Prediction confidence information.
- Manual skin type selection.
- Selection of affected facial regions.
- Saving assessment results.

The system uses a trained deep learning model to classify skin types.

## 4.3 My Skin Profile

The My Skin Profile feature is intended to provide users with a centralized view of their skin information.

Its intended functionality includes:

- Skin type information.
- Skin concerns.
- Assessment history.
- Selected facial regions.
- Personalized skincare information.

The profile is designed to provide a foundation for more personalized recommendations.

## 4.4 Personalized Product Recommendations

DERMA-SENSE AI is designed to recommend actual branded skincare products rather than generic product categories alone.

Recommendations consider information such as:

- Predicted skin type.
- User-reported skin concerns.
- Product category.
- Product ingredients.
- Excluded ingredients.
- Product suitability.
- Available product information.

Supported skincare categories include:

- Cleansers.
- Moisturizers.
- Toners.
- Serums.
- Sunscreens.
- Other skincare products.

The product catalogue is designed to support international skincare brands, including:

- Anua.
- La Roche-Posay.
- CeraVe.
- COSRX.
- Purito Seoul.

The catalogue is intended to expand as more verified product information becomes available.

## 4.5 AI Skincare Assistant – Lumi

Lumi is the conversational AI assistant integrated into DERMA-SENSE AI.

Lumi is designed to provide friendly, knowledgeable, and accessible skincare guidance.

Its intended capabilities include:

- Explaining different skin types.
- Answering skincare-related questions.
- Explaining skincare ingredients.
- Providing routine guidance.
- Helping users understand product recommendations.
- Offering general skincare education.
- Supporting users as they build consistent skincare routines.

Lumi is designed to communicate in a friendly, inclusive, non-judgmental manner.

The assistant should prioritize evidence-informed guidance, acknowledge uncertainty, avoid unsupported medical claims, and never invent product information.

## 4.6 Skin Progress Tracking

The Skin Progress module allows users to monitor their skincare journey through saved assessment records.

Features include:

- Viewing previous assessments.
- Reviewing skin type predictions.
- Tracking assessment dates.
- Monitoring changes across assessments.
- Reviewing saved skin assessment information.

The goal is to help users understand how their skincare journey develops over time.

## 4.7 Product Identification

The Product Identification module is designed to help users identify skincare products using product information.

The backend integrates with the Open Beauty Facts API.

The functionality is intended to support:

- Product lookup.
- Product identification.
- Retrieving product information.
- Accessing available product details.
- Supporting informed skincare decisions.

Product identification is separate from skin type prediction and personalized product recommendations.

## 4.8 User Settings

The application includes a settings area for managing application-related preferences and user experience.

---

# 5. Technology Stack

DERMA-SENSE AI uses a modern full-stack architecture.

| Component | Technology |
|---|---|
| Frontend | React |
| Frontend build tool | Vite |
| Frontend language | JavaScript |
| Frontend styling | CSS |
| Backend | Python |
| Backend framework | FastAPI |
| API server | Uvicorn |
| Machine Learning | TensorFlow / Keras |
| Model architecture | EfficientNetB0 |
| Image processing | Pillow and NumPy |
| Authentication | JWT |
| Password hashing | Argon2 |
| ORM | SQLAlchemy |
| Database | SQLite |
| AI integration | Google Gemini |
| Knowledge retrieval | TF-IDF / RAG |
| Product information | Open Beauty Facts API |
| API documentation | FastAPI / Swagger UI |
| Version control | Git and GitHub |

---

# 6. System Architecture

DERMA-SENSE AI follows a client-server architecture.

### Frontend

The React frontend provides the user interface and communicates with the backend through HTTP requests.

Responsibilities include:

- User authentication interfaces.
- Skin assessment.
- Image submission.
- Displaying predictions.
- Product recommendation interfaces.
- Progress visualization.
- AI assistant interaction.
- User settings.

### Backend

The FastAPI backend handles application logic, data processing, model inference, authentication, and external AI integrations.

Responsibilities include:

- API request handling.
- Authentication and authorization.
- Image processing.
- Machine learning inference.
- Product recommendation logic.
- Skin progress management.
- AI assistant processing.
- Product identification.

### Machine Learning Layer

The machine learning component processes facial images and generates skin type predictions using the trained EfficientNetB0 model.

### Data Layer

The data layer stores application records, including authentication and skin progress information, using the configured database and persistence services.

### Architecture Diagram

```text
                 USER
                  |
                  v
          REACT FRONTEND
             (Vite)
                  |
                  v
             FASTAPI
              BACKEND
                  |
       +----------+----------+
       |          |          |
       v          v          v
   MACHINE      AUTH      APPLICATION
   LEARNING     SYSTEM      SERVICES
       |          |          |
       v          v          |
  EfficientNetB0  JWT        |
       |                     |
       +----------+----------+
                  |
       +----------+----------+
       |          |          |
       v          v          v
    SQLite     Google     Open Beauty
    Database   Gemini     Facts API
                  |
                  v
             LUMI AI
```

---

# 7. Machine Learning Model

The core skin classification component uses a convolutional neural network based on EfficientNetB0.

EfficientNetB0 was selected because it provides a balance between computational efficiency and image classification performance.

### Model Development

The model was trained using a skin image dataset obtained from Roboflow.

The dataset was distributed under the Creative Commons Attribution 4.0 International (CC BY 4.0) licence.

Dataset information:

| Metric | Value |
|---|---:|
| Original exported images | 4,093 |
| Cleaned dataset images | 4,039 |
| Training images | 2,827 |
| Validation images | 606 |
| Test images | 606 |
| Image dimensions | 640 × 640 |
| Model input dimensions | 224 × 224 × 3 |

### Model Architecture

- EfficientNetB0 backbone.
- Transfer learning.
- Image preprocessing.
- Feature extraction.
- Classification output layer.
- Probability-based predictions.

### Current Model Classes

The integrated model currently predicts four classes:

1. Combination skin.
2. Dry skin.
3. Normal skin.
4. Oily skin.

The broader product design also considers additional skin classifications, including combination-normal-oily and combination-dry-normal. These should not be interpreted as separate model outputs unless the model is retrained and updated accordingly.

### Model Performance

| Evaluation Metric | Result |
|---|---:|
| Validation accuracy | 65.39% |
| Test accuracy | 68.14% |

These results represent the model's performance on the evaluated dataset, not a guarantee of equivalent performance on real-world facial images.

### Model Location

```text
models/
└── derma_sense_skin_type_final.keras
```

The model is loaded by the backend during skin assessment inference.

---

# 8. AI Skincare Assistant – Lumi

Lumi is the conversational intelligence component of DERMA-SENSE AI.

It is designed to provide interactive skincare assistance rather than simply returning predefined answers.

### Main Responsibilities

- Skincare education.
- Skin type explanations.
- Ingredient information.
- Routine guidance.
- Product-related questions.
- General skincare support.

### AI Technology

The backend integrates Google Gemini for conversational AI functionality.

The application also uses Retrieval-Augmented Generation (RAG) to support responses with relevant skincare knowledge.

The retrieval component uses TF-IDF-based document retrieval.

### Design Principles

Lumi should:

- Be friendly and approachable.
- Avoid shaming users about their skin.
- Provide clear and understandable explanations.
- Acknowledge uncertainty.
- Avoid inventing product details.
- Avoid diagnosing medical skin conditions.
- Encourage professional medical advice when appropriate.

---

# 9. Product Recommendation System

The DERMA-SENSE AI recommendation system aims to connect skin assessment results with relevant branded skincare products.

Instead of recommending only generic categories, the platform is designed to identify specific products that may suit a user's skin characteristics and preferences.

### Recommendation Inputs

- Predicted skin type.
- User-selected skin type where applicable.
- Reported skin concerns.
- Product category.
- Ingredient exclusions.
- Product catalogue information.

### Product Categories

| Category | Purpose |
|---|---|
| Cleanser | Removes dirt, oil and impurities |
| Moisturizer | Supports skin hydration |
| Toner | Provides additional skincare support |
| Serum | Delivers targeted skincare ingredients |
| Sunscreen | Helps protect against UV exposure |

### Supported Brands

The catalogue is intended to include products from international brands such as Anua, CeraVe, COSRX, La Roche-Posay, and Purito Seoul.

### Recommendation Principles

The recommendation engine should prioritize:

- Relevant ingredients.
- Skin compatibility.
- Product suitability.
- Ingredient exclusions.
- Reliable product information.
- Clear explanations.

Recommendations are informational and should not be treated as medical prescriptions.

---

# 10. Product Identification

The Product Identification service is implemented in the backend.

It integrates with Open Beauty Facts to retrieve available product information.

### External Integration

Open Beauty Facts:

https://world.openbeautyfacts.org/

### Backend Endpoint

```http
POST /api/v1/product-identification/identify
```

The service is designed to retrieve and process available product information using the external product database.

Product identification does not independently establish whether a product is suitable for a particular user's skin.

---

# 11. Skin Progress Tracking

The Skin Progress module provides a way for users to review saved skin assessment information over time.

### Main Capabilities

- Save assessment records.
- Retrieve previous assessments.
- Display historical skin analysis.
- Review skin type predictions.
- Monitor assessment timelines.

### Data Persistence

The backend uses SQLite for application data persistence.

Database location:

```text
database/
└── dermasense_progress.db
```

The actual database structure is defined by the application's backend models and database configuration.

---

# 12. Project Structure

The project is organized into separate frontend, backend, model, database, and environment components.

```text
DERMA-SENSE-AI/
│
├── backend/
│   │
│   └── app/
│       │
│       ├── main.py
│       │
│       ├── routes/
│       │   ├── auth.py
│       │   ├── analysis.py
│       │   ├── chat.py
│       │   ├── products.py
│       │   ├── progress.py
│       │   ├── routine.py
│       │   └── product_identification.py
│       │
│       ├── schemas/
│       │   ├── auth.py
│       │   ├── chat.py
│       │   └── ...
│       │
│       ├── services/
│       │   ├── skincare_assistant.py
│       │   ├── product_identification_service.py
│       │   └── ...
│       │
│       ├── models/
│       └── ...
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   │
│   │   ├── components/
│   │   │
│   │   ├── pages/
│   │   │
│   │   ├── styles/
│   │   │
│   │   ├── context/
│   │   │
│   │   ├── services/
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── models/
│   └── derma_sense_skin_type_final.keras
│
├── database/
│   └── dermasense_progress.db
│
├── dermasense_env/
│
├── README.md
└── ...
```

**Note:** This is a logical overview of the main project components. Some files and directories are omitted for readability. Refer to the actual repository for the complete structure.

---

# 13. Installation and Setup

## Prerequisites

Before installing DERMA-SENSE AI, ensure the following software is available:

- Python 3.10–3.12, subject to compatibility with the project's installed dependencies.
- Node.js and npm.
- Git.
- Visual Studio Code or another code editor.
- A modern web browser.

The development environment used for this project includes Windows 11, Python 3.12.7, Anaconda, Git Bash, and Visual Studio Code.

## Step 1: Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate into the project directory:

```bash
cd DERMA-SENSE-AI
```

## Step 2: Create a Python Virtual Environment

On Windows using Git Bash:

```bash
python -m venv dermasense_env
```

The project uses a dedicated virtual environment to isolate Python dependencies.

## Step 3: Install Backend Dependencies

Activate the environment:

```bash
source dermasense_env/Scripts/activate
```

Install the dependencies listed in the backend requirements file:

```bash
pip install -r backend/requirements.txt
```

If the requirements file is not populated, install the dependencies specified by the current backend imports and project configuration before running the application.

## Step 4: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

---

# 14. Environment Configuration

DERMA-SENSE AI uses environment variables for application configuration and external service credentials.

Create the required environment configuration using the variable names expected by the backend.

Example configuration:

```env
# Backend configuration
HOST=127.0.0.1
PORT=8000

# Authentication
SECRET_KEY=your_secure_secret_key
ALGORITHM=HS256

# Google Gemini
GEMINI_API_KEY=your_gemini_api_key

# Frontend API configuration
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Important:

- Replace example values with actual configuration values.
- Never commit API keys or secret credentials.
- Use a secure randomly generated authentication secret.
- Confirm the actual environment variable names in the application's configuration files.
- Do not expose private backend credentials through frontend environment variables.

---

# 15. Running the Application

DERMA-SENSE AI runs as two separate development services.

## Start the Backend

From the project root:

```bash
./dermasense_env/Scripts/python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

### Verify Backend Health

```text
http://127.0.0.1:8000/health
```

### Access API Documentation

```text
http://127.0.0.1:8000/docs
```

FastAPI automatically generates interactive API documentation.

## Start the Frontend

Open another terminal:

```bash
cd frontend
```

Run:

```bash
npm run dev
```

The frontend development server is typically available at:

```text
http://localhost:5173
```

Open the address in your browser to access DERMA-SENSE AI.

---

# 16. API Documentation

The backend exposes REST API endpoints for the different application modules.

The main API prefix is:

```text
/api/v1
```

### Authentication

```http
POST /api/v1/auth/register
POST /api/v1/auth/login
```

These endpoints support user registration and authentication.

### Skin Analysis

```text
/api/v1/analysis
```

The analysis module handles skin assessment requests and model predictions.

Refer to the FastAPI Swagger documentation for the exact registered HTTP methods and request schemas.

### AI Assistant

```http
POST /api/v1/chat/ask
```

Handles conversational skincare questions through Lumi.

### Product Identification

```http
POST /api/v1/product-identification/identify
```

Handles skincare product identification requests.

### Product Recommendations

```text
/api/v1/products
```

Handles product-related functionality.

### Skin Progress

```text
/api/v1/progress
```

Handles skin progress and saved assessment information.

### Skincare Routine

```text
/api/v1/routine
```

Provides the backend route for skincare routine functionality.

For complete endpoint details, request schemas, response models, and authentication requirements, visit:

http://127.0.0.1:8000/docs

---

# 17. Machine Learning Model Information

The skin classification model is stored locally.

```text
models/derma_sense_skin_type_final.keras
```

### Model Input

```text
224 × 224 × 3
```

The model expects preprocessed RGB image data.

### Model Output

Four classification probabilities corresponding to:

```text
Combination
Dry
Normal
Oily
```

The backend processes the model output and returns the skin type prediction.

### Model Considerations

The model's predictions are influenced by:

- Image quality.
- Lighting conditions.
- Camera quality.
- Facial image characteristics.
- Training dataset diversity.
- Model generalization.

Predictions should be interpreted as estimates rather than definitive dermatological assessments.

---

# 18. Database and Data Management

DERMA-SENSE AI uses SQLite for application data persistence.

The main database is:

```text
database/dermasense_progress.db
```

SQLAlchemy is used for database interaction and object-relational mapping.

The database supports application data such as:

- User accounts.
- Skin assessment records.
- Progress information.
- Other application-related records defined by the backend models.

Database structure and relationships are maintained through the backend's database models and configuration.

---

# 19. Security and Privacy

DERMA-SENSE AI is designed with user data protection in mind.

Security considerations include:

- Password hashing using Argon2.
- JWT-based authentication.
- Protected API endpoints.
- User-specific data access.
- Environment-based secret management.
- Backend-controlled API credentials.

Facial images and skin assessment information should be handled carefully because they can contain sensitive personal information.

Production deployment should include:

- HTTPS.
- Secure authentication configuration.
- Appropriate access controls.
- Secure database management.
- Data retention policies.
- Proper image storage and deletion policies.
- Input validation.
- Rate limiting.
- Monitoring and logging.

The current development configuration should not be assumed to be production-hardened.

---

# 20. Future Improvements

DERMA-SENSE AI is designed to evolve into a more comprehensive skincare intelligence platform.

Potential future enhancements include:

### Machine Learning

- Expand the training dataset.
- Improve model accuracy and generalization.
- Support additional skin classifications.
- Explore skin concern detection.
- Improve confidence calibration.
- Evaluate performance across diverse skin tones and imaging conditions.

### Personalized Recommendations

- Expand the international product catalogue.
- Improve ingredient-based matching.
- Integrate verified product information.
- Add product availability and pricing information.
- Support more skincare brands.
- Improve recommendation explanations.

### Lumi AI

- Improve response speed.
- Enhance conversation context.
- Improve retrieval accuracy.
- Integrate more verified skincare knowledge.
- Personalize responses using user-approved skin profile information.

### User Experience

- Complete the My Skin Profile experience.
- Improve assessment visualizations.
- Enhance progress tracking.
- Improve mobile responsiveness.
- Expand routine management.
- Improve product comparison functionality.

### Platform Development

- Production deployment.
- Cloud database integration.
- Secure image storage.
- Multi-user scalability.
- Monitoring and analytics.
- Automated testing and continuous integration.

---

# 21. Testing

The project should be tested across its major components.

### Backend Testing

Validate:

- API functionality.
- Authentication.
- Database operations.
- Skin prediction.
- Product recommendations.
- Product identification.
- Lumi AI responses.
- Progress persistence.

### Frontend Testing

Validate:

- Registration and login.
- Navigation.
- Skin assessment.
- Image upload and camera capture.
- Prediction display.
- Product recommendations.
- AI assistant interactions.
- Progress visualization.
- Responsive layouts.

### Machine Learning Testing

Evaluate:

- Validation accuracy.
- Test accuracy.
- Prediction consistency.
- Image preprocessing.
- Performance on unseen images.

### Build Verification

Frontend:

```bash
cd frontend
npm run build
```

Backend import verification:

```bash
./dermasense_env/Scripts/python.exe -c "import backend.app.main"
```

Backend compilation:

```bash
./dermasense_env/Scripts/python.exe -m compileall backend/app
```

---

# 22. Contributing

Contributions and improvements are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your implementation.
5. Commit your changes.
6. Submit a pull request.

Example:

```bash
git checkout -b feature/your-feature-name
```

Commit:

```bash
git add .
git commit -m "Add: description of feature"
```

Push:

```bash
git push origin feature/your-feature-name
```

Ensure that changes do not expose API keys, private user information, or other sensitive data.

---

# 23. Disclaimer

DERMA-SENSE AI is an informational skincare support platform.

Its machine learning predictions and AI-generated recommendations are intended for educational and general skincare guidance.

The platform does not provide medical diagnoses, replace dermatologists, or guarantee that a skincare product will be suitable for every individual.

Users experiencing persistent irritation, severe acne, allergic reactions, or other concerning skin conditions should seek advice from a qualified healthcare professional.

Product recommendations should always be reviewed against individual ingredient sensitivities and product instructions.

---

# 24. Author

**Faith Mumbi Githaiga**

Software Engineering Student | AI/ML Enthusiast | Full-Stack Developer

DERMA-SENSE AI is a software engineering project exploring the integration of Artificial Intelligence, Machine Learning, Computer Vision, and web technologies to improve personalized skincare guidance.

### Project Focus

- Artificial Intelligence.
- Machine Learning.
- Computer Vision.
- Full-Stack Web Development.
- Personalized Skincare Technology.
- Intelligent Recommendation Systems.

---

<p align="center">
  <strong>DERMA-SENSE AI</strong>
  <br/>
  Understand Your Skin. Build Your Routine. Track Your Progress.
</p>

<p align="center">
  Made with care and technology.
</p>
