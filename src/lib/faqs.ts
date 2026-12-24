/* Shared FAQ content — used by the FAQ page UI and its FAQPage structured data,
 * so the visible answers and the schema can never drift apart. */

export type SchoolFaq = {
  _id: string;
  category: string;
  question: string;
  answer: string;
};

export const DEFAULT_FAQS: SchoolFaq[] = [
  // -------- ADMISSION --------
  {
    _id: "f1",
    category: "Admission",
    question: "How do I apply for admission for the 2027 session?",
    answer:
      "Apply online through our Admission page. Fill out the application form with the student's details, and upload the four required documents (birth certificate, previous school certificate, passport-size photos, and parent's NID). Once submitted, our admissions team will review your application and contact you within 2–3 business days.",
  },
  {
    _id: "f2",
    category: "Admission",
    question: "Which classes does the school offer?",
    answer:
      "Netrokona Collectorate School is a secondary school offering classes from Class VI (6) through Class X (10). We do not currently offer primary classes (below Class VI) or higher-secondary / HSC classes.",
  },
  {
    _id: "f3",
    category: "Admission",
    question: "What is the age requirement for admission?",
    answer:
      "Applicants should typically be between 10 and 18 years old, aligned with the class they are applying for. Students applying for Class VI are generally 11–12 years old, while Class IX applicants are typically 14–15 years old.",
  },
  {
    _id: "f4",
    category: "Admission",
    question: "Are there entrance assessments for admission?",
    answer:
      "Yes, applicants may be called for a brief assessment to determine their readiness and class placement. The school will contact you with the assessment schedule after your application is received and reviewed.",
  },
  {
    _id: "f5",
    category: "Admission",
    question: "What documents do I need to submit?",
    answer:
      "Four documents are required: (1) the student's birth certificate, (2) the previous school's transfer certificate or last report card, (3) recent passport-size photographs, and (4) a copy of the parent's National ID (NID).",
  },

  // -------- ACADEMICS --------
  {
    _id: "f6",
    category: "Academics",
    question: "Which curriculum does the school follow?",
    answer:
      "Netrokona Collectorate School follows the National Curriculum of Bangladesh for the secondary section (Class VI through Class X), as approved by the Ministry of Education.",
  },
  {
    _id: "f7",
    category: "Academics",
    question: "What are the school timings?",
    answer:
      "The school typically operates during morning hours, Sunday through Thursday. Please contact the school office at 01793-716822 for the exact current schedule — timings may vary slightly by class and season.",
  },
  {
    _id: "f8",
    category: "Academics",
    question: "How do you ensure student safety on campus?",
    answer:
      "The school maintains a safe, well-supervised campus on the old Collectorate premises, operated under the District Administration of Netrokona. Teachers and staff supervise students throughout the school day. The campus features a wheelchair-accessible entrance and dedicated parking.",
  },

  // -------- FACILITIES --------
  {
    _id: "f9",
    category: "Facilities",
    question: "How large is the school campus?",
    answer:
      "The school sits on 84.5 decimals of land, including a generous 40.5-decimal playground and over 15,000 square feet of floor space. We operate 14 active classrooms serving more than 600 students with 19 dedicated teachers.",
  },
  {
    _id: "f10",
    category: "Facilities",
    question: "Is the campus wheelchair-accessible?",
    answer:
      "Yes. Netrokona Collectorate School has wheelchair-accessible entrances and a wheelchair-accessible parking lot — the campus is designed to be inclusive for all students, staff, and visitors.",
  },
  {
    _id: "f11",
    category: "Facilities",
    question: "Does the school provide transport?",
    answer:
      "Transport arrangements are managed at the school level. Please contact the school office at 01793-716822 or email netrakonacollectorate2016@gmail.com to inquire about current transportation options in your area.",
  },
  {
    _id: "f12",
    category: "Facilities",
    question: "What clubs and activities are available?",
    answer:
      "The school hosts club activities (including the NCS Language Club), cultural and national observances, and student competitions. The 40.5-decimal playground supports sports, outdoor recreation, and physical education.",
  },

  // -------- GENERAL --------
  {
    _id: "f13",
    category: "General",
    question: "Who governs the school?",
    answer:
      "Netrokona Collectorate School is the only secondary school operated directly by the District Administration of Netrokona. This ensures strong governance, transparency, and community accountability. Our EIIN is 138346.",
  },
  {
    _id: "f14",
    category: "General",
    question: "When was the school established?",
    answer:
      "The school was founded in 2016 on the historic old Collectorate grounds. Today it serves over 600 students with 19 dedicated teachers across 14 classrooms.",
  },
  {
    _id: "f15",
    category: "General",
    question: "How can I contact the school administration?",
    answer:
      "Call 01793-716822, email netrakonacollectorate2016@gmail.com, or visit the campus at Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07) during office hours (Sunday–Thursday, 8:00 AM – 4:00 PM).",
  },
  {
    _id: "f16",
    category: "General",
    question: "Where is the school located?",
    answer:
      "The school is located at the Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward No. 07), in Mymensingh Division, Bangladesh. The campus is wheelchair-accessible with dedicated parking.",
  },
];
