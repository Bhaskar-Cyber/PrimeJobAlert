const QUICK_NAV_SECTIONS = [
  { id: 'sec-01', label: '01. Overview' },
  { id: 'sec-02', label: '02. Dates' },
  { id: 'sec-03', label: '03. Vacancies' },
  { id: 'sec-04', label: '04. Eligibility' },
  { id: 'sec-05', label: '05. Qualification' },
  { id: 'sec-06', label: '06. Age Limit' },
  { id: 'sec-07', label: '07. Fee' },
  { id: 'sec-08', label: '08. Selection' },
  { id: 'sec-09', label: '09. Exam Pattern' },
  { id: 'sec-10', label: '10. Syllabus' },
  { id: 'sec-11', label: '11. Salary' },
  { id: 'sec-12', label: '12. How to Apply' },
  { id: 'sec-13', label: '13. Documents' },
  { id: 'sec-14', label: '14. FAQs' },
];

const DEFAULT_DETAILS = {
  'job-rrb-ntpc': {
    badge: 'Application Open',
    categoryId: 'railways',
    categoryLabel: 'Railways',
    secondaryBadges: ['Railway Jobs', 'Central Government', 'All India'],
    updatedOn: '20 December 2026',
    advtNo: 'CEN 01/2026',
    heroTitle: 'RRB NTPC Recruitment 2026 – 8,850 Graduate & Undergraduate Posts',
    subtitle: '8,850 Graduate and Undergraduate Vacancies – Apply Online',
    totalVacanciesShort: '8,850',
    qualificationShort: '12th / Degree',
    salaryRange: '₹19,900–₹35,400',
    organizationShort: 'Indian Railways',
    overviewParagraphs: [
      'The Railway Recruitment Board (RRB) conducts the Non-Technical Popular Categories (NTPC) examination to recruit eligible candidates for various non-technical positions in Indian Railways.',
      'The recruitment provides opportunities for both undergraduate and graduate candidates across different railway zones.',
    ],
    note: 'Always verify final dates, post-wise vacancies, and rules on the official RRB recruitment notification before applying.',
    highlights: [
      { label: 'Organization', value: 'Railway Recruitment Board' },
      { label: 'Recruitment', value: 'RRB NTPC 2026' },
      { label: 'Exam Name', value: 'Non-Technical Popular Categories' },
      { label: 'Advertisement No.', value: 'CEN 01/2026' },
      { label: 'Total Vacancies', value: '8,850', highlight: 'primary' },
      { label: 'Job Location', value: 'Across India' },
      { label: 'Application Mode', value: 'Online' },
      { label: 'Selection Mode', value: 'Computer Based Examination' },
      { label: 'Employment Type', value: 'Permanent Government Job', highlight: 'success' },
    ],
    importantDates: [
      { label: 'Notification Released', value: '15 January 2026' },
      { label: 'Online Application Begins', value: '20 January 2026' },
      { label: 'Last Date to Apply', value: '20 February 2026', highlight: 'tertiary' },
      { label: 'Application Correction', value: '23–28 February 2026' },
      { label: 'CBT Examination', value: 'To be announced', highlight: 'primary' },
      { label: 'Result', value: 'To be announced', highlight: 'primary' },
    ],
    vacancyTotal: '8,850',
    vacanciesList: [
      { name: 'Junior Clerk cum Typist', count: 1500 },
      { name: 'Accounts Clerk cum Typist', count: 1200 },
      { name: 'Trains Clerk', count: 800 },
      { name: 'Commercial cum Ticket Clerk', count: 1300 },
      { name: 'Station Master', count: 1600 },
      { name: 'Goods Train Manager', count: 1200 },
      { name: 'Senior Clerk cum Typist', count: 700 },
      { name: 'Junior Account Assistant', count: 550 },
    ],
    vacancyDistributionNote: 'Distribution of vacancies across the eight RRB NTPC posts.',
    eligibilityCriteria: [
      'Nationality as prescribed by RRB.',
      'Required educational qualification.',
      'Applicable age limit.',
      'Medical fitness requirements.',
      'Typing proficiency for applicable posts.',
      'Additional post-specific conditions.',
    ],
    qualifications: [
      { post: 'Junior Clerk', qualification: '12th Pass' },
      { post: 'Accounts Clerk', qualification: '12th Pass' },
      { post: 'Trains Clerk', qualification: '12th Pass' },
      { post: 'Commercial Ticket Clerk', qualification: '12th Pass' },
      { post: 'Station Master', qualification: "Bachelor's Degree", highlight: true },
      { post: 'Goods Train Manager', qualification: "Bachelor's Degree", highlight: true },
      { post: 'Senior Clerk', qualification: "Bachelor's Degree", highlight: true },
      { post: 'Junior Account Assistant', qualification: "Bachelor's Degree", highlight: true },
    ],
    ageLimits: [
      { category: 'Undergraduate Posts', range: '18–30 Years' },
      { category: 'Graduate Posts', range: '18–33 Years' },
    ],
    ageRelaxation: [
      'SC/ST: 5 years',
      'OBC-NCL: 3 years',
      'PwBD: As per applicable rules',
      'Ex-Servicemen: As per applicable rules',
    ],
    fees: [
      { category: 'General', amount: '₹500' },
      { category: 'OBC', amount: '₹500' },
      { category: 'EWS', amount: '₹500' },
      { category: 'SC/ST', amount: '₹250', highlight: 'success' },
      { category: 'Women', amount: '₹250', highlight: 'success' },
      { category: 'PwBD', amount: '₹250', highlight: 'success' },
    ],
    feeNote: 'Fee refunds and exemptions, if any, must follow the official notification.',
    selectionProcess: [
      { step: '1. CBT 1', description: 'Initial screening examination.' },
      { step: '2. CBT 2', description: 'Main examination for shortlisted candidates.' },
      { step: '3. Skill / Aptitude Test', description: 'Applicable to selected posts.' },
      { step: '4. Document Verification', description: 'Verification of educational and category certificates.' },
      { step: '5. Medical Examination', description: 'Fitness assessment according to post requirements.' },
      { step: '6. Final Appointment', description: 'Based on merit and applicable recruitment rules.', final: true },
    ],
    examPatterns: [
      {
        title: 'CBT 1',
        rows: [
          { subject: 'Mathematics', questions: '30', marks: '30' },
          { subject: 'General Intelligence', questions: '30', marks: '30' },
          { subject: 'General Awareness', questions: '40', marks: '40' },
        ],
        totalQuestions: '100',
        totalMarks: '100',
        note: 'Duration: 90 minutes. • Negative marking: 1/3 mark per incorrect answer.',
      },
      {
        title: 'CBT 2',
        rows: [
          { subject: 'Mathematics', questions: '35', marks: '35' },
          { subject: 'General Intelligence', questions: '35', marks: '35' },
          { subject: 'General Awareness', questions: '50', marks: '50' },
        ],
        totalQuestions: '120',
        totalMarks: '120',
        note: 'Duration: 90 minutes.',
      },
    ],
    syllabus: [
      {
        subject: 'Mathematics',
        topics:
          'Number System • Percentage • Ratio and Proportion • Time and Work • Profit and Loss • Simple and Compound Interest • Mensuration',
      },
      {
        subject: 'General Intelligence and Reasoning',
        topics: 'Coding and Decoding • Analogies • Series • Puzzles • Blood Relations • Syllogism',
      },
      {
        subject: 'General Awareness',
        topics:
          'Indian History • Geography • Indian Polity • Economics • General Science • Current Affairs • Railways General Knowledge',
      },
    ],
    salaryRows: [
      { post: 'Junior Clerk', payLevel: 'Level 2', basicPay: '₹19,900' },
      { post: 'Accounts Clerk', payLevel: 'Level 2', basicPay: '₹19,900' },
      { post: 'Trains Clerk', payLevel: 'Level 2', basicPay: '₹19,900' },
      { post: 'Commercial Ticket Clerk', payLevel: 'Level 3', basicPay: '₹21,700' },
      { post: 'Station Master', payLevel: 'Level 6', basicPay: '₹35,400', highlight: true },
      { post: 'Goods Train Manager', payLevel: 'Level 5', basicPay: '₹29,200' },
      { post: 'Senior Clerk', payLevel: 'Level 5', basicPay: '₹29,200' },
      { post: 'Junior Account Assistant', payLevel: 'Level 5', basicPay: '₹29,200' },
    ],
    salaryNote: 'Additional allowances are governed by applicable railway rules.',
    howToApply: [
      'Open the official RRB recruitment website.',
      'Select the relevant NTPC recruitment.',
      'Complete registration.',
      'Enter personal details.',
      'Provide educational qualifications.',
      'Select preferred posts and railway zones.',
      'Upload photograph and signature.',
      'Pay the examination fee.',
      'Review all details.',
      'Submit and save the application.',
    ],
    documents: [
      '10th Class Certificate',
      '12th Class Certificate',
      'Degree Certificate',
      'Photograph',
      'Signature',
      'Aadhaar or other accepted identity proof',
      'Caste Certificate',
      'EWS Certificate, if applicable',
      'PwBD Certificate, if applicable',
      'Other prescribed documents',
    ],
    updatesStatus: [
      { label: 'Notification', status: 'Released', tone: 'success' },
      { label: 'Application', status: 'Active', tone: 'success' },
      { label: 'Exam City Intimation', status: 'Awaited', tone: 'muted' },
      { label: 'Admit Card', status: 'Awaited', tone: 'muted' },
      { label: 'CBT 1 Result', status: 'Awaited', tone: 'muted' },
      { label: 'CBT 2 Schedule', status: 'Awaited', tone: 'muted' },
      { label: 'Final Result', status: 'Awaited', tone: 'muted' },
    ],
    faqs: [
      {
        q: 'Q1. What is RRB NTPC?',
        a: 'It is a railway recruitment examination for non-technical positions.',
      },
      {
        q: 'Q2. Can 12th-pass candidates apply?',
        a: 'Yes, for eligible undergraduate-level posts.',
      },
      {
        q: 'Q3. Can graduates apply?',
        a: 'Yes, for eligible graduate-level posts.',
      },
      {
        q: 'Q4. Is there negative marking?',
        a: 'Yes, the examination scheme uses 1/3 negative marking per incorrect answer.',
      },
      {
        q: 'Q5. What is the minimum salary?',
        a: 'The starting basic pay is ₹19,900 under Pay Level 2.',
      },
      {
        q: 'Q6. Is the examination conducted online?',
        a: 'Yes, through a computer-based examination (CBT).',
      },
      {
        q: 'Q7. Can candidates select their preferred railway zone?',
        a: 'Candidates can provide preferences according to the recruitment rules and available options.',
      },
    ],
    checkerConfig: {
      minEduUG: '12th',
      minAgeUG: 18,
      maxAgeUG: 30,
      minAgeGrad: 18,
      maxAgeGrad: 33,
      hasUGOption: true,
    },
    tags: [
      'RRB NTPC 2026',
      'Railway Jobs',
      'Graduate Jobs',
      '12th Pass Jobs',
      'Indian Railways Recruitment',
    ],
    relatedTitles: [
      { label: 'RRB ALP Recruitment', targetJobId: 'job-rrb-alp' },
      { label: 'RPF Constable & Sub-Inspector Recruitment', targetJobId: 'job-rpf' },
      { label: 'SSC CGL 2026 Recruitment', targetJobId: 'job-ssc-cgl' },
      { label: 'IBPS RRB Officer Scale I & Assistant', targetJobId: 'job-ibps-rrb' },
      { label: 'India Post GDS Recruitment', targetJobId: 'job-india-post' },
    ],
    importantLinks: [
      {
        description: 'Short Notification PDF',
        label: 'View Short Notice PDF',
        url: 'https://www.rrbcdg.gov.in/',
        variant: 'soft',
      },
      {
        description: 'Official Notification PDF',
        label: 'Official RRB notification',
        url: 'https://www.rrbcdg.gov.in/',
        variant: 'soft',
      },
      {
        description: 'Apply Online',
        label: 'Official RRB application portal',
        url: 'https://www.rrbapply.gov.in/',
        variant: 'primary',
      },
      {
        description: 'Admit Card',
        label: 'RRB regional websites',
        url: 'https://www.rrbcdg.gov.in/',
        variant: 'outline',
      },
      {
        description: 'Official Website',
        label: 'RRB official portal',
        url: 'https://indianrailways.gov.in/',
        variant: 'outline',
        icon: 'globe',
      },
    ],
    notificationPdfUrl: 'https://www.rrbcdg.gov.in/',
  },

  'job-ssc-cgl': {
    badge: 'Active Notification',
    categoryId: 'ssc',
    categoryLabel: 'SSC',
    secondaryBadges: ['SSC Jobs', 'Central Government', 'All India'],
    updatedOn: '20 December 2026',
    advtNo: 'HQ-PP003/2026',
    heroTitle: 'SSC CGL 2026 Tier-1 Combined Graduate Level Examination',
    subtitle: '17,727 Group B & Group C Central Government Vacancies – Apply Online',
    totalVacanciesShort: '17,727',
    qualificationShort: "Bachelor's Degree",
    salaryRange: '₹25,500–₹47,600',
    organizationShort: 'SSC India',
    overviewParagraphs: [
      "The Staff Selection Commission (SSC) conducts the Combined Graduate Level (CGL) Examination to recruit Group 'B' and Group 'C' non-gazetted officers across central government ministries, departments, and statutory bodies.",
      'Selected candidates are appointed in departments including CBDT, CBIC, CAG, CSS, MEA, and Indian Railways.',
    ],
    note: 'Always verify final dates, post-wise vacancies, and rules on the official SSC notification before applying.',
    highlights: [
      { label: 'Organization', value: 'Staff Selection Commission' },
      { label: 'Recruitment', value: 'SSC CGL 2026' },
      { label: 'Exam Name', value: 'Combined Graduate Level Examination' },
      { label: 'Advertisement No.', value: 'HQ-PP003/2026' },
      { label: 'Total Vacancies', value: '17,727', highlight: 'primary' },
      { label: 'Job Location', value: 'Across India' },
      { label: 'Application Mode', value: 'Online (OTR Portal)' },
      { label: 'Selection Mode', value: 'Tier-I & Tier-II CBT' },
      { label: 'Employment Type', value: 'Permanent Government Job', highlight: 'success' },
    ],
    importantDates: [
      { label: 'Notification Released', value: '20 December 2026' },
      { label: 'Application Start', value: '20 December 2026' },
      { label: 'Last Date to Apply', value: '25 January 2027', highlight: 'tertiary' },
      { label: 'Fee Payment Last Date', value: '26 January 2027' },
      { label: 'Correction Window', value: '28–29 January 2027' },
      { label: 'Tier-I Exam Schedule', value: 'Apr – May 2027', highlight: 'primary' },
    ],
    vacancyTotal: '17,727',
    vacanciesList: [
      { name: 'Tax Assistant / Auditor (CBIC & CBDT)', count: 6200 },
      { name: 'Inspector (Central Excise / Income Tax)', count: 4400 },
      { name: 'Assistant Section Officer (CSS / MEA)', count: 3100 },
      { name: 'Junior Statistical Officer (JSO)', count: 1650 },
      { name: 'Sub-Inspector (CBI / NIA)', count: 1227 },
      { name: 'Assistant Audit Officer (AAO)', count: 1150 },
    ],
    vacancyDistributionNote: 'Post-wise vacancy split across major SSC CGL ministries.',
    eligibilityCriteria: [
      'Indian citizenship or eligible nationality as per SSC rules.',
      "Bachelor's Degree from a recognized university.",
      'Age limit between 18 and 32 years depending on post.',
      'Computer proficiency / DEST typing test for applicable posts.',
    ],
    qualifications: [
      { post: 'Assistant Audit Officer (AAO)', qualification: "Bachelor's Degree (CA/CS/MBA preferred)", highlight: true },
      { post: 'Assistant Section Officer (ASO)', qualification: "Bachelor's Degree in any discipline" },
      { post: 'Inspector of Income Tax', qualification: "Bachelor's Degree from recognized univ." },
      { post: 'Junior Statistical Officer (JSO)', qualification: 'Graduation with 60% in Maths in 12th', highlight: true },
      { post: 'Tax Assistant / Auditor', qualification: "Bachelor's Degree + Data Entry Test" },
    ],
    ageLimits: [
      { category: 'Group C Posts (TA / Auditor)', range: '18–27 Years' },
      { category: 'Group B Posts (Inspector / ASO)', range: '18–30 Years' },
      { category: 'Junior Statistical Officer (JSO)', range: '18–32 Years' },
    ],
    ageRelaxation: [
      'SC/ST: 5 years',
      'OBC: 3 years',
      'PwBD (Unreserved): 10 years',
      'Ex-Servicemen: 3 years after deduction of military service',
    ],
    fees: [
      { category: 'General / OBC / EWS', amount: '₹100' },
      { category: 'SC / ST', amount: '₹0 (Exempted)', highlight: 'success' },
      { category: 'Women / PwBD / Ex-SM', amount: '₹0 (Exempted)', highlight: 'success' },
    ],
    feeNote: 'Fee is payable online via BHIM UPI, Net Banking, or Debit/Credit Card.',
    selectionProcess: [
      { step: '1. Tier-I CBT', description: 'Qualifying computer-based screening test (100 MCQs · 200 Marks).' },
      { step: '2. Tier-II CBT', description: 'Paper I (All Posts) + Computer Knowledge + DEST Typing Test.' },
      { step: '3. Document Verification', description: 'Conducted by allotted user department before final joining.', final: true },
    ],
    examPatterns: [
      {
        title: 'Tier-I CBT',
        rows: [
          { subject: 'General Intelligence & Reasoning', questions: '25', marks: '50' },
          { subject: 'General Awareness', questions: '25', marks: '50' },
          { subject: 'Quantitative Aptitude', questions: '25', marks: '50' },
          { subject: 'English Comprehension', questions: '25', marks: '50' },
        ],
        totalQuestions: '100',
        totalMarks: '200',
        note: 'Duration: 60 minutes. • Negative marking: 0.50 mark per incorrect answer.',
      },
    ],
    syllabus: [
      {
        subject: 'Quantitative Aptitude',
        topics: 'Algebra • Geometry • Trigonometry • Mensuration • Profit & Loss • DI • Number System',
      },
      {
        subject: 'General Intelligence & Reasoning',
        topics: 'Analogies • Syllogism • Coding-Decoding • Paper Folding • Series • Non-Verbal Reasoning',
      },
      {
        subject: 'English Comprehension',
        topics: 'Grammar • Vocabulary • Cloze Test • Para Jumbles • Reading Comprehension',
      },
      {
        subject: 'General Awareness',
        topics: 'Polity • History • Geography • Economy • Science • Static GK • Current Affairs',
      },
    ],
    salaryRows: [
      { post: 'Assistant Audit Officer', payLevel: 'Level 8', basicPay: '₹47,600', highlight: true },
      { post: 'Inspector / ASO', payLevel: 'Level 7', basicPay: '₹44,900', highlight: true },
      { post: 'Junior Statistical Officer', payLevel: 'Level 6', basicPay: '₹35,400' },
      { post: 'Auditor / Accountant', payLevel: 'Level 5', basicPay: '₹29,200' },
      { post: 'Tax Assistant', payLevel: 'Level 4', basicPay: '₹25,500' },
    ],
    salaryNote: 'DA, HRA, and TA are added based on city classification (X, Y, Z).',
    howToApply: [
      'Complete One-Time Registration (OTR) on the official SSC portal.',
      'Log in and select Combined Graduate Level Examination 2026.',
      'Capture live photograph via webcam & upload signature in prescribed format.',
      'Pay ₹100 application fee online (if applicable) before 26 Jan 2027.',
      'Submit final form and save the confirmation PDF for future reference.',
    ],
    documents: [
      '10th & 12th Marksheet and Certificate',
      "Bachelor's Degree Certificate",
      'Live Photograph & Scanned Signature',
      'Valid Photo ID (Aadhaar / Voter ID / PAN)',
      'Category / EWS / PwBD Certificate (if applicable)',
    ],
    updatesStatus: [
      { label: 'Notification', status: 'Released', tone: 'success' },
      { label: 'Application Form', status: 'Active', tone: 'success' },
      { label: 'Tier-I Admit Card', status: 'Awaited', tone: 'muted' },
      { label: 'Tier-I Result', status: 'Awaited', tone: 'muted' },
      { label: 'Tier-II Exam', status: 'Awaited', tone: 'muted' },
      { label: 'Final Merit List', status: 'Awaited', tone: 'muted' },
    ],
    faqs: [
      { q: 'Q1. Is OTR mandatory for SSC CGL 2026?', a: 'Yes, candidates must register once on ssc.gov.in before applying.' },
      { q: 'Q2. Can final-year graduates apply?', a: 'Yes, provided they complete their degree before the cut-off date in the official notice.' },
      { q: 'Q3. Are Tier-I marks counted in final merit?', a: 'Tier-I is qualifying; final merit is prepared from Tier-II Paper I marks.' },
    ],
    checkerConfig: {
      minEduUG: 'degree',
      minAgeUG: 18,
      maxAgeUG: 32,
      minAgeGrad: 18,
      maxAgeGrad: 32,
      hasUGOption: false,
    },
    tags: ['SSC CGL 2026', 'SSC Jobs', 'Graduate Jobs', 'Central Govt Jobs', 'Income Tax Inspector'],
    relatedTitles: [
      { label: 'RRB NTPC Recruitment 2026', targetJobId: 'job-rrb-ntpc' },
      { label: 'SBI Junior Associate Clerk 2026', targetJobId: 'job-sbi-clerk' },
      { label: 'IBPS RRB Officer Scale I & Assistant', targetJobId: 'job-ibps-rrb' },
      { label: 'RPF Constable & SI Recruitment', targetJobId: 'job-rpf' },
    ],
    importantLinks: [
      { description: 'Short Notification PDF', label: 'View Short Notice PDF', url: 'https://ssc.gov.in/portal/notices', variant: 'soft' },
      { description: 'Official Notification PDF', label: 'SSC Notices Portal', url: 'https://ssc.gov.in/portal/notices', variant: 'soft' },
      { description: 'Apply Online', label: 'Official SSC Portal', url: 'https://ssc.gov.in', variant: 'primary' },
      { description: 'Syllabus & Pattern', label: 'Download Syllabus', url: 'https://ssc.gov.in', variant: 'outline' },
      { description: 'Official Website', label: 'ssc.gov.in', url: 'https://ssc.gov.in', variant: 'outline', icon: 'globe' },
    ],
    notificationPdfUrl: 'https://ssc.gov.in/portal/notices',
  },
};

const SECTOR_LABEL_MAP = {
  ssc: 'SSC',
  banking: 'Banking',
  railways: 'Railways',
  'state-govt': 'State Govt',
  upsc: 'UPSC',
  defence: 'Defence',
  police: 'Police',
  psu: 'PSU',
  teaching: 'Teaching',
  insurance: 'Insurance',
  engineering: 'Engineering',
  'it-computer': 'IT & Computer',
  postal: 'Postal',
  medical: 'Medical',
  forest: 'Forest',
  judiciary: 'Judiciary',
  research: 'Research',
  agriculture: 'Agriculture',
  apprenticeship: 'Apprenticeship',
  central: 'Central Govt',
  'other-jobs': 'Other Jobs',
};

function parseVacancyCount(str) {
  const num = parseInt(String(str || '').replace(/[^\d]/g, ''), 10);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export function getJobDetails(job, allJobs = []) {
  if (!job) return null;

  const base = DEFAULT_DETAILS[job.id];
  if (base) {
    const related = base.relatedTitles.map((rel) => {
      const match = allJobs.find((j) => j.id === rel.targetJobId);
      return {
        label: match ? match.title : rel.label,
        targetJobId: rel.targetJobId,
      };
    });
    return {
      ...base,
      quickNav: QUICK_NAV_SECTIONS,
      related,
    };
  }

  let domain = 'official portal';
  try {
    domain = new URL(job.officialUrl).hostname.replace(/^www\./, '');
  } catch {
    domain = 'official portal';
  }

  const sectorLabel = SECTOR_LABEL_MAP[job.sector] || 'Government Jobs';
  const totalCount = parseVacancyCount(job.vacancies);
  const relatedFromPool = allJobs
    .filter((item) => item.id !== job.id)
    .sort((a, b) => (a.sector === job.sector ? -1 : b.sector === job.sector ? 1 : 0))
    .slice(0, 5)
    .map((item) => ({
      label: item.title,
      targetJobId: item.id,
    }));

  const is10th = /10th/i.test(job.qualification || '');
  const is12th = /12th/i.test(job.qualification || '');

  return {
    quickNav: QUICK_NAV_SECTIONS,
    badge: job.badge === 'Closing Soon' ? 'Closing Soon' : 'Application Open',
    categoryId: job.sector || 'all',
    categoryLabel: sectorLabel,
    secondaryBadges: [sectorLabel, job.organization, 'All India'],
    updatedOn: '20 December 2026',
    advtNo: `Ref. ${job.id.toUpperCase()}`,
    heroTitle: job.title,
    subtitle: `${job.vacancies} – Apply Online via Official Portal`,
    totalVacanciesShort: totalCount > 0 ? totalCount.toLocaleString('en-IN') : job.vacancies,
    qualificationShort: is10th ? '10th Pass' : is12th ? '12th Pass' : 'Degree / Diploma',
    salaryRange: 'As per notification',
    organizationShort: job.organization,
    overviewParagraphs: [
      job.summary,
      `Eligible candidates interested in joining ${job.organization} should carefully review the official notification and submit their online application before ${job.lastDate}.`,
    ],
    note: `Always verify final dates, fees, and eligibility on the official ${job.organization} recruitment notification.`,
    highlights: [
      { label: 'Organization', value: job.organization },
      { label: 'Recruitment', value: job.title },
      { label: 'Category', value: sectorLabel },
      { label: 'Total Vacancies', value: job.vacancies, highlight: 'primary' },
      { label: 'Last Date to Apply', value: job.lastDate, highlight: 'tertiary' },
      { label: 'Qualification', value: job.qualification },
      { label: 'Application Mode', value: 'Online' },
      { label: 'Official Website', value: domain },
      { label: 'Employment Type', value: 'Government Recruitment', highlight: 'success' },
    ],
    importantDates: [
      { label: 'Notification Status', value: 'Active', highlight: 'success' },
      { label: 'Last Date to Apply', value: job.lastDate, highlight: 'tertiary' },
      { label: 'Admit Card / Exam Date', value: 'To be announced', highlight: 'primary' },
      { label: 'Result', value: 'To be announced', highlight: 'primary' },
    ],
    vacancyTotal: totalCount > 0 ? totalCount.toLocaleString('en-IN') : job.vacancies,
    vacanciesList: [
      {
        name: job.title,
        count: totalCount > 0 ? totalCount : 1,
      },
    ],
    vacancyDistributionNote: `Total notified positions for ${job.organization}.`,
    eligibilityCriteria: [
      'Nationality as prescribed in the official notification.',
      `Educational qualification: ${job.qualification}.`,
      'Applicable age limit and relaxation rules.',
      'Physical / medical fitness requirements (if applicable).',
      'Valid government photo identity proof.',
    ],
    qualifications: [
      { post: job.title, qualification: job.qualification, highlight: true },
    ],
    ageLimits: [
      { category: 'Standard Category', range: '18–30 Years (Check PDF)' },
    ],
    ageRelaxation: [
      'SC/ST: 5 years (as per govt norms)',
      'OBC-NCL: 3 years (as per govt norms)',
      'PwBD: As per applicable rules',
      'Ex-Servicemen: As per applicable rules',
    ],
    fees: [
      { category: 'General / OBC / EWS', amount: 'Check Official PDF' },
      { category: 'SC / ST / PwBD / Women', amount: 'Concession / Exempted per rules', highlight: 'success' },
    ],
    feeNote: 'Exact category-wise application fees and refund rules are detailed in the official notice.',
    selectionProcess: [
      { step: '1. Online Examination', description: 'Computer-based or written test as notified by the recruiting board.' },
      { step: '2. Skill / Interview / PET', description: 'Post-specific qualifying round where applicable.' },
      { step: '3. Document Verification', description: 'Verification of original educational and category certificates.' },
      { step: '4. Final Selection', description: 'Merit-based appointment as per official recruitment rules.', final: true },
    ],
    examPatterns: [
      {
        title: 'Standard Examination Scheme',
        rows: [
          { subject: 'Quantitative / Technical Aptitude', questions: 'Per PDF', marks: 'Per PDF' },
          { subject: 'Reasoning / General Intelligence', questions: 'Per PDF', marks: 'Per PDF' },
          { subject: 'General Awareness / English', questions: 'Per PDF', marks: 'Per PDF' },
        ],
        totalQuestions: 'Per Notice',
        totalMarks: 'Per Notice',
        note: 'Refer to the official syllabus PDF for section-wise marks, duration, and negative marking.',
      },
    ],
    syllabus: [
      {
        subject: 'Core Subjects & Aptitude',
        topics: 'Quantitative Aptitude • Reasoning & Logic • General Awareness • Language / Domain Knowledge',
      },
    ],
    salaryRows: [
      { post: job.title, payLevel: 'As per notification', basicPay: 'Per 7th CPC / Rules', highlight: true },
    ],
    salaryNote: 'DA, HRA, and other admissible allowances apply as per department rules.',
    howToApply: [
      `Visit the official portal at ${domain} and complete registration.`,
      `Select the active notification for ${job.title}.`,
      'Enter personal, communication, and qualification details carefully.',
      'Upload scanned photograph, signature, and required certificates.',
      `Submit the application and pay applicable fee before ${job.lastDate}.`,
      'Download and save the submitted confirmation PDF.',
    ],
    documents: [
      '10th Class Certificate (Age Proof)',
      'Educational Qualification Marksheets & Degree',
      'Passport-size Photograph & Signature',
      'Aadhaar or valid Photo ID Proof',
      'Category / EWS / PwBD Certificate (if applicable)',
    ],
    updatesStatus: [
      { label: 'Notification', status: 'Released', tone: 'success' },
      { label: 'Online Application', status: job.badge === 'Closing Soon' ? 'Closing Soon' : 'Active', tone: job.badge === 'Closing Soon' ? 'tertiary' : 'success' },
      { label: 'Admit Card', status: 'Awaited', tone: 'muted' },
      { label: 'Exam / Interview', status: 'Awaited', tone: 'muted' },
      { label: 'Final Result', status: 'Awaited', tone: 'muted' },
    ],
    faqs: [
      {
        q: `Q1. What is the last date to apply for ${job.title}?`,
        a: `The last date to submit the online application is ${job.lastDate}.`,
      },
      {
        q: 'Q2. What qualification is required?',
        a: `${job.qualification} from a recognized board or university.`,
      },
      {
        q: 'Q3. How do I apply online?',
        a: `Visit the official portal at ${domain}, complete registration, upload documents, and submit the form.`,
      },
    ],
    checkerConfig: {
      minEduUG: is10th ? '10th' : is12th ? '12th' : 'degree',
      minAgeUG: 18,
      maxAgeUG: 30,
      minAgeGrad: 18,
      maxAgeGrad: 33,
      hasUGOption: is10th || is12th,
    },
    tags: [sectorLabel, job.organization, 'Government Jobs', 'All India Recruitment'],
    related: relatedFromPool,
    importantLinks: [
      {
        description: 'Short Notification PDF',
        label: `Short Notice (${domain})`,
        url: job.officialUrl,
        variant: 'soft',
      },
      {
        description: 'Official Notification PDF',
        label: `View Notice (${domain})`,
        url: job.officialUrl,
        variant: 'soft',
      },
      {
        description: 'Apply Online',
        label: `Apply Online (${domain})`,
        url: job.officialUrl,
        variant: 'primary',
      },
      {
        description: 'Official Website',
        label: domain,
        url: job.officialUrl,
        variant: 'outline',
        icon: 'globe',
      },
    ],
    notificationPdfUrl: job.officialUrl,
  };
}
