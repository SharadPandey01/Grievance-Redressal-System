require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Complaint = require('../src/models/Complaint');
const StatusLog = require('../src/models/StatusLog');
const Comment = require('../src/models/Comment');
const Feedback = require('../src/models/Feedback');
const Counter = require('../src/models/Counter');
const { PRIORITIES, SLA_DAYS, STATUSES, STATUS_TRANSITIONS } = require('../src/constants');

const RESET = process.argv.includes('--reset');
const SEED_CODE_PREFIX = 'SEED-CAMPUS-';
const PASSWORD = process.env.SEED_DEMO_PASSWORD;
const MONGO_URI = process.env.MONGODB_URI;

const userDefinitions = [
  { key: 'admin', name: 'Campus Administrator', email: 'admin@campus.edu', role: 'admin' },
  { key: 'hostel', name: 'Hostel Grievance Officer', email: 'officer.hostel@campus.edu', role: 'officer', department: 'Hostel Administration' },
  { key: 'academic', name: 'Academic Grievance Officer', email: 'officer.academic@campus.edu', role: 'officer', department: 'Academic Section' },
  { key: 'it', name: 'IT Grievance Officer', email: 'officer.it@campus.edu', role: 'officer', department: 'Computer Centre' },
  { key: 'student1', name: 'Aarav Sharma', email: 'student1@campus.edu', role: 'student', department: 'Computer Science' },
  { key: 'student2', name: 'Diya Patel', email: 'student2@campus.edu', role: 'student', department: 'Mechanical Engineering' },
  { key: 'student3', name: 'Rohan Mehta', email: 'student3@campus.edu', role: 'student', department: 'Electrical Engineering' },
  { key: 'student4', name: 'Ananya Singh', email: 'student4@campus.edu', role: 'student', department: 'Civil Engineering' },
  { key: 'student5', name: 'Kabir Verma', email: 'student5@campus.edu', role: 'student', department: 'Computer Science' },
  { key: 'student6', name: 'Meera Nair', email: 'student6@campus.edu', role: 'student', department: 'Biotechnology' },
  { key: 'student7', name: 'Ishaan Gupta', email: 'student7@campus.edu', role: 'student', department: 'Electronics Engineering' },
  { key: 'student8', name: 'Sana Khan', email: 'student8@campus.edu', role: 'student', department: 'Business Administration' },
];

const categoryDefinitions = [
  { name: 'Hostel & Mess', department: 'Hostel Administration', handler: 'hostel', description: 'Accommodation, mess, cleanliness, and hostel maintenance concerns.' },
  { name: 'Academic', department: 'Academic Section', handler: 'academic', description: 'Examinations, attendance, results, and academic records.' },
  { name: 'IT & Network', department: 'Computer Centre', handler: 'it', description: 'Campus Wi-Fi, computer labs, email, and software access.' },
  { name: 'Infrastructure & Maintenance', department: 'Hostel Administration', handler: null, description: 'Electrical, plumbing, civil, and campus facility maintenance.' },
  { name: 'Harassment & Ragging', department: 'Academic Section', handler: 'academic', description: 'Confidential reports of harassment, bullying, or ragging.' },
  { name: 'Library', department: 'Academic Section', handler: null, description: 'Library access, books, facilities, and service concerns.' },
  { name: 'Other', department: 'Computer Centre', handler: null, description: 'Campus concerns not covered by another category.' },
];

const scenarios = {
  hostel: [
    { title: 'Water leakage in hostel room 204', description: 'Water is leaking from the bathroom ceiling in {place}. The floor stays wet and has become slippery. Please arrange an inspection and repair.' },
    { title: 'Poor food quality at the hostel mess', description: 'Several meals served this week were cold and undercooked in {place}. Students have raised the issue with the mess staff, but the menu quality has not improved.' },
    { title: 'Hot water unavailable in the residence block', description: 'The hot water system has not been working in {place} for several mornings. Residents would appreciate a repair update and an estimated restoration time.' },
    { title: 'Hostel laundry service missing clothes', description: 'Clothes submitted to the laundry desk in {place} have not been returned by the promised date. Please help trace the items and clarify the collection process.' },
  ],
  academic: [
    { title: 'Internal assessment marks missing from student portal', description: 'The faculty confirmed submission of the internal marks, but they are still missing from the portal for {place}. Please check the upload and confirm before the registration deadline.' },
    { title: 'Clash between two examination timetable entries', description: 'The published timetable lists examinations at overlapping times for {place}. Please review the schedule and publish a correction so students can plan.' },
    { title: 'Transcript request has not been processed', description: 'The transcript application for {place} was submitted several weeks ago, but its status has not changed. The document is needed for an upcoming application.' },
    { title: 'Course registration page rejects a required subject', description: 'The registration portal will not accept {place}, although it is listed as a required course in the programme plan. Please check the eligibility rule.' },
  ],
  it: [
    { title: 'Campus Wi-Fi drops repeatedly in the computer lab', description: 'The Wi-Fi connection in {place} disconnects every few minutes, interrupting coursework and online assessments. Please inspect the access point and network logs.' },
    { title: 'Student email account locked after password reset', description: 'The institutional email account for {place} has remained locked after the recent password reset. The student cannot receive course announcements or submit work by email.' },
    { title: 'Computer lab workstations fail to start', description: 'Several workstations in {place} stop during startup and cannot be used for scheduled practical sessions. Please arrange a technical inspection.' },
    { title: 'Learning portal returns an error during assignment upload', description: 'The learning portal shows an error when assignments are uploaded from {place}. The issue has affected multiple students close to the submission deadline.' },
  ],
  infrastructure: [
    { title: 'Broken classroom desks need repair', description: 'Several desks in {place} are unstable and have exposed edges. Please inspect the furniture and repair or replace the damaged desks before the next class.' },
    { title: 'Corridor lights are not working after dusk', description: 'The lights along {place} have been out for several evenings, leaving the walkway difficult to use safely. Please check the fixtures and wiring.' },
    { title: 'Water dispenser in the academic block is out of service', description: 'The drinking water dispenser at {place} has not worked since the start of the week. Students are currently walking to another building for water.' },
    { title: 'Drain blockage causing water to collect near the entrance', description: 'Water is collecting near {place} after routine cleaning and rain. Please clear the drain and check whether it needs maintenance.' },
  ],
  harassment: [
    { title: 'Request for confidential review of repeated verbal intimidation', description: 'A student has reported repeated verbal intimidation near {place}. Please arrange a confidential, impartial review and advise how the report will be handled.' },
    { title: 'Concern about bullying during student orientation', description: 'New students have raised concerns about bullying during activities at {place}. Please review the reports and ensure students know how to seek support safely.' },
    { title: 'Request for follow-up on a confidential conduct report', description: 'A conduct concern reported at {place} has not received an update. Please confirm that the appropriate committee has received it and explain the next steps confidentially.' },
    { title: 'Students request a safer route between evening classes', description: 'Students have reported uncomfortable interactions on the route through {place} after evening classes. Please review supervision and available reporting support.' },
  ],
  library: [
    { title: 'Library entry gate does not recognize student ID cards', description: 'The entry gate at {place} rejects several valid student cards and displays an error. A manual check is slowing entry during busy study hours.' },
    { title: 'Reserved course books have not been released', description: 'Books reserved for a course at {place} have not appeared as available, although the catalogue shows them as returned. Please check the shelf and reservation record.' },
    { title: 'Study room booking is not reflected in the library system', description: 'A confirmed booking for {place} does not appear in the room schedule, leading to conflicting reservations. Please review the booking system.' },
    { title: 'Library printer has been unavailable for several days', description: 'The printer at {place} has been out of service for several days. Students need it for course materials and would appreciate an estimated repair date.' },
  ],
  other: [
    { title: 'Campus shuttle is consistently late after evening classes', description: 'The shuttle serving {place} has arrived well after its posted time on several evenings. Students are missing connections and would benefit from a schedule review.' },
    { title: 'Student ID replacement request has no status update', description: 'A replacement ID request submitted at {place} has not received a status update. The student needs the card for campus access and library services.' },
    { title: 'Scholarship portal displays incorrect bank details', description: 'The scholarship portal shows bank details that do not match the student record for {place}. Please verify the data before the next payment batch.' },
    { title: 'Waste collection has been missed near the student centre', description: 'Waste bins near {place} have not been collected on the usual schedule, causing an unpleasant and unhygienic area. Please review the collection route.' },
  ],
};

const locations = [
  'North Hostel, Block C',
  'the central library',
  'the engineering building',
  'the student activity centre',
  'the east residence block',
  'the main academic building',
  'the science laboratories',
  'the south campus entrance',
];

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function getStatus(index) {
  if (index < 10) return STATUSES.SUBMITTED;
  if (index < 20) return STATUSES.ACKNOWLEDGED;
  if (index < 32) return STATUSES.IN_PROGRESS;
  if (index < 44) return STATUSES.RESOLVED;
  return STATUSES.CLOSED;
}

function getAgeInDays(index) {
  if (index < 10) return [1, 3, 5, 7, 9, 12, 15, 18, 22, 25][index];
  if (index < 20) return 4 + (index - 10) * 6;
  if (index < 32) return 12 + (index - 20) * 9;
  if (index < 44) return 15 + (index - 32) * 14;
  return 10 + (index - 44) * 11;
}

function getCategoryKey(name) {
  const normalized = name.toLowerCase();
  if (normalized.includes('hostel') || normalized.includes('mess')) return 'hostel';
  if (normalized.includes('academic') || normalized.includes('exam')) return 'academic';
  if (normalized.includes('it') || normalized.includes('network') || normalized.includes('computer')) return 'it';
  if (normalized.includes('infrastructure') || normalized.includes('maintenance')) return 'infrastructure';
  if (normalized.includes('harassment') || normalized.includes('ragging')) return 'harassment';
  if (normalized.includes('library')) return 'library';
  return 'other';
}

function getTimeline(status, reopened) {
  const route = [STATUSES.SUBMITTED];
  if (status !== STATUSES.SUBMITTED) route.push(STATUSES.ACKNOWLEDGED);
  if ([STATUSES.IN_PROGRESS, STATUSES.RESOLVED, STATUSES.CLOSED].includes(status)) {
    route.push(STATUSES.IN_PROGRESS);
  }
  if (reopened || [STATUSES.RESOLVED, STATUSES.CLOSED].includes(status)) {
    route.push(STATUSES.RESOLVED);
  }
  if (reopened) route.push(STATUSES.IN_PROGRESS);
  if (status === STATUSES.CLOSED) route.push(STATUSES.CLOSED);
  return route;
}

function timelineDate(createdAt, ageInDays, step, steps) {
  const elapsedDays = Math.max(0, Math.floor((ageInDays - 1) * (step / steps)));
  return new Date(createdAt.getTime() + elapsedDays * 24 * 60 * 60 * 1000);
}

async function seed() {
  if (!MONGO_URI) throw new Error('MONGODB_URI must be set in server/.env.');
  if (!PASSWORD || PASSWORD.length < 12) {
    throw new Error('Set SEED_DEMO_PASSWORD in server/.env to a local demo password of at least 12 characters.');
  }

  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB.');

  if (RESET) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Complaint.deleteMany({}),
      StatusLog.deleteMany({}),
      Comment.deleteMany({}),
      Feedback.deleteMany({}),
      Counter.deleteMany({}),
    ]);
    console.log('Reset requested: cleared users, categories, complaints, logs, comments, feedback, and counters.');
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const users = {};
  for (const definition of userDefinitions) {
    const { key, ...userData } = definition;
    users[key] = await User.findOneAndUpdate(
      { email: userData.email },
      { $set: { ...userData, passwordHash, isActive: true } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  const officers = [users.hostel, users.academic, users.it];
  const categoriesByName = {};
  for (const definition of categoryDefinitions) {
    const categoryData = {
      name: definition.name,
      department: definition.department,
      description: definition.description,
      defaultHandler: definition.handler ? users[definition.handler]._id : null,
      isActive: true,
    };
    categoriesByName[definition.name] = await Category.findOneAndUpdate(
      { name: definition.name },
      { $set: categoryData },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  const categories = await Category.find({}).sort({ name: 1 });
  if (categories.length === 0) throw new Error('No categories are available to seed complaints.');

  const seedCodePattern = new RegExp(`^${SEED_CODE_PREFIX}`);
  const previous = await Complaint.find({ code: seedCodePattern }).select('_id');
  const previousIds = previous.map((complaint) => complaint._id);
  if (previousIds.length) {
    await Promise.all([
      StatusLog.deleteMany({ complaint: { $in: previousIds } }),
      Comment.deleteMany({ complaint: { $in: previousIds } }),
      Feedback.deleteMany({ complaint: { $in: previousIds } }),
      Complaint.deleteMany({ _id: { $in: previousIds } }),
    ]);
  }

  const students = userDefinitions
    .filter((user) => user.role === 'student')
    .map((user) => users[user.key]);
  const records = [];
  const comments = [];
  const feedback = [];
  const logs = [];

  for (let index = 0; index < 60; index += 1) {
    const category = categories[index % categories.length];
    const categoryKey = getCategoryKey(category.name);
    const scenarioSet = scenarios[categoryKey];
    const categoryOccurrence = Math.floor(index / categories.length);
    const scenario = scenarioSet[categoryOccurrence % scenarioSet.length];
    const place = locations[(index + categoryOccurrence) % locations.length];
    const title = scenario.title.replace('{place}', place);
    const description = scenario.description.replace('{place}', place);
    const status = getStatus(index);
    const reopened = status === STATUSES.IN_PROGRESS && index >= 20 && index < 24;
    const priority = [PRIORITIES.LOW, PRIORITIES.MEDIUM, PRIORITIES.HIGH][index % 3];
    const ageInDays = getAgeInDays(index);
    const createdAt = daysAgo(ageInDays);
    const dueAt = new Date(createdAt);
    dueAt.setDate(dueAt.getDate() + SLA_DAYS[priority]);
    const student = students[index % students.length];
    const matchingOfficer = officers.find((officer) => officer.department === category.department);
    const assignedTo = category.defaultHandler
      ? officers.find((officer) => officer._id.equals(category.defaultHandler)) || matchingOfficer
      : matchingOfficer || officers[index % officers.length];
    const route = getTimeline(status, reopened);
    for (let step = 1; step < route.length; step += 1) {
      if (!STATUS_TRANSITIONS[route[step - 1]].includes(route[step])) {
        throw new Error(`Invalid seeded status transition: ${route[step - 1]} -> ${route[step]}`);
      }
    }
    const resolutionNotes = route.includes(STATUSES.RESOLVED)
      ? `The responsible team inspected the report about ${title.toLowerCase()} and completed the agreed corrective action.`
      : '';
    const transitionDates = route.map((_, step) => (
      step === 0
        ? createdAt
        : timelineDate(createdAt, ageInDays, step, route.length - 1)
    ));
    const resolvedAt = route.includes(STATUSES.RESOLVED)
      ? transitionDates[route.lastIndexOf(STATUSES.RESOLVED)]
      : null;
    const closedAt = status === STATUSES.CLOSED ? transitionDates[route.length - 1] : null;
    const isAnonymous = index % 11 === 3;

    const complaint = await Complaint.create({
      code: `${SEED_CODE_PREFIX}${String(index + 1).padStart(3, '0')}`,
      title,
      description,
      category: category._id,
      priority,
      status,
      filedBy: student._id,
      isAnonymous,
      assignedTo: status === STATUSES.SUBMITTED ? null : assignedTo._id,
      dueAt,
      resolutionNotes,
      resolvedAt,
      closedAt,
      reopenCount: reopened ? 1 : 0,
      createdAt,
      updatedAt: closedAt || resolvedAt || transitionDates[route.length - 1],
    });
    records.push({ complaint, student, assignedTo, route, transitionDates, ageInDays, index });

    for (let step = 0; step < route.length; step += 1) {
      const fromStatus = step === 0 ? null : route[step - 1];
      const toStatus = route[step];
      let changedBy = null;
      if (step > 0) {
        changedBy = toStatus === STATUSES.CLOSED || (reopened && step === route.length - 1)
          ? student._id
          : assignedTo._id;
      }
      const note = step === 0
        ? 'Complaint submitted by the student.'
        : toStatus === STATUSES.ACKNOWLEDGED
          ? 'Assigned to the relevant department for review.'
          : toStatus === STATUSES.IN_PROGRESS && reopened && step === route.length - 1
            ? 'Reopened by the complainant because the issue returned after initial resolution.'
            : toStatus === STATUSES.IN_PROGRESS
              ? 'The assigned officer has started investigating the issue.'
              : toStatus === STATUSES.RESOLVED
                ? 'Corrective action has been completed; awaiting complainant review.'
                : 'The complainant verified the resolution and closed the complaint.';
      logs.push({
        complaint: complaint._id,
        fromStatus,
        toStatus,
        changedBy,
        note,
        timestamp: transitionDates[step],
      });
    }

    if (index % 3 === 0 || status === STATUSES.IN_PROGRESS) {
      const commentDate = status === STATUSES.SUBMITTED
        ? daysAgo(0)
        : status === STATUSES.CLOSED
          ? resolvedAt
          : transitionDates[route.length - 1];
      const commentAuthor = status === STATUSES.SUBMITTED ? student._id : assignedTo._id;
      comments.push({
        complaint: complaint._id,
        author: commentAuthor,
        text: status === STATUSES.SUBMITTED
          ? 'I am following up on this report and can provide more details if needed.'
          : [STATUSES.RESOLVED, STATUSES.CLOSED].includes(status)
            ? 'The report was reviewed and corrective work was completed by the relevant team.'
            : 'We have reviewed the details and are coordinating the next steps with the relevant team.',
        isInternal: status !== STATUSES.SUBMITTED && index % 6 === 0,
        createdAt: commentDate,
        updatedAt: commentDate,
      });
      if (!isAnonymous && index % 4 === 0) {
        comments.push({
          complaint: complaint._id,
          author: student._id,
          text: 'Thank you for the update. Please let me know if any additional information is needed.',
          isInternal: false,
          createdAt: new Date(commentDate.getTime() + 60 * 60 * 1000),
          updatedAt: new Date(commentDate.getTime() + 60 * 60 * 1000),
        });
      }
    }

    if (status === STATUSES.CLOSED) {
      const rating = (index % 5) + 1;
      feedback.push({
        complaint: complaint._id,
        rating,
        comment: [
          'The issue was resolved and the follow-up was helpful.',
          'Thank you for addressing this concern.',
          'The resolution was satisfactory.',
          'The issue is fixed, though communication could be quicker.',
          'The response and resolution were excellent.',
        ][rating - 1],
        givenBy: student._id,
        createdAt: new Date(closedAt.getTime() + 60 * 60 * 1000),
        updatedAt: new Date(closedAt.getTime() + 60 * 60 * 1000),
      });
    }
  }

  if (logs.length) await StatusLog.insertMany(logs);
  if (comments.length) await Comment.insertMany(comments);
  if (feedback.length) await Feedback.insertMany(feedback);

  console.log(`Seeded ${userDefinitions.length} accounts (1 admin, 3 officers, 8 students).`);
  console.log(`Categories available: ${categories.length} (${Object.keys(categoriesByName).length} standard categories ensured).`);
  console.log(`Seeded ${records.length} complaints, ${logs.length} status logs, ${comments.length} comments, and ${feedback.length} feedback entries.`);
  console.log('Seed account password is read from SEED_DEMO_PASSWORD; no password is printed.');
  if (RESET) console.log('Reset mode was used; all seeded collections were cleared before inserting demo data.');

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
