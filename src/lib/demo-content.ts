/* Temporary showcase content.
   These 10 items per section are shown only while the admin has not
   published any real item in that section. As soon as one real item
   exists, the real data replaces the whole showcase list. */

const IMAGES = [
  "https://i.ibb.co.com/HpqZbmx7/Whats-App-Image-2026-12-03-at-21-18-09.jpg",
  "https://i.ibb.co.com/DH1WDMGb/netrokona-collectorate-school-photo-1.jpg",
  "https://i.ibb.co.com/7xsgCQCG/netrokona-collectorate-school-photo-3.jpg",
];

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

const noticeTitles = [
  ["Welcome to the New Academic Session", "general"],
  ["Students Are Requested to Maintain School Discipline", "general"],
  ["Class Routine and Attendance Reminder", "academic"],
  ["Guardian Meeting Preparation Notice", "meeting"],
  ["Library Book Return Reminder", "academic"],
  ["Clean Campus, Green Campus Campaign", "general"],
  ["Sports Practice Schedule Announcement", "sports"],
  ["Science Club Weekly Session", "club"],
  ["Language Club Practice Session", "club"],
  ["Admission Information for Classes 6 to 10", "admission"],
] as const;

export const demoNotices = noticeTitles.map(([title, category], index) => ({
  _id: `demo-notice-${index + 1}`,
  title,
  category,
  featured: index === 0,
  authorName: "School Office",
  content: `${title}. Students and guardians are requested to follow the guidance of Netrokona Collectorate School and contact the school office for the latest confirmed information. Knowledge, discipline and service guide every activity of our school community.`,
  createdAt: daysFromNow(-index),
  updatedAt: daysFromNow(-index),
}));

const articleTitles = [
  ["Learning with Discipline and Confidence", "Campus Life"],
  ["The Value of Reading Every Day", "Education"],
  ["Building Strong Study Habits", "Student Guide"],
  ["Sports, Health and Team Spirit", "Sports"],
  ["Creativity Through Club Activities", "Clubs"],
  ["Respect, Responsibility and Service", "Values"],
  ["Preparing for a Bright Future", "Education"],
  ["The Importance of Guardian Support", "Community"],
  ["Science Curiosity in the Classroom", "Science"],
  ["Language Skills for Global Opportunities", "Language"],
] as const;

export const demoArticles = articleTitles.map(([title, category], index) => ({
  _id: `demo-article-${index + 1}`,
  title,
  slug: `demo-article-${index + 1}`,
  category,
  excerpt: `Discover how ${title.toLowerCase()} supports the students of Netrokona Collectorate School.`,
  content: `${title} is an important part of student life at Netrokona Collectorate School. Our teachers encourage every learner to grow with knowledge, discipline, confidence and a spirit of service. Through regular study, respectful behaviour, club activities and guardian support, students prepare themselves for academic success and responsible citizenship.`,
  coverImage: IMAGES[index % IMAGES.length],
  authorName: "Netrokona Collectorate School",
  author: "Netrokona Collectorate School",
  views: 100 + index * 17,
  published: true,
  createdAt: daysFromNow(-index * 2),
  updatedAt: daysFromNow(-index * 2),
}));

const achievementTitles = [
  "A Proud Journey Since 2016",
  "Discipline in Every Classroom",
  "Growing Academic Confidence",
  "Active Club Culture",
  "Sports and Team Spirit",
  "Creative Student Expression",
  "Strong Guardian Partnership",
  "Clean and Caring Campus",
  "Leadership Through Service",
  "Excellence as a Daily Habit",
];

export const demoAchievements = achievementTitles.map((title, index) => ({
  _id: `demo-achievement-${index + 1}`,
  title,
  description: `${title} reflects the commitment of Netrokona Collectorate School to knowledge, discipline and service.`,
  year: String(2026 - (index % 5)),
  category: index % 3 === 0 ? "Academic" : index % 3 === 1 ? "Campus" : "Community",
  image: IMAGES[index % IMAGES.length],
  createdAt: daysFromNow(-index * 10),
  updatedAt: daysFromNow(-index * 10),
}));

const eventTitles = [
  "Guardian Meeting",
  "Science Club Session",
  "Language Club Practice",
  "Inter-Class Sports Practice",
  "Clean Campus Campaign",
  "Reading Week Activity",
  "Cultural Practice Session",
  "Student Leadership Workshop",
  "Career Guidance Session",
  "Annual School Gathering Preparation",
];

export const demoEvents = eventTitles.map((title, index) => ({
  _id: `demo-event-${index + 1}`,
  title,
  date: daysFromNow(3 + index * 4),
  time: index % 2 === 0 ? "10:00 AM" : "11:00 AM",
  location: "Netrokona Collectorate School Campus",
  description: `${title} at Netrokona Collectorate School. Students and guardians are requested to contact the school office for confirmed details.`,
  category: index % 3 === 0 ? "Academic" : index % 3 === 1 ? "Club" : "Campus",
  image: IMAGES[index % IMAGES.length],
  createdAt: daysFromNow(-index),
  updatedAt: daysFromNow(-index),
}));

export function withDemoFallback<T>(realItems: T[] | null | undefined, demoItems: T[]): T[] {
  return realItems && realItems.length > 0 ? realItems : demoItems;
}
