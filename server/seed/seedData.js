import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import User from '../models/User.js';
import TimetableSlot from '../models/TimetableSlot.js';
import RoomLocation from '../models/RoomLocation.js';
import Notice from '../models/Notice.js';
import Faculty from '../models/Faculty.js';
import Assignment from '../models/Assignment.js';
import { UPLOADS_DIR } from '../middleware/upload.js';

function createSamplePdf(filename, title) {
  const filePath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(filePath)) return;

  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length ${44 + title.length} >>
stream
BT /F1 16 Tf 72 720 Td (${title}) Tj ET
endstream
endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000340 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
410
%%EOF
`;
  fs.writeFileSync(filePath, content, 'utf8');
}

export async function seedIfEmpty({ force = false } = {}) {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const sampleFiles = [
    ['datesheet.pdf', 'Campus Companion - Mid-Sem Exam Datesheet'],
    ['bst_assignment.pdf', 'CS301 - Binary Search Tree Implementation'],
    ['scheduling_report.pdf', 'CS305 - Process Scheduling Report'],
    ['srs_template.pdf', 'CS303 - SRS Document Template'],
    ['problemset4.pdf', 'MA204 - Graph Theory Problem Set 4'],
  ];
  sampleFiles.forEach(([file, title]) => createSamplePdf(file, title));

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      TimetableSlot.deleteMany({}),
      RoomLocation.deleteMany({}),
      Notice.deleteMany({}),
      Faculty.deleteMany({}),
      Assignment.deleteMany({}),
    ]);
  }

  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const passwordHash = await bcrypt.hash('password123', 10);
    await User.insertMany([
      { rollOrId: '21CS1042', name: 'Aarav Sharma', passwordHash, role: 'student', branch: 'CSE', semester: 5 },
      { rollOrId: 'FAC101', name: 'Dr. A. Mehta', passwordHash, role: 'faculty', branch: 'CSE', semester: 5 },
      { rollOrId: 'ADM001', name: 'Campus Admin', passwordHash, role: 'admin', branch: 'Administration', semester: 0 },
    ]);
  }

  const timetableCount = await TimetableSlot.countDocuments();
  if (timetableCount === 0) {
    await TimetableSlot.insertMany([
      { day: 'Mon', startTime: '09:00', endTime: '10:00', courseCode: 'CS301', courseName: 'Data Structures', room: 'Room 214', instructor: 'Dr. A. Mehta' },
      { day: 'Mon', startTime: '10:00', endTime: '11:00', courseCode: 'CS305', courseName: 'Operating Systems', room: 'Room 214', instructor: 'Prof. R. Iyer' },
      { day: 'Mon', startTime: '11:15', endTime: '12:15', courseCode: 'CS310', courseName: 'DBMS Lab', room: 'Lab 3', instructor: 'Dr. S. Nair' },
      { day: 'Mon', startTime: '14:00', endTime: '15:00', courseCode: 'HS201', courseName: 'Technical Communication', room: 'Room 108', instructor: 'Ms. K. Bose' },

      { day: 'Tue', startTime: '09:00', endTime: '10:00', courseCode: 'CS302', courseName: 'Computer Networks', room: 'Room 214', instructor: 'Dr. P. Rao' },
      { day: 'Tue', startTime: '10:00', endTime: '11:00', courseCode: 'CS305', courseName: 'Operating Systems', room: 'Room 214', instructor: 'Prof. R. Iyer' },
      { day: 'Tue', startTime: '13:00', endTime: '15:00', courseCode: 'CS308', courseName: 'Networks Lab', room: 'Lab 2', instructor: 'Dr. P. Rao' },

      { day: 'Wed', startTime: '09:00', endTime: '10:00', courseCode: 'CS301', courseName: 'Data Structures', room: 'Room 214', instructor: 'Dr. A. Mehta' },
      { day: 'Wed', startTime: '11:15', endTime: '12:15', courseCode: 'MA204', courseName: 'Discrete Mathematics', room: 'Room 210', instructor: 'Dr. V. Shah' },
      { day: 'Wed', startTime: '14:00', endTime: '15:00', courseCode: 'CS303', courseName: 'Software Engineering', room: 'Room 214', instructor: 'Prof. N. Kulkarni' },

      { day: 'Thu', startTime: '09:00', endTime: '10:00', courseCode: 'CS302', courseName: 'Computer Networks', room: 'Room 214', instructor: 'Dr. P. Rao' },
      { day: 'Thu', startTime: '10:00', endTime: '11:00', courseCode: 'MA204', courseName: 'Discrete Mathematics', room: 'Room 210', instructor: 'Dr. V. Shah' },
      { day: 'Thu', startTime: '11:15', endTime: '13:15', courseCode: 'CS312', courseName: 'OS Lab', room: 'Lab 1', instructor: 'Prof. R. Iyer' },

      { day: 'Fri', startTime: '09:00', endTime: '10:00', courseCode: 'CS303', courseName: 'Software Engineering', room: 'Room 214', instructor: 'Prof. N. Kulkarni' },
      { day: 'Fri', startTime: '10:00', endTime: '11:00', courseCode: 'CS301', courseName: 'Data Structures', room: 'Room 214', instructor: 'Dr. A. Mehta' },
      { day: 'Fri', startTime: '14:00', endTime: '15:00', courseCode: 'HS201', courseName: 'Technical Communication', room: 'Room 108', instructor: 'Ms. K. Bose' },

      { day: 'Sat', startTime: '09:00', endTime: '11:00', courseCode: 'CS399', courseName: 'Mini Project Review', room: 'Seminar Hall', instructor: 'Committee' },
    ]);
  }

  const locationCount = await RoomLocation.countDocuments();
  if (locationCount === 0) {
    await RoomLocation.insertMany([
      { room: 'Room 214', building: 'Block B — Engineering Wing', floor: '2nd Floor', roomNumber: '214' },
      { room: 'Room 210', building: 'Block B — Engineering Wing', floor: '2nd Floor', roomNumber: '210' },
      { room: 'Room 108', building: 'Block C — Humanities Wing', floor: '1st Floor', roomNumber: '108' },
      { room: 'Lab 1', building: 'Block A — Computer Labs', floor: 'Ground Floor', roomNumber: 'Lab 1' },
      { room: 'Lab 2', building: 'Block A — Computer Labs', floor: 'Ground Floor', roomNumber: 'Lab 2' },
      { room: 'Lab 3', building: 'Block A — Computer Labs', floor: 'Ground Floor', roomNumber: 'Lab 3' },
      { room: 'Seminar Hall', building: 'Block D — Central Block', floor: '1st Floor', roomNumber: 'Seminar Hall' },
    ]);
  }

  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  const noticeCount = await Notice.countDocuments();
  if (noticeCount === 0) {
    await Notice.insertMany([
      {
        title: 'Mid-sem exam datesheet released',
        body: 'The mid-semester examination schedule for all branches is now available. Check your slot and reporting time.',
        category: 'Exam',
        timestamp: new Date(now - 2 * hour),
        tag: '3rd/4th Sem',
        attachmentUrl: 'datesheet.pdf',
      },
      {
        title: 'Campus shut tomorrow — heavy rain advisory',
        body: 'Following the district weather advisory, all classes and labs are suspended tomorrow. Online mode for theory classes only.',
        category: 'Urgent',
        timestamp: new Date(now - 5 * hour),
        tag: 'All branches',
      },
      {
        title: 'TCS campus drive — registration open',
        body: 'Pre-placement talk on Friday, 4 PM, Auditorium. Eligible: 2026 batch, CGPA 6.5+. Bring resume and ID card.',
        category: 'Placement',
        timestamp: new Date(now - 1 * day),
        tag: 'Final year',
      },
      {
        title: 'Annual cultural fest — Aarohan 2026',
        body: 'Registrations for dance, music, and drama events are now open. Team events allow up to 6 members.',
        category: 'Cultural',
        timestamp: new Date(now - 2 * day),
        tag: 'All years',
      },
      {
        title: 'Lab manuals updated for DBMS',
        body: 'Revised lab manual for Database Management Systems is uploaded under Resources, includes new ER-diagram exercises.',
        category: 'Academic',
        timestamp: new Date(now - 3 * day),
        tag: '3rd Sem CSE',
      },
    ]);
  }

  const facultyCount = await Faculty.countDocuments();
  if (facultyCount === 0) {
    await Faculty.insertMany([
      { name: 'Dr. A. Mehta', department: 'Computer Science', designation: 'Associate Professor', courseTaught: 'Data Structures', cabin: 'Cabin 12, Block B', email: 'a.mehta@college.edu', phone: '+911234500001' },
      { name: 'Prof. R. Iyer', department: 'Computer Science', designation: 'Assistant Professor', courseTaught: 'Operating Systems', cabin: 'Cabin 14, Block B', email: 'r.iyer@college.edu', phone: '+911234500002' },
      { name: 'Dr. P. Rao', department: 'Computer Science', designation: 'Professor', courseTaught: 'Computer Networks', cabin: 'Cabin 3, Block A', email: 'p.rao@college.edu', phone: '+911234500003' },
      { name: 'Dr. V. Shah', department: 'Mathematics', designation: 'Associate Professor', courseTaught: 'Discrete Mathematics', cabin: 'Cabin 6, Block A', email: 'v.shah@college.edu', phone: '+911234500004' },
      { name: 'Prof. N. Kulkarni', department: 'Computer Science', designation: 'Assistant Professor', courseTaught: 'Software Engineering', cabin: 'Cabin 9, Block B', email: 'n.kulkarni@college.edu', phone: '+911234500005' },
      { name: 'Ms. K. Bose', department: 'Humanities', designation: 'Lecturer', courseTaught: 'Technical Communication', cabin: 'Cabin 2, Block C', email: 'k.bose@college.edu', phone: '+911234500006' },
    ]);
  }

  const assignmentCount = await Assignment.countDocuments();
  if (assignmentCount === 0) {
    await Assignment.insertMany([
      { subjectCode: 'CS301', title: 'Binary Search Tree implementation', deadline: new Date(now + 20 * hour), fileName: 'bst_assignment.pdf', fileUrl: 'bst_assignment.pdf' },
      { subjectCode: 'CS305', title: 'Process scheduling report', deadline: new Date(now + 3 * day), fileName: 'scheduling_report.pdf', fileUrl: 'scheduling_report.pdf' },
      { subjectCode: 'CS303', title: 'SRS document — final submission', deadline: new Date(now + 6 * day), fileName: 'srs_template.pdf', fileUrl: 'srs_template.pdf' },
      { subjectCode: 'MA204', title: 'Problem set 4 — Graph theory', deadline: new Date(now + 8 * day), fileName: 'problemset4.pdf', fileUrl: 'problemset4.pdf' },
    ]);
  }
}
