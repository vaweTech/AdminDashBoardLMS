


"use client";

import CheckAuth from "../../lib/CheckAuth";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState, useEffect } from "react";
import { db } from "../../lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export default function PracticePage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Function to create URL-friendly slug from course title
  const createSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  // Function to get the appropriate image based on course title
  const getCourseImage = (courseTitle) => {
    const title = courseTitle.toLowerCase();
    
    if (title.includes('java')) {
      return '/javaimage.jpg';
    } else if (title.includes('python')) {
      return '/pythonimge.jpeg';
    } else if (title.includes('c') && !title.includes('react')) {
      return '/cimage.jpg';
    } else if (title.includes('react')) {
      return '/react.jpg';
    } else if (title.includes('crt') || title.includes('aptitude') || title.includes('placement')) {
      return '/crtimage.jpeg';
    } else {
      return '/LmsImg.jpg';
    }
  };

  // Load courses from Firestore
  useEffect(() => {
    async function fetchCourses() {
      try {
        const coursesSnap = await getDocs(collection(db, "courses"));
        const coursesList = coursesSnap.docs.map(doc => ({
          id: doc.id,
          title: doc.data().title,
          slug: createSlug(doc.data().title),
          description: doc.data().description || "Test your knowledge with MCQs.",
          image: getCourseImage(doc.data().title)
        }));
        setCourses(coursesList);
        console.log("Loaded courses for practice:", coursesList);
      } catch (error) {
        console.error("Error loading courses:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  return (
    <CheckAuth>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 p-4 sm:p-6 lg:p-10 text-white">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 sm:mb-10 lg:mb-12 px-4">
          Practice <span className="text-cyan-400">session</span>
        </h1>

        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400"></div>
          </div>
        )}

        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
            {/* Dynamic Course MCQ Cards */}
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white/10 border border-gray-700 rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-cyan-500/40 hover:border-cyan-400 transition cursor-pointer"
              >
                <Image
                  src={course.image}
                  alt={course.title}
                  width={400}
                  height={160}
                  className="h-32 sm:h-40 w-full object-cover"
                />
                <div className="p-4 sm:p-6">
                  <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold mb-2">{course.title}</h2>
                  <p className="text-gray-300 mb-3 sm:mb-4 text-xs sm:text-sm">{course.description}</p>
                  <button
                    onClick={() => router.push(`/practice/${course.slug}`)}
                    className="px-3 sm:px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-md text-white font-medium text-sm sm:text-base"
                  >
                    Click to Start →
                  </button>
                </div>
              </div>
            ))}

            {/* Coding Questions Card */}
            <div
              className="bg-white/10 border border-gray-700 rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-cyan-500/40 hover:border-cyan-400 transition cursor-pointer"
            >
              <Image
                src="/codingimage.jpg"
                alt="Coding Questions"
                width={400}
                height={160}
                className="h-32 sm:h-40 w-full object-cover"
              />
              <div className="p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold mb-2">Coding Questions</h2>
                <p className="text-gray-300 mb-3 sm:mb-4 text-xs sm:text-sm">
                  Solve coding challenges and improve your problem-solving skills.
                </p>
                <button
                  onClick={() => router.push("/practice/coding")}
                  className="px-3 sm:px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-md text-white font-medium text-sm sm:text-base"
                >
                  Start Coding →
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && courses.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No practice topics available yet.</p>
          </div>
        )}
      </div>
    </CheckAuth>
  );
}
