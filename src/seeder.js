const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load env
dotenv.config();

// Load models
const User = require('./models/User');
const College = require('./models/College');
const Course = require('./models/Course');
const AcademicYear = require('./models/AcademicYear');
const Semester = require('./models/Semester');
const Subject = require('./models/Subject');
const Material = require('./models/Material');
const Bookmark = require('./models/Bookmark');
const Download = require('./models/Download');
const Banner = require('./models/Banner');
const Notification = require('./models/Notification');
const AppConfig = require('./models/AppConfig');

const { ROLES, MATERIAL_TYPES, EXAM_TYPES, COLLEGE_TYPES } = require('./utils/constants');

// Create lightweight sample PDF buffer if not exists
const createSamplePdf = (filePath, title) => {
  if (fs.existsSync(filePath)) return;

  const pdfHeader = '%PDF-1.4\n';
  const pdfBody =
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n' +
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n' +
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n' +
    `4 0 obj\n<< /Length 85 >>\nstream\nBT\n/F1 24 Tf\n100 700 Td\n(${title}) Tj\nET\nendstream\nendobj\n`;
  const pdfFooter = 'xref\n0 5\n0000000000 65535 f \ntrailer\n<< /Root 1 0 R /Size 5 >>\nstartxref\n300\n%%EOF';

  fs.writeFileSync(filePath, pdfHeader + pdfBody + pdfFooter);
};

// Connect DB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studyhub');
    console.log('✅ Connected to MongoDB for Seeding...');
  } catch (err) {
    console.error('❌ Connection error:', err);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    console.log('🧹 Clearing existing collections...');
    await Promise.all([
      User.deleteMany(),
      College.deleteMany(),
      Course.deleteMany(),
      AcademicYear.deleteMany(),
      Semester.deleteMany(),
      Subject.deleteMany(),
      Material.deleteMany(),
      Bookmark.deleteMany(),
      Download.deleteMany(),
      Banner.deleteMany(),
      Notification.deleteMany(),
      AppConfig.deleteMany(),
    ]);

    // Ensure upload directories exist
    const dirs = [
      'uploads/materials',
      'uploads/thumbnails',
      'uploads/profiles',
      'uploads/colleges',
      'uploads/banners',
    ];
    dirs.forEach((d) => {
      const full = path.join(process.cwd(), d);
      if (!fs.existsSync(full)) fs.mkdirSync(full, { recursive: true });
    });

    // Create sample physical files for instant testing
    createSamplePdf(path.join(process.cwd(), 'uploads/materials/os_2024_endsem.pdf'), 'Operating System 2024 End Sem Paper');
    createSamplePdf(path.join(process.cwd(), 'uploads/materials/os_2023_endsem.pdf'), 'Operating System 2023 End Sem Paper');
    createSamplePdf(path.join(process.cwd(), 'uploads/materials/os_2022_midsem.pdf'), 'Operating System 2022 Mid Sem Paper');
    createSamplePdf(path.join(process.cwd(), 'uploads/materials/os_handwritten_notes.pdf'), 'Operating System Handwritten Notes By Topper');
    createSamplePdf(path.join(process.cwd(), 'uploads/materials/dbms_notes.pdf'), 'Database Management Systems Full Notes');
    createSamplePdf(path.join(process.cwd(), 'uploads/materials/dsa_important_questions.pdf'), 'Data Structures Important Questions');
    createSamplePdf(path.join(process.cwd(), 'uploads/materials/java_notes.pdf'), 'Java Programming Handwritten Notes');
    createSamplePdf(path.join(process.cwd(), 'uploads/materials/python_unit1.pdf'), 'Python Programming Unit 1 Notes');

    console.log('🌱 Seeding App Config...');
    await AppConfig.create({
      key: 'app_settings',
      appName: 'StudyHub',
      appTagline: 'All Study Materials - Notes, Books, Guides and Previous Papers',
      appVersion: '1.0.0',
      minRequiredVersion: '1.0.0',
      onboardingSlides: [
        {
          id: 1,
          title: 'All Study Materials',
          description: 'Notes, Books, Guides and Previous Papers - All in One Place',
          imageUrl: '/uploads/banners/onboarding1.png',
        },
        {
          id: 2,
          title: 'Previous Year Papers',
          description: 'Mid Sem, End Sem, and Backlog Papers for All Universities',
          imageUrl: '/uploads/banners/onboarding2.png',
        },
        {
          id: 3,
          title: 'Organized by College & Course',
          description: 'Find materials specific to your syllabus, year and semester seamlessly',
          imageUrl: '/uploads/banners/onboarding3.png',
        },
      ],
      quickCategories: [
        { id: 'question_paper', name: 'Previous Papers', icon: 'description', materialType: 'question_paper', color: '#4F46E5' },
        { id: 'notes', name: 'Notes', icon: 'menu_book', materialType: 'notes', color: '#10B981' },
        { id: 'book', name: 'Books', icon: 'auto_stories', materialType: 'book', color: '#F59E0B' },
        { id: 'guide', name: 'Guides', icon: 'school', materialType: 'guide', color: '#8B5CF6' },
        { id: 'syllabus', name: 'Syllabus', icon: 'assignment', materialType: 'syllabus', color: '#EC4899' },
        { id: 'downloads', name: 'My Downloads', icon: 'download', materialType: 'downloads', color: '#3B82F6' },
      ],
    });

    console.log('🌱 Seeding Colleges...');
    const colleges = await College.create([
      {
        name: 'Delhi University',
        shortName: 'DU',
        university: 'University of Delhi',
        location: 'New Delhi, Delhi',
        state: 'Delhi',
        type: COLLEGE_TYPES.STATE_UNIV,
        description: 'Premier university of India offering world-class engineering, sciences and commerce programs.',
        subjectsCount: 120,
        materialsCount: 450,
        isFeatured: true,
        logo: '/uploads/colleges/du_logo.png',
      },
      {
        name: 'Anna University',
        shortName: 'AU',
        university: 'Anna University Chennai',
        location: 'Chennai, Tamil Nadu',
        state: 'Tamil Nadu',
        type: COLLEGE_TYPES.STATE_UNIV,
        description: 'Leading technical university in South India offering cutting edge engineering curricula.',
        subjectsCount: 95,
        materialsCount: 320,
        isFeatured: true,
        logo: '/uploads/colleges/anna_logo.png',
      },
      {
        name: 'JNTU Hyderabad',
        shortName: 'JNTUH',
        university: 'Jawaharlal Nehru Technological University',
        location: 'Hyderabad, Telangana',
        state: 'Telangana',
        type: COLLEGE_TYPES.STATE_UNIV,
        description: 'Renowned technological university known for excellent computer science and electrical courses.',
        subjectsCount: 110,
        materialsCount: 380,
        isFeatured: true,
        logo: '/uploads/colleges/jntu_logo.png',
      },
      {
        name: 'Mumbai University',
        shortName: 'MU',
        university: 'University of Mumbai',
        location: 'Mumbai, Maharashtra',
        state: 'Maharashtra',
        type: COLLEGE_TYPES.STATE_UNIV,
        description: 'One of the oldest and largest universities in India with diverse programs.',
        subjectsCount: 100,
        materialsCount: 290,
        isFeatured: true,
        logo: '/uploads/colleges/mu_logo.png',
      },
      {
        name: 'University of Lucknow',
        shortName: 'LU',
        university: 'University of Lucknow',
        location: 'Lucknow, Uttar Pradesh',
        state: 'Uttar Pradesh',
        type: COLLEGE_TYPES.STATE_UNIV,
        description: 'Historic state university offering comprehensive undergraduate and postgraduate degrees.',
        subjectsCount: 85,
        materialsCount: 210,
        isFeatured: true,
        logo: '/uploads/colleges/lu_logo.png',
      },
    ]);

    const du = colleges[0];

    console.log('🌱 Seeding Courses...');
    const courses = await Course.create([
      {
        collegeId: du._id,
        name: 'Bachelor of Technology',
        shortName: 'B.Tech',
        category: 'Engineering',
        duration: '4 Years',
        totalYears: 4,
        totalSemesters: 8,
        subjectsCount: 45,
      },
      {
        collegeId: du._id,
        name: 'Bachelor of Computer Applications',
        shortName: 'BCA',
        category: 'Computer Applications',
        duration: '3 Years',
        totalYears: 3,
        totalSemesters: 6,
        subjectsCount: 36,
      },
      {
        collegeId: du._id,
        name: 'Bachelor of Commerce',
        shortName: 'B.Com',
        category: 'Commerce',
        duration: '3 Years',
        totalYears: 3,
        totalSemesters: 6,
        subjectsCount: 30,
      },
      {
        collegeId: du._id,
        name: 'Bachelor of Arts',
        shortName: 'BA',
        category: 'Arts & Humanities',
        duration: '3 Years',
        totalYears: 3,
        totalSemesters: 6,
        subjectsCount: 28,
      },
      {
        collegeId: du._id,
        name: 'Bachelor of Science',
        shortName: 'BSc',
        category: 'Sciences',
        duration: '3 Years',
        totalYears: 3,
        totalSemesters: 6,
        subjectsCount: 32,
      },
      {
        collegeId: du._id,
        name: 'Master of Computer Applications',
        shortName: 'MCA',
        category: 'Post Graduation',
        duration: '2 Years',
        totalYears: 2,
        totalSemesters: 4,
        subjectsCount: 24,
      },
      {
        collegeId: du._id,
        name: 'Master of Business Administration',
        shortName: 'MBA',
        category: 'Management',
        duration: '2 Years',
        totalYears: 2,
        totalSemesters: 4,
        subjectsCount: 26,
      },
    ]);

    const btech = courses[0];

    console.log('🌱 Seeding Academic Years & Semesters for B.Tech...');
    const yearDocs = [];
    const semesterDocs = [];

    for (let y = 1; y <= 4; y++) {
      const yearDoc = await AcademicYear.create({
        courseId: btech._id,
        name: `${y}${y === 1 ? 'st' : y === 2 ? 'nd' : y === 3 ? 'rd' : 'th'} Year`,
        yearNumber: y,
      });
      yearDocs.push(yearDoc);

      const sem1 = await Semester.create({
        courseId: btech._id,
        yearId: yearDoc._id,
        name: `Semester ${(y - 1) * 2 + 1}`,
        semesterNumber: (y - 1) * 2 + 1,
      });
      const sem2 = await Semester.create({
        courseId: btech._id,
        yearId: yearDoc._id,
        name: `Semester ${(y - 1) * 2 + 2}`,
        semesterNumber: (y - 1) * 2 + 2,
      });

      semesterDocs.push(sem1, sem2);
    }

    // Target 2nd Year (Year 2) -> 3rd Semester (Semester 3)
    const secondYear = yearDocs[1];
    const thirdSemester = semesterDocs[2];

    console.log('🌱 Seeding Subjects...');
    const subjects = await Subject.create([
      {
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        name: 'Operating System',
        code: 'CS-301',
        department: 'Computer Science',
        description:
          'Operating System is a core subject in computer science that deals with the management of hardware and software resources and provides common services for computer programs.',
        credits: 4,
        teacherName: 'Dr. Rajesh Kumar',
        teacherTitle: 'Associate Professor',
        rating: 4.6,
        materialsCount: 45,
        downloadsCount: 12500,
      },
      {
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        name: 'Data Structures',
        code: 'CS-302',
        department: 'Computer Science',
        description: 'Study of linear and non-linear data structures including Arrays, Linked Lists, Stacks, Queues, Trees and Graphs.',
        credits: 4,
        teacherName: 'Prof. Anjali Sharma',
        teacherTitle: 'Professor & HOD',
        rating: 4.8,
        materialsCount: 38,
        downloadsCount: 9200,
      },
      {
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        name: 'Database Management',
        code: 'CS-303',
        department: 'Computer Science',
        description: 'Relational database design, SQL querying, Normalization, ACID transactions and indexing techniques.',
        credits: 4,
        teacherName: 'Dr. Vikram Singh',
        teacherTitle: 'Assistant Professor',
        rating: 4.7,
        materialsCount: 52,
        downloadsCount: 15100,
      },
      {
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        name: 'Computer Networks',
        code: 'CS-304',
        department: 'Computer Science',
        description: 'OSI Model, TCP/IP Protocols, Routing Algorithms, Socket Programming, and Network Security.',
        credits: 3,
        teacherName: 'Dr. Meena Gupta',
        teacherTitle: 'Associate Professor',
        rating: 4.5,
        materialsCount: 32,
        downloadsCount: 7300,
      },
      {
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        name: 'Java Programming',
        code: 'CS-305',
        department: 'Computer Science',
        description: 'Object-Oriented Programming principles, Collections framework, Multithreading, and Stream API.',
        credits: 4,
        teacherName: 'Prof. Amit Verma',
        teacherTitle: 'Professor',
        rating: 4.9,
        materialsCount: 50,
        downloadsCount: 18300,
      },
      {
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        name: 'Python Programming',
        code: 'CS-306',
        department: 'Computer Science',
        description: 'Core syntax, OOP in Python, NumPy, Pandas, and scripting applications.',
        credits: 3,
        teacherName: 'Dr. Neha Patel',
        teacherTitle: 'Assistant Professor',
        rating: 4.7,
        materialsCount: 46,
        downloadsCount: 13800,
      },
    ]);

    const osSubject = subjects[0];
    const dsaSubject = subjects[1];
    const dbmsSubject = subjects[2];

    console.log('🌱 Seeding Users (Admin & Student)...');
    const adminUser = await User.create({
      name: 'Super Admin',
      email: 'admin@studyhub.com',
      password: 'admin123',
      role: ROLES.ADMIN,
      phone: '+919876543210',
    });

    const studentUser = await User.create({
      name: 'Rahul Verma',
      email: 'rahulverma21@gmail.com',
      password: 'student123',
      role: ROLES.STUDENT,
      phone: '+919123456789',
      collegeId: du._id,
      courseId: btech._id,
      yearId: secondYear._id,
      semesterId: thirdSemester._id,
      profileImage: '/uploads/profiles/rahul_avatar.png',
    });

    console.log('🌱 Seeding Materials (Question Papers, Notes, Books, Guides)...');
    const materials = await Material.create([
      // Question Papers (Screen 11)
      {
        title: 'OS 2024 End Sem Paper',
        description: 'Official University of Delhi End Semester Examination Paper for Operating System with solution hints.',
        materialType: MATERIAL_TYPES.QUESTION_PAPER,
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        subjectId: osSubject._id,
        fileUrl: '/uploads/materials/os_2024_endsem.pdf',
        fileName: 'OS_2024_EndSem.pdf',
        fileSize: '2.4 MB',
        fileSizeBytes: 2400000,
        fileType: 'PDF',
        examYear: 2024,
        examType: EXAM_TYPES.END_SEM,
        pageCount: 6,
        rating: 4.8,
        downloadCount: 1520,
        viewCount: 3400,
        isApproved: true,
        isFeatured: true,
        uploadedBy: adminUser._id,
      },
      {
        title: 'OS 2023 End Sem Paper',
        description: 'Delhi University End Semester Question Paper 2023 for Operating System CS-301.',
        materialType: MATERIAL_TYPES.QUESTION_PAPER,
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        subjectId: osSubject._id,
        fileUrl: '/uploads/materials/os_2023_endsem.pdf',
        fileName: 'OS_2023_EndSem.pdf',
        fileSize: '1.8 MB',
        fileSizeBytes: 1800000,
        fileType: 'PDF',
        examYear: 2023,
        examType: EXAM_TYPES.END_SEM,
        pageCount: 5,
        rating: 4.6,
        downloadCount: 980,
        viewCount: 2100,
        isApproved: true,
        uploadedBy: adminUser._id,
      },
      {
        title: 'OS 2022 Mid Sem Paper',
        description: 'Mid Term Internal Examination paper covering Process Scheduling, Threads and Synchronization.',
        materialType: MATERIAL_TYPES.QUESTION_PAPER,
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        subjectId: osSubject._id,
        fileUrl: '/uploads/materials/os_2022_midsem.pdf',
        fileName: 'OS_2022_MidSem.pdf',
        fileSize: '1.6 MB',
        fileSizeBytes: 1600000,
        fileType: 'PDF',
        examYear: 2022,
        examType: EXAM_TYPES.MID_SEM,
        pageCount: 4,
        rating: 4.5,
        downloadCount: 750,
        viewCount: 1600,
        isApproved: true,
        uploadedBy: adminUser._id,
      },

      // Notes & Books (Screen 12)
      {
        title: 'Operating System Complete Notes',
        description: 'Comprehensive chapter-wise handwritten and typed notes prepared by top faculty.',
        materialType: MATERIAL_TYPES.NOTES,
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        subjectId: osSubject._id,
        fileUrl: '/uploads/materials/os_handwritten_notes.pdf',
        fileName: 'OS_Complete_Notes.pdf',
        fileSize: '1.2 MB',
        fileSizeBytes: 1200000,
        fileType: 'PDF',
        author: 'Faculty Team',
        pageCount: 65,
        rating: 4.7,
        downloadCount: 3100,
        viewCount: 5400,
        isApproved: true,
        isFeatured: true,
        uploadedBy: adminUser._id,
      },
      {
        title: 'OS Handwritten Notes By Topper',
        description: 'Crisp diagrams, algorithmic explanations, and memory management flowcharts by batch rank 1 topper.',
        materialType: MATERIAL_TYPES.NOTES,
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        subjectId: osSubject._id,
        fileUrl: '/uploads/materials/os_handwritten_notes.pdf',
        fileName: 'OS_Handwritten_Notes.pdf',
        fileSize: '2.3 MB',
        fileSizeBytes: 2300000,
        fileType: 'PDF',
        author: 'Topper Notes',
        pageCount: 84,
        rating: 4.8,
        downloadCount: 4200,
        viewCount: 8900,
        isApproved: true,
        isFeatured: true,
        uploadedBy: adminUser._id,
      },
      {
        title: 'DBMS Complete Notes',
        description: 'Complete Relational Algebra, SQL, Normalization 1NF to BCNF, Concurrency Control Notes.',
        materialType: MATERIAL_TYPES.NOTES,
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        subjectId: dbmsSubject._id,
        fileUrl: '/uploads/materials/dbms_notes.pdf',
        fileName: 'DBMS_Notes.pdf',
        fileSize: '1.8 MB',
        fileSizeBytes: 1800000,
        fileType: 'PDF',
        author: 'Dr. Vikram Singh',
        pageCount: 78,
        rating: 4.8,
        downloadCount: 2900,
        viewCount: 4700,
        isApproved: true,
        uploadedBy: adminUser._id,
      },
      {
        title: 'Data Structures Important Questions',
        description: 'Top 100 most asked viva and semester exam programming questions with detailed complexity analysis.',
        materialType: MATERIAL_TYPES.GUIDE,
        collegeId: du._id,
        courseId: btech._id,
        yearId: secondYear._id,
        semesterId: thirdSemester._id,
        subjectId: dsaSubject._id,
        fileUrl: '/uploads/materials/dsa_important_questions.pdf',
        fileName: 'DSA_Important_Questions.pdf',
        fileSize: '0.8 MB',
        fileSizeBytes: 800000,
        fileType: 'PDF',
        author: 'Coding Cell',
        pageCount: 35,
        rating: 4.6,
        downloadCount: 1800,
        viewCount: 3200,
        isApproved: true,
        uploadedBy: adminUser._id,
      },
    ]);

    console.log('🌱 Seeding Bookmarks & Downloads for Student...');
    await Bookmark.create([
      { userId: studentUser._id, materialId: materials[0]._id },
      { userId: studentUser._id, materialId: materials[3]._id },
      { userId: studentUser._id, materialId: materials[4]._id },
    ]);

    await Download.create([
      {
        userId: studentUser._id,
        materialId: materials[0]._id,
        fileUrl: materials[0].fileUrl,
        fileName: materials[0].fileName,
        fileSize: materials[0].fileSize,
        fileSizeBytes: materials[0].fileSizeBytes,
      },
      {
        userId: studentUser._id,
        materialId: materials[3]._id,
        fileUrl: materials[3].fileUrl,
        fileName: materials[3].fileName,
        fileSize: materials[3].fileSize,
        fileSizeBytes: materials[3].fileSizeBytes,
      },
      {
        userId: studentUser._id,
        materialId: materials[5]._id,
        fileUrl: materials[5].fileUrl,
        fileName: materials[5].fileName,
        fileSize: materials[5].fileSize,
        fileSizeBytes: materials[5].fileSizeBytes,
      },
    ]);

    console.log('🌱 Seeding Banners & Notifications...');
    await Banner.create([
      {
        title: 'Your Learning Our Priority',
        subtitle: 'Explore, Learn & Excel with verified materials',
        imageUrl: '/uploads/banners/learning_priority.png',
        tag: 'Featured',
        actionType: 'screen',
        actionTarget: 'CollegeList',
        order: 1,
      },
      {
        title: '2024 End-Sem Exam Papers Live!',
        subtitle: 'Delhi University, Anna University & JNTUH papers now available',
        imageUrl: '/uploads/banners/exam_papers_2024.png',
        tag: 'Trending',
        actionType: 'material_type',
        actionTarget: 'question_paper',
        order: 2,
      },
    ]);

    await Notification.create([
      {
        title: 'New B.Tech 3rd Semester Papers Uploaded',
        message: 'Operating System and Data Structures 2024 End Semester question papers are now available.',
        type: 'material',
        targetType: 'all',
      },
      {
        title: 'Welcome to StudyHub!',
        message: 'Bookmark subjects and download handwritten notes for offline reading anytime.',
        type: 'general',
        targetType: 'all',
      },
    ]);

    console.log('\n=============================================');
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('=============================================');
    console.log('🔑 Credentials:');
    console.log('   Admin:   admin@studyhub.com / admin123');
    console.log('   Student: rahulverma21@gmail.com / student123 (or student@studyhub.com)');
    console.log('🏫 Colleges: 5 (Delhi Univ, Anna Univ, JNTUH, Mumbai Univ, Lucknow Univ)');
    console.log('📚 Courses: B.Tech, BCA, B.Com, BA, BSc, MCA, MBA');
    console.log('📖 Subjects: Operating System, Data Structures, DBMS, Networks, Java, Python');
    console.log('📄 Materials: 7 (Question Papers, Notes, Books, Guides)');
    console.log('=============================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    console.log('🧨 Destroying all data...');
    await Promise.all([
      User.deleteMany(),
      College.deleteMany(),
      Course.deleteMany(),
      AcademicYear.deleteMany(),
      Semester.deleteMany(),
      Subject.deleteMany(),
      Material.deleteMany(),
      Bookmark.deleteMany(),
      Download.deleteMany(),
      Banner.deleteMany(),
      Notification.deleteMany(),
      AppConfig.deleteMany(),
    ]);
    console.log('💥 All data successfully destroyed!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Destroy error:', err);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  seedData();
}
