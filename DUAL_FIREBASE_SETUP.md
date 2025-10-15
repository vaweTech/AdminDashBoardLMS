# Dual Firebase Setup Documentation

## Overview

This application now uses **TWO separate Firebase instances** for better memory management and data organization:

### 1. Primary Firebase (firebase.js)
**Purpose:** Handles all core application data
- User authentication (students, trainers, admins)
- Course metadata (title, description, syllabus, courseCode)
- Chapters and course content
- Student data and profiles
- Enrollments and unlocks
- Chapter access management
- Payments and receipts
- Enquiries and demo sessions
- User management

### 2. MCQ Firebase (firebaseMCQs.js)
**Purpose:** Dedicated to MCQs and Progress Tests for optimized memory management
- Progress Test assignments (MCQ and Coding)
- MCQ questions and options
- Coding questions and test cases
- Student submissions
- Test results and scores

## Firebase Configuration

### Primary Firebase Configuration
```javascript
// Located in: lib/firebase.js
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};
```

### MCQ Firebase Configuration
```javascript
// Located in: lib/firebaseMCQs.js
const firebaseMCQConfig = {
  apiKey: "AIzaSyDnrfMoTNMlghOiQ3hzevfTAKJpUaeC7yA",
  authDomain: "questions-for-lms.firebaseapp.com",
  projectId: "questions-for-lms",
  storageBucket: "questions-for-lms.firebasestorage.app",
  messagingSenderId: "979937209773",
  appId: "1:979937209773:web:0f1dcfea907ce75af50524",
  measurementId: "G-TDVWRXXNFR"
};
```

## Database Structure

### Primary Firebase Structure
```
/courses
  /{courseId}
    - title
    - description
    - courseCode
    - syllabus[]
    /chapters
      /{chapterId}
        - title
        - topics
        - video
        - liveClassLink
        - recordedClassLink
        - pdfDocument
        - classDocs
        - order

/students
  /{studentId}
    - name
    - email
    - uid
    - role
    - chapterAccess
    - coursesTitle[]

/trainers
/unlocks
/payments
/enquiries
/demoSessions
```

### MCQ Firebase Structure
```
/courses
  /{courseId}
    /assignments
      /{assignmentId}
        - title
        - dueDate
        - day
        - type (mcq | coding)
        - questions[]
          - question
          - options[] (for MCQ)
          - correctAnswer (for MCQ)
          - explanation (for MCQ)
          - description (for coding)
          - language (for coding)
          - testCases[] (for coding)
        /submissions
          /{submissionId}
            - studentId
            - studentName
            - submittedAt
            - mcqAnswers{} (for MCQ)
            - codingSolution (for coding)
            - language (for coding)
            - autoScore
            - testSummary
            - resultStatus
```

## How to Use Both Firebases

### Method 1: Direct Import (Recommended for Most Cases)

```javascript
import { db } from "../lib/firebase";           // Primary Firebase
import { mcqDb } from "../lib/firebaseMCQs";    // MCQ Firebase
import { collection, getDocs } from "firebase/firestore";

// Fetch courses from primary Firebase
const coursesSnap = await getDocs(collection(db, "courses"));

// Fetch assignments from MCQ Firebase
const assignmentsSnap = await getDocs(collection(mcqDb, "courses", courseId, "assignments"));
```

### Method 2: Using Helper Functions

```javascript
import { assignmentHelpers, courseHelpers } from "../lib/firebaseHelper";

// Get all courses (from primary Firebase)
const courses = await courseHelpers.getCourses();

// Get assignments (from MCQ Firebase)
const assignments = await assignmentHelpers.getAssignments(courseId);

// Create assignment (in MCQ Firebase)
const assignmentId = await assignmentHelpers.createAssignment(courseId, assignmentData);

// Get submissions (from MCQ Firebase)
const submissions = await assignmentHelpers.getSubmissions(courseId, assignmentId);
```

## Modified Files

### 1. lib/firebaseMCQs.js (NEW)
- Second Firebase configuration
- Exports `mcqDb` for MCQ database operations
- Uses named app 'mcq-firebase' to avoid conflicts

### 2. lib/firebaseHelper.js (NEW)
- Helper functions for both databases
- `assignmentHelpers` - CRUD operations for assignments and submissions
- `courseHelpers` - Read operations for courses
- Automatic database selection based on collection type

### 3. app/Admin/tutorials/page.jsx (UPDATED)
- Imports `mcqDb` from firebaseMCQs
- Creates assignments in MCQ Firebase
- Updates assignments in MCQ Firebase
- Deletes assignments from MCQ Firebase
- Fetches assignments from MCQ Firebase

### 4. app/assignments/page.jsx (UPDATED)
- Imports `mcqDb` from firebaseMCQs
- Fetches assignments from MCQ Firebase
- Fetches submissions from MCQ Firebase
- Student data still from primary Firebase

### 5. app/Admin/assignments/page.jsx (UPDATED)
- Imports `mcqDb` from firebaseMCQs
- Fetches assignments from MCQ Firebase
- Fetches submissions from MCQ Firebase
- Course metadata from primary Firebase

### 6. app/courses/[id]/assignments/[assignmentId]/page.jsx (UPDATED)
- Imports `mcqDb` from firebaseMCQs
- Fetches assignment details from MCQ Firebase
- Creates/updates submissions in MCQ Firebase
- Student access check from primary Firebase

## Benefits of Dual Firebase Setup

### 1. **Better Memory Management**
- MCQ questions and test data separated from user data
- Reduces read operations on primary database
- Faster query performance

### 2. **Improved Scalability**
- Independent scaling for MCQ/test data
- Separate quotas and limits
- Better resource allocation

### 3. **Enhanced Organization**
- Clear separation of concerns
- Easier to maintain and debug
- Better data isolation

### 4. **Reduced Costs**
- Optimized read/write operations
- Better caching strategies
- Reduced duplicate data

### 5. **Flexibility**
- Can use different Firebase plans for each
- Independent backup strategies
- Easier to migrate or update

## Data Flow

### Creating a Progress Test
1. Admin creates assignment in `/Admin/tutorials`
2. Assignment stored in **MCQ Firebase**: `/courses/{courseId}/assignments/{assignmentId}`
3. Questions (MCQ or Coding) stored with assignment

### Student Taking a Test
1. Student navigates to assignment page
2. System checks access from **Primary Firebase**: `/students/{studentId}/chapterAccess`
3. Fetches assignment from **MCQ Firebase**: `/courses/{courseId}/assignments/{assignmentId}`
4. Student submits answers
5. Submission stored in **MCQ Firebase**: `/courses/{courseId}/assignments/{assignmentId}/submissions/{submissionId}`

### Viewing Results
1. Admin/Student requests submissions
2. System fetches from **MCQ Firebase**: submissions collection
3. Auto-score calculated and displayed
4. No impact on primary database

## Migration Notes

### Existing Data
If you have existing assignments in your primary Firebase, you'll need to migrate them to the MCQ Firebase:

```javascript
// Migration script example (run once)
const migrateAssignments = async () => {
  const coursesSnap = await getDocs(collection(db, "courses"));
  
  for (const courseDoc of coursesSnap.docs) {
    const assignmentsSnap = await getDocs(
      collection(db, "courses", courseDoc.id, "assignments")
    );
    
    for (const assignmentDoc of assignmentsSnap.docs) {
      const data = assignmentDoc.data();
      
      // Copy to MCQ Firebase
      await addDoc(
        collection(mcqDb, "courses", courseDoc.id, "assignments"),
        data
      );
      
      // Migrate submissions if any
      const submissionsSnap = await getDocs(
        collection(db, "courses", courseDoc.id, "assignments", assignmentDoc.id, "submissions")
      );
      
      for (const submissionDoc of submissionsSnap.docs) {
        const submissionData = submissionDoc.data();
        await addDoc(
          collection(mcqDb, "courses", courseDoc.id, "assignments", assignmentDoc.id, "submissions"),
          submissionData
        );
      }
    }
  }
};
```

## Important Notes

### ⚠️ Security Rules
Make sure to set up proper security rules for the MCQ Firebase project:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Assignments - Admins can write, authenticated users can read
    match /courses/{courseId}/assignments/{assignmentId} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.role == 'admin';
      
      // Submissions - Students can write their own, admins can read all
      match /submissions/{submissionId} {
        allow read: if request.auth != null;
        allow create: if request.auth != null;
        allow update: if request.auth != null && 
                        (resource.data.studentId == request.auth.uid || 
                         request.auth.token.role == 'admin');
      }
    }
  }
}
```

### ✅ Authentication
- Authentication is still handled by the **Primary Firebase**
- MCQ Firebase doesn't need authentication setup
- User tokens from Primary Firebase work across both databases

### 📊 Analytics
- Both Firebase instances have analytics enabled
- Track separately for better insights
- MCQ Firebase tracks test interactions
- Primary Firebase tracks user activity

## Troubleshooting

### Issue: "Firebase app named 'mcq-firebase' already exists"
**Solution:** The code handles this automatically by checking for existing apps.

### Issue: "Insufficient permissions"
**Solution:** Ensure Firebase security rules are properly configured for both databases.

### Issue: Data not appearing
**Solution:** 
1. Check which Firebase instance should store the data
2. Verify imports (db vs mcqDb)
3. Check Firebase console for both projects

### Issue: Slow performance
**Solution:**
1. Verify you're using the correct Firebase for each operation
2. Check for unnecessary cross-database reads
3. Implement proper caching strategies

## Testing Checklist

- [ ] Create new progress test (MCQ)
- [ ] Create new progress test (Coding)
- [ ] Student can view assigned progress tests
- [ ] Student can submit MCQ answers
- [ ] Student can submit coding solutions
- [ ] Admin can view all submissions
- [ ] Auto-scoring works for MCQ
- [ ] Auto-scoring works for coding tests
- [ ] Existing students can access their previous submissions
- [ ] Course access control still works

## Support

For issues or questions regarding the dual Firebase setup, please check:
1. This documentation
2. Firebase console for both projects
3. Browser console for error messages
4. Network tab for API calls

## Future Improvements

- [ ] Implement data sync/backup between databases
- [ ] Add monitoring for both Firebase instances
- [ ] Create admin dashboard for database statistics
- [ ] Implement automatic migration tools
- [ ] Add caching layer for frequently accessed data

