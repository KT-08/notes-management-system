📄 2. DESIGN DOCUMENT
🔹 System Overview

The application follows a client-server architecture:

Frontend → User Interface (React)
Backend → Data handling (Node.js)
Storage → JSON file / Local Storage
🔹 Architecture Diagram (Text Format)
User → Frontend (React UI) → Backend (Node.js API) → JSON File (Data Storage)
🔹 Module Design
1. Frontend Module
Input form for notes
Display list of notes
Buttons: Add, Edit, Delete
2. Backend Module
API endpoints:
GET /notes
POST /notes
PUT /notes/:id
DELETE /notes/:id
3. Data Storage Module
Notes stored in JSON format:
[
  {
    "id": 1,
    "title": "Sample Note",
    "content": "This is a note"
  }
]
🔹 UI Design
Pages:
Home Page
List of notes
Add button
Add/Edit Note Page
Title input
Content textarea
Save button
🔹 Data Flow
User enters note
Data sent to backend
Backend stores in JSON
Data retrieved and displayed