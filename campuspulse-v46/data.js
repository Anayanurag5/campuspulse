/**
 * CampusPulse — Static Local Dataset (v2)
 * ------------------------------------------------------------
 * Sample Data — Update entries directly in this file.
 * Zero backend, database, or API keys required.
 *
 * Exports on window.CAMPUS_DATA:
 *   - fests          : Major campus fests (all 8 map hubs + Kanpur)
 *   - certifications : Free/Unpaid vs. Paid language & stack tracks
 *   - hackathons     : Upcoming hackathons with live countdowns & .ics
 *   - news           : Curated student news briefs
 *   - cityGuides     : Fest Survival & Explore Guide data per cityKey
 *   - mapHubs        : Interactive SVG India Fest Hubs coordinates
 *   - indiaPolygon   : Projected SVG outline of India
 *   - originCities   : Major Indian origin cities for GPS + Route Finder
 *   - survivalChecklist : Default checkable survival items (localStorage)
 */

window.CAMPUS_DATA = {
  lastUpdated: "December 2026",

  /* ========================================================================
     8. CORPORATE & COMPANIES (#corporate)
     ======================================================================== */
  corporate: [
    {
      id: "corp-tcs-codevita",
      title: "TCS CodeVita Season 13",
      organizer: "Tata Consultancy Services (TCS)",
      prizeOrChance: "USD $20,000 Pool + Direct Interview / PPO",
      feeLabel: "₹0 / Free",
      isPaid: false,
      eligibility: "1st-year",
      eligibilityLabel: "All UG/PG (1st-Year Friendly)",
      format: "Online",
      deadline: "2027-01-25",
      perks: ["PPO Chance", "Cash Prize", "Certificate", "Solo"],
      registerUrl: "https://codevita.tcsapps.com/",
      summary: "Global 24-hour competitive programming contest testing algorithmic problem solving in C, C++, Java, Python, or Go."
    },
    {
      id: "corp-infosys-hackwithinfy",
      title: "Infosys HackWithInfy & Springboard",
      organizer: "Infosys",
      prizeOrChance: "₹2,00,000 + Power Programmer / DSE PPO",
      feeLabel: "₹0 / Free",
      isPaid: false,
      eligibility: "all",
      eligibilityLabel: "B.E./B.Tech/M.E./M.Tech (Pre-final & Final)",
      format: "Hybrid",
      deadline: "2027-02-10",
      perks: ["PPO Chance", "Cash Prize", "Certificate", "Solo"],
      registerUrl: "https://www.infosys.com/careers/hackwithinfy.html",
      summary: "Flagship coding competition with two online algorithmic rounds followed by a grand finale hackathon and PPI/PPO opportunities."
    },
    {
      id: "corp-wipro-techathon",
      title: "Wipro TalentNext Techathon",
      organizer: "Wipro",
      prizeOrChance: "₹1,50,000 + Project Engineer PPI",
      feeLabel: "₹0 / Free",
      isPaid: false,
      eligibility: "1st-year",
      eligibilityLabel: "UG Engineering & MCA (1st-Year Friendly)",
      format: "Online",
      deadline: "2027-02-18",
      perks: ["PPO Chance", "Certificate", "Cash Prize", "Team"],
      registerUrl: "https://careers.wipro.com/",
      summary: "Team-based cloud, AI, and full-stack buildathon paired with Wipro TalentNext skill certification tracks."
    },
    {
      id: "corp-google-gsoc-sol",
      title: "Google Solution Challenge & GSoC Prep",
      organizer: "Google Developers",
      prizeOrChance: "USD $3,000–$12,000 + Mentorship",
      feeLabel: "₹0 / Free",
      isPaid: false,
      eligibility: "1st-year",
      eligibilityLabel: "All University Students (1st-Year Friendly)",
      format: "Online",
      deadline: "2027-02-28",
      perks: ["Cash Prize", "Certificate", "Team"],
      registerUrl: "https://developers.google.com/community/gdsc-solution-challenge",
      summary: "Build solutions for UN Sustainable Development Goals using Google Cloud, Firebase, Gemini API, or Android."
    },
    {
      id: "corp-ms-imagine-cup",
      title: "Microsoft Imagine Cup",
      organizer: "Microsoft",
      prizeOrChance: "USD $100,000 + Azure Credits + Mentorship",
      feeLabel: "₹0 / Free",
      isPaid: false,
      eligibility: "1st-year",
      eligibilityLabel: "Students 18+ (1st-Year Friendly)",
      format: "Hybrid",
      deadline: "2027-01-20",
      perks: ["Cash Prize", "Certificate", "Team"],
      registerUrl: "https://imaginecup.microsoft.com/",
      summary: "Global student startup and AI innovation competition building cloud-native products on Microsoft Azure."
    },
    {
      id: "corp-flipkart-grid",
      title: "Flipkart GRiD 7.0",
      organizer: "Flipkart",
      prizeOrChance: "₹3,00,000 + SDE-1 / Intern PPO",
      feeLabel: "₹0 / Free",
      isPaid: false,
      eligibility: "all",
      eligibilityLabel: "All Engineering Students (Teams of 2–3)",
      format: "Online",
      deadline: "2027-03-05",
      perks: ["PPO Chance", "Cash Prize", "Certificate", "Team"],
      registerUrl: "https://unstop.com/",
      summary: "E-commerce engineering, robotics, and information security challenge featuring quizzes, coding, and prototype rounds."
    },
    {
      id: "corp-amazon-hackon",
      title: "Amazon HackOn & ML Summer School",
      organizer: "Amazon India",
      prizeOrChance: "₹1,00,000 + SDE / ML Intern PPI",
      feeLabel: "₹0 / Free",
      isPaid: false,
      eligibility: "all",
      eligibilityLabel: "B.Tech/M.Tech/Integrated (2nd–4th Year)",
      format: "Online",
      deadline: "2027-03-15",
      perks: ["PPO Chance", "Cash Prize", "Certificate", "Team"],
      registerUrl: "https://www.amazon.jobs/en/teams/internships-for-students",
      summary: "Multi-stage coding, system design, and machine learning challenge led by Amazon engineers and applied scientists."
    }
  ],

  /* ========================================================================
     9. PRIVATE INSTITUTIONS (#private)
     ======================================================================== */
  privateFests: [
    {
      id: "priv-bits-apogee",
      title: "APOGEE & Oasis",
      college: "BITS Pilani",
      city: "Pilani, Rajasthan",
      type: "Tech",
      feeLabel: "₹450–₹1,200 Pass",
      isPaid: true,
      accommodation: "On-campus hostel rooms (₹350/night)",
      footfall: "40,000+ Footfall",
      flagshipEvents: ["Robowars", "APOGEE Innovation Challenge", "Stock Market Sim", "Coding Hackathon"],
      dates: "Mar 26 – Mar 29, 2027",
      deadline: "2027-03-10",
      eligibility: "1st-year",
      registerUrl: "https://bits-apogee.org/",
      summary: "BITS Pilani's flagship technical and cultural festival season featuring robotics, research paper presentations, and pro-shows."
    },
    {
      id: "priv-vit-riviera",
      title: "Riviera & GraVITas",
      college: "VIT Vellore",
      city: "Vellore, Tamil Nadu",
      type: "Cultural",
      feeLabel: "₹350–₹1,500 Pass",
      isPaid: true,
      accommodation: "VIT Dorms & Katpadi Hotels (₹500–₹1,100/night)",
      footfall: "55,000+ Footfall",
      flagshipEvents: ["Pro-Shows", "Aikya Cultural Parade", "GraVITas 36h Hack", "Sports Tournaments"],
      dates: "Feb 18 – Feb 21, 2027",
      deadline: "2027-02-05",
      eligibility: "1st-year",
      registerUrl: "https://riviera.vit.ac.in/",
      summary: "ISO-certified international sports, cultural, and technical extravaganza hosting 100+ events and national college contingents."
    },
    {
      id: "priv-mit-techtatva",
      title: "TechTatva & Revels",
      college: "MIT Manipal (MAHE)",
      city: "Manipal, Karnataka",
      type: "Tech",
      feeLabel: "₹300–₹900 Pass",
      isPaid: true,
      accommodation: "Manipal Student Hostels & Tiger Circle PGs",
      footfall: "30,000+ Footfall",
      flagshipEvents: ["Cryptoss CTF", "Robovanza", "Revels Cup Sports", "Battle of Bands"],
      dates: "Mar 10 – Mar 13, 2027",
      deadline: "2027-02-26",
      eligibility: "1st-year",
      registerUrl: "https://www.manipal.edu/",
      summary: "Coastal Karnataka's premier engineering and cultural fest blend with strong cybersecurity, robotics, and sports circuits."
    },
    {
      id: "priv-srm-aaruush",
      title: "Aaruush & Milan",
      college: "SRM IST Kattankulathur",
      city: "Chennai, Tamil Nadu",
      type: "Tech",
      feeLabel: "₹0 / Free Entry (Workshops Paid)",
      isPaid: false,
      accommodation: "SRM Guest House & Potheri Hostels",
      footfall: "60,000+ Footfall",
      flagshipEvents: ["Aaruush Hack", "Konvolve Summit", "Milan Pro-Nite", "Drone Racing"],
      dates: "Feb 25 – Feb 28, 2027",
      deadline: "2027-02-12",
      eligibility: "1st-year",
      registerUrl: "https://aaruush.org/",
      summary: "National techno-management and cultural festival featuring 14+ technical domains, expos, and star concerts."
    },
    {
      id: "priv-rvce-8thmile",
      title: "8th Mile",
      college: "RV College of Engineering (RVCE)",
      city: "Bengaluru, Karnataka",
      type: "Cultural",
      feeLabel: "₹0 / Free Entry",
      isPaid: false,
      accommodation: "Kengeri / RR Nagar Budget Stays",
      footfall: "25,000+ Footfall",
      flagshipEvents: ["Battle of Bands", "Street Dance", "RVCE Hackathon", "Fashion Show"],
      dates: "Mar 19 – Mar 21, 2027",
      deadline: "2027-03-08",
      eligibility: "1st-year",
      registerUrl: "https://rvce.edu.in/",
      summary: "Bengaluru's iconic inter-collegiate techno-cultural fest right on Mysore Road with metro connectivity."
    },
    {
      id: "priv-pes-atmatrisha",
      title: "Atmatrisha & Maaya",
      college: "PES University",
      city: "Bengaluru, Karnataka",
      type: "Cultural",
      feeLabel: "₹0 / Free Entry",
      isPaid: false,
      accommodation: "Banashankari / Electronic City Stays",
      footfall: "22,000+ Footfall",
      flagshipEvents: ["Atmatrisha Concert", "Maaya Tech Sprint", "E-Sports Arena", "Debate Open"],
      dates: "Mar 05 – Mar 07, 2027",
      deadline: "2027-02-22",
      eligibility: "1st-year",
      registerUrl: "https://pes.edu/",
      summary: "High-energy Bengaluru campus festival blending music, e-sports, entrepreneurship pitches, and coding."
    },
    {
      id: "priv-symbiosis-fest",
      title: "Symbiosis Transcend / Reverb",
      college: "Symbiosis International University",
      city: "Pune, Maharashtra",
      type: "Cultural",
      feeLabel: "₹250–₹800 Pass",
      isPaid: true,
      accommodation: "Viman Nagar & Lavale Hostels",
      footfall: "18,000+ Footfall",
      flagshipEvents: ["Corporate Case Study", "Choreo Clash", "Indie Music Night", "MUN"],
      dates: "Feb 12 – Feb 14, 2027",
      deadline: "2027-02-01",
      eligibility: "all",
      registerUrl: "https://www.siu.edu.in/",
      summary: "Management, media, and cultural showcase in Pune attracting business and engineering teams nationwide."
    },
    {
      id: "priv-christ-fest",
      title: "In-Bloom & Magnovite",
      college: "Christ University",
      city: "Bengaluru, Karnataka",
      type: "Sports",
      feeLabel: "₹200–₹600 Team Fee",
      isPaid: true,
      accommodation: "Koramangala / Hosur Road Hostels",
      footfall: "20,000+ Footfall",
      flagshipEvents: ["Magnovite Tech-Biz", "In-Bloom Theatre", "Inter-College Basketball", "Quiz Bowl"],
      dates: "Feb 06 – Feb 08, 2027",
      deadline: "2027-01-26",
      eligibility: "1st-year",
      registerUrl: "https://christuniversity.in/",
      summary: "Multi-disciplinary Bengaluru festival spanning arts, management, engineering, and inter-university sports."
    }
  ],

  /* ========================================================================
     10. GOVERNMENT & NATIONAL (#government)
     ======================================================================== */
  government: [
    {
      id: "gov-sih-2027",
      title: "Smart India Hackathon (SIH)",
      ministry: "Ministry of Education (AICTE & MIC)",
      theme: "AI, Smart Governance & Civic Tech",
      prizeGrant: "₹1,00,000 per Winning Problem Statement",
      teamSize: "6 members (min 1 female member)",
      eligibility: "1st-year",
      eligibilityLabel: "UG / PG / Diploma (1st-Year Friendly)",
      applicationWindow: "Jan 10 – Feb 20, 2027",
      deadline: "2027-02-20",
      feeLabel: "₹0 / Free",
      isPaid: false,
      perks: ["Travel Grant", "Cash Prize", "Certificate", "Team"],
      portalUrl: "https://www.sih.gov.in/",
      summary: "India's largest open innovation hackathon solving real-world problem statements from central ministries and PSUs."
    },
    {
      id: "gov-mygov-innovate",
      title: "MyGov Innovation & Yuva Challenges",
      ministry: "MyGov India · MeitY",
      theme: "Digital Public Infrastructure & Sustainability",
      prizeGrant: "₹50,000 – ₹5,00,000 Grants",
      teamSize: "1–4 members",
      eligibility: "1st-year",
      eligibilityLabel: "All Indian Students & Citizens",
      applicationWindow: "Rolling · Jan – Mar 2027",
      deadline: "2027-03-01",
      feeLabel: "₹0 / Free",
      isPaid: false,
      perks: ["Cash Prize", "Certificate", "Team"],
      portalUrl: "https://innovateindia.mygov.in/",
      summary: "National portal hosting government-backed app challenges, logo/policy ideation, and civic AI competitions."
    },
    {
      id: "gov-isro-robotics",
      title: "ISRO Robotics Challenge (IRoC-U) & Space Apps",
      ministry: "ISRO · Department of Space",
      theme: "Space, Lunar Rovers & Autonomous Navigation",
      prizeGrant: "₹3,00,000+ + ISRO Lab Showcase",
      teamSize: "3–6 members",
      eligibility: "all",
      eligibilityLabel: "UG / PG Engineering & Science",
      applicationWindow: "Jan 05 – Feb 15, 2027",
      deadline: "2027-02-15",
      feeLabel: "₹0 / Free",
      isPaid: false,
      perks: ["Travel Grant", "Cash Prize", "Certificate", "Team"],
      portalUrl: "https://www.isro.gov.in/",
      summary: "Build autonomous planetary rovers and space-data applications evaluated by ISRO scientists."
    },
    {
      id: "gov-drdo-dare",
      title: "DRDO Dare to Dream Innovation Contest",
      ministry: "DRDO · Ministry of Defence",
      theme: "Defense, Drones, Materials & Cybersecurity",
      prizeGrant: "Up to ₹5,00,000 (Individual) / ₹10,00,000 (Startup)",
      teamSize: "1–5 members",
      eligibility: "1st-year",
      eligibilityLabel: "Students, Innovators & Startups (18+)",
      applicationWindow: "Open until Mar 18, 2027",
      deadline: "2027-03-18",
      feeLabel: "₹0 / Free",
      isPaid: false,
      perks: ["Cash Prize", "Certificate", "Team"],
      portalUrl: "https://www.drdo.gov.in/",
      summary: "National defense technology challenge inviting novel prototypes in autonomy, sensors, and indigenous hardware."
    },
    {
      id: "gov-niti-aim",
      title: "Atal Innovation Mission (AIM) Student Challenge",
      ministry: "NITI Aayog",
      theme: "Sustainability, AgriTech & Deep-Tech",
      prizeGrant: "₹2,00,000 + Incubation Support",
      teamSize: "2–4 members",
      eligibility: "1st-year",
      eligibilityLabel: "UG / Diploma / Atal Incubation Teams",
      applicationWindow: "Jan 15 – Mar 10, 2027",
      deadline: "2027-03-10",
      feeLabel: "₹0 / Free",
      isPaid: false,
      perks: ["Travel Grant", "Cash Prize", "Certificate", "Team"],
      portalUrl: "https://aim.gov.in/",
      summary: "NITI Aayog's flagship innovation pipeline supporting student prototypes with mentorship and AIC incubation."
    },
    {
      id: "gov-aicte-swayam",
      title: "AICTE / NPTEL / SWAYAM National Challenge",
      ministry: "AICTE & IIT/IISc NPTEL",
      theme: "AI, Clean Energy & Academic Research",
      prizeGrant: "₹75,000 + Exam Fee Waivers & Medals",
      teamSize: "1–3 members",
      eligibility: "1st-year",
      eligibilityLabel: "Diploma / UG / PG (1st-Year Friendly)",
      applicationWindow: "Jan 01 – Feb 25, 2027",
      deadline: "2027-02-25",
      feeLabel: "₹0 / Free",
      isPaid: false,
      perks: ["Certificate", "Cash Prize", "Team"],
      portalUrl: "https://swayam.gov.in/",
      summary: "National academic & engineering build challenge encouraging open-courseware learners to ship applied projects."
    }
  ],

  /* ========================================================================
     11. FELLOWSHIPS & EXAMS (#fellowships)
     ======================================================================== */
  fellowships: [
    {
      id: "fel-tcs-nqt",
      title: "TCS National Qualifier Test (NQT)",
      organizer: "Tata Consultancy Services (TCS)",
      type: "Hiring Exam",
      venueMode: "TCS iON Test Centers (Pan-India)",
      examDate: "Feb 22, 2027",
      applicationWindow: "Closes Feb 08, 2027",
      deadline: "2027-02-08",
      feeLabel: "₹599 (IT Variant)",
      isPaid: true,
      compensationStatus: "Paid",
      compensationLabel: "Paid Role · ₹3.36–₹9.0 LPA CTC",
      syllabus: ["Verbal Ability", "Reasoning Ability", "Numerical Ability", "DSA & Coding (2 Questions)", "OOP & DBMS"],
      selectionStages: "NQT Foundation + Advanced → Technical & HR Interview",
      eligibility: "all",
      eligibilityLabel: "B.E./B.Tech/BCA/MCA (Min 60% / 6.0 CGPA)",
      portalUrl: "https://learning.tcsionhub.in/hub/national-qualifier-test/",
      summary: "Standardized national employability test opening doors to TCS Ninja, Digital, and Prime roles plus partner companies."
    },
    {
      id: "fel-infosys-cert",
      title: "Infosys Certification Exam (InfyTQ)",
      organizer: "Infosys",
      type: "Hiring Exam",
      venueMode: "Online Proctored + Center Finale",
      examDate: "Feb 15, 2027",
      applicationWindow: "Closes Feb 01, 2027",
      deadline: "2027-02-01",
      feeLabel: "₹0 / Free",
      isPaid: false,
      compensationStatus: "Paid",
      compensationLabel: "Paid Role · ₹3.6–₹9.5 LPA CTC",
      syllabus: ["Python / Java Programming", "Data Structures & Algorithms", "DBMS & SQL Queries", "OOP Concepts"],
      selectionStages: "Qualifier Round → Final Certification Exam → Behavioral Interview",
      eligibility: "all",
      eligibilityLabel: "B.E./B.Tech/M.E./M.Tech (60%+)",
      portalUrl: "https://www.infosys.com/careers/",
      summary: "Certification and hiring qualifier awarding Infosys Certified Software Programmer badge and Systems Engineer interviews."
    },
    {
      id: "fel-wipro-nlth",
      title: "Wipro National Level Talent Hunt (NLTH)",
      organizer: "Wipro",
      type: "Hiring Exam",
      venueMode: "Online Proctored",
      examDate: "Mar 02, 2027",
      applicationWindow: "Closes Feb 18, 2027",
      deadline: "2027-02-18",
      feeLabel: "₹0 / Free",
      isPaid: false,
      compensationStatus: "Paid",
      compensationLabel: "Paid Role · ₹3.5–₹6.5 LPA CTC",
      syllabus: ["Quantitative Aptitude", "Logical Reasoning", "Verbal English", "Essay Writing", "Coding (2 Problems)"],
      selectionStages: "Online Assessment → Business Discussion (Technical + HR)",
      eligibility: "all",
      eligibilityLabel: "B.E./B.Tech All Branches (6.0+ CGPA)",
      portalUrl: "https://careers.wipro.com/elite",
      summary: "Pan-India fresher hiring assessment for Project Engineer roles across cloud, digital, and enterprise engineering."
    },
    {
      id: "fel-mlh-fellowship",
      title: "MLH Fellowship (Open Source / SWE)",
      organizer: "Major League Hacking (MLH)",
      type: "Fellowship",
      venueMode: "Remote (Global Cohorts)",
      examDate: "Spring / Summer Cohort",
      applicationWindow: "Closes Feb 28, 2027",
      deadline: "2027-02-28",
      feeLabel: "₹0 / Free",
      isPaid: false,
      compensationStatus: "Paid",
      compensationLabel: "Paid Stipend · Need-Based / USD $1,000–$3,000",
      syllabus: ["Not specified by organizer"],
      selectionStages: "Written Application + Code Sample → Initial Interview → Technical Interview",
      eligibility: "1st-year",
      eligibilityLabel: "Students 18+ (1st-Year Friendly, Any Branch)",
      portalUrl: "https://fellowship.mlh.io/",
      summary: "12-week remote engineering fellowship pairing students with maintainers at major open-source organizations."
    },
    {
      id: "fel-google-gen-scholar",
      title: "Generation Google Scholarship (APAC)",
      organizer: "Google",
      type: "Scholarship",
      venueMode: "Online Application",
      examDate: "Awarded Q2 2027",
      applicationWindow: "Closes Mar 12, 2027",
      deadline: "2027-03-12",
      feeLabel: "₹0 / Free",
      isPaid: false,
      compensationStatus: "Paid",
      compensationLabel: "Paid Grant · USD $2,500 Tuition Award",
      syllabus: ["Not specified by organizer"],
      selectionStages: "Academic Transcripts + Essays + Resume Review",
      eligibility: "1st-year",
      eligibilityLabel: "1st & 2nd Year UG CS/Tech Students",
      portalUrl: "https://buildyourfuture.withgoogle.com/scholarships",
      summary: "Merit and leadership scholarship supporting underrepresented students pursuing computer science and technology degrees."
    },
    {
      id: "fel-ms-research",
      title: "Microsoft Research India Fellowship",
      organizer: "Microsoft Research India",
      type: "Fellowship",
      venueMode: "Bengaluru Campus (In-Person)",
      examDate: "Starts Jul 2027",
      applicationWindow: "Closes Feb 20, 2027",
      deadline: "2027-02-20",
      feeLabel: "₹0 / Free",
      isPaid: false,
      compensationStatus: "Paid",
      compensationLabel: "Paid Stipend · ₹45,000–₹60,000 / month",
      syllabus: ["Algorithms & Systems", "ML / AI Research Foundations", "Research Statement"],
      selectionStages: "Research Portfolio Review → Technical & Research Interviews",
      eligibility: "all",
      eligibilityLabel: "Final-Year UG / Master's CS & EE",
      portalUrl: "https://www.microsoft.com/en-us/research/academic-program/research-fellows-program-at-microsoft-research-india/",
      summary: "1–2 year research fellowship working alongside Microsoft Research scientists on AI, systems, and HCI."
    },
    {
      id: "fel-adobe-wit",
      title: "Adobe India Women-in-Tech Scholarship",
      organizer: "Adobe",
      type: "Scholarship",
      venueMode: "Online + Summer Internship",
      examDate: "Summer 2027",
      applicationWindow: "Closes Mar 04, 2027",
      deadline: "2027-03-04",
      feeLabel: "₹0 / Free",
      isPaid: false,
      compensationStatus: "Paid",
      compensationLabel: "Paid · Tuition + Paid Adobe Internship",
      syllabus: ["Not specified by organizer"],
      selectionStages: "Application + SOP + Recommendations → Technical Interview",
      eligibility: "all",
      eligibilityLabel: "Female UG/PG Students in CS/IT/ECE",
      portalUrl: "https://www.adobe.com/in/lead/creativecloud/women-in-technology.html",
      summary: "Recognizes outstanding women in technology with university tuition support, mentorship, and internship opportunities."
    }
  ],

  /* ========================================================================
     1. IIT & PREMIER CAMPUS FESTS DIRECTORY
     Every fest includes:
       eligibility : "1st-year" | "all"
       isPaid      : true | false
       feeLabel    : Human-readable entry/pass fee string
       cityKey     : Matches cityGuides[cityKey]
       registerUrl : Official fest registration link (verify live dates)
       stayUrl     : Official accommodation or nearby budget stay search
       deadline    : YYYY-MM-DD (used for auto-calculated countdown badges)
     ======================================================================== */
  fests: [
    {
      id: "fest-mood-indigo",
      name: "Mood Indigo",
      institute: "IIT Bombay",
      city: "Mumbai, Maharashtra",
      cityKey: "mumbai",
      type: "Cultural",
      season: "Winter",
      typicalMonth: "December",
      edition: "Annual · 4 Days",
      scale: "1,40,000+ Footfall",
      eligibility: "all",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2026-12-29",
      eventStart: "2027-01-03",
      eventEnd: "2027-01-06",
      featured: true,
      registerUrl: "https://moodi.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Powai+Mumbai+hostels+budget",
      summary:
        "Asia's largest college cultural festival, known for headline pro-nites, international artists, theatre circuits, and flagship inter-college competitions around Powai Lake.",
      flagshipEvents: [
        "Livewire (Battle of the Bands)",
        "Third Bell Theatre Showcase",
        "MI Idol & Classical Vocal",
        "Desi Beats Dance Championship",
        "Humor Fest & Pronites"
      ],
      highlights: [
        "Free entry for registered college ID holders (some pro-nites require early MI-ID slots)",
        "Completely student-run by IIT Bombay's cultural council",
        "Outstation hospitality and hostel allocations close early"
      ]
    },
    {
      id: "fest-techfest",
      name: "Techfest",
      institute: "IIT Bombay",
      city: "Mumbai, Maharashtra",
      cityKey: "mumbai",
      type: "Technical",
      season: "Winter",
      typicalMonth: "December",
      edition: "Annual · 3 Days",
      scale: "1,75,000+ Footfall",
      eligibility: "1st-year",
      isPaid: true,
      feeLabel: "₹499–₹2,200 Workshop",
      deadline: "2026-12-30",
      eventStart: "2027-01-08",
      eventEnd: "2027-01-10",
      registerUrl: "https://techfest.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Powai+Mumbai+budget+stay",
      summary:
        "Flagship science and technology festival hosting international robotics arenas, autonomous challenges, deep-tech expos, and hands-on beginner-friendly workshops.",
      flagshipEvents: [
        "International Robowars",
        "Cozmo Clench & Meshmerize",
        "Technorion Zonal Qualifiers",
        "Global AI & Deep-Tech Expo",
        "Techfest Lecture Series"
      ],
      highlights: [
        "Entry to lectures and expos is free; certified workshops carry paid passes",
        "Beginner robotics and AI tracks explicitly welcome 1st-year squads",
        "Multi-city zonal rounds prior to the Powai campus finale"
      ]
    },
    {
      id: "fest-shaastra",
      name: "Shaastra",
      institute: "IIT Madras",
      city: "Chennai, Tamil Nadu",
      cityKey: "chennai",
      type: "Technical",
      season: "Winter",
      typicalMonth: "January",
      edition: "Annual · 4 Days",
      scale: "70,000+ Footfall",
      eligibility: "1st-year",
      isPaid: true,
      feeLabel: "₹350–₹1,400 Pass",
      deadline: "2027-01-02",
      eventStart: "2027-01-09",
      eventEnd: "2027-01-12",
      registerUrl: "https://shaastra.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Adyar+Guindy+Chennai+budget+hotels",
      summary:
        "ISO-certified student-run technical festival featuring aerospace challenges, algorithmic design battles, clean-energy showcases, and open hardware tracks.",
      flagshipEvents: [
        "AeroFest & Autonomous Drone Racing",
        "Robosoccer & Combat Bots",
        "Coding & Reverse Engineering",
        "Shaastra Research Conclave",
        "Sustainability Tech Challenge"
      ],
      highlights: [
        "Strong integration with IIT Madras Research Park labs",
        "Dedicated freshman-friendly maker and soldering bootcamps",
        "Notable spotlight talks from systems engineers and founders"
      ]
    },
    {
      id: "fest-saarang",
      name: "Saarang",
      institute: "IIT Madras",
      city: "Chennai, Tamil Nadu",
      cityKey: "chennai",
      type: "Cultural",
      season: "Winter",
      typicalMonth: "January",
      edition: "Annual · 5 Days",
      scale: "80,000+ Footfall",
      eligibility: "all",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2027-01-07",
      eventStart: "2027-01-14",
      eventEnd: "2027-01-18",
      registerUrl: "https://saarang.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Velachery+Adyar+Chennai+hostels",
      summary:
        "Five-day cultural celebration in Chennai uniting Carnatic recitals, indie rock nights, pan-India quiz leagues, and cross-cultural choreography.",
      flagshipEvents: [
        "Choreo Night",
        "Decibels Rock Band Finale",
        "Saarang Quiz Open",
        "Classical & Fusion Night",
        "EDM & Popular Music Nights"
      ],
      highlights: [
        "Distinctive blend of South Indian classical heritage and indie arts",
        "World Fest segment showcasing visiting international troupes",
        "Extensive hospitality support across January dates"
      ]
    },
    {
      id: "fest-spring-fest",
      name: "Spring Fest",
      institute: "IIT Kharagpur",
      city: "Kharagpur, West Bengal",
      cityKey: "kharagpur",
      type: "Cultural",
      season: "Winter",
      typicalMonth: "January",
      edition: "Annual · 3 Days",
      scale: "65,000+ Footfall",
      eligibility: "all",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2027-01-15",
      eventStart: "2027-01-22",
      eventEnd: "2027-01-24",
      registerUrl: "https://springfest.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Kharagpur+West+Bengal+hotels",
      summary:
        "Eastern India's iconic social and cultural festival known for legendary campus spirit, rock stages, dramatics, and nationwide prelims.",
      flagshipEvents: [
        "Wildfire Rock Competition",
        "Nukkad Street Theatre",
        "Shuffle Dance Face-Off",
        "Lakeside Acoustic Sessions",
        "Star Nights at Gymkhana"
      ],
      highlights: [
        "Pre-fest auditions conducted across 10+ Indian cities",
        "Signature campus tradition running for over six decades",
        "Affordable on-campus accommodation for registered squads"
      ]
    },
    {
      id: "fest-kshitij",
      name: "Kshitij",
      institute: "IIT Kharagpur",
      city: "Kharagpur, West Bengal",
      cityKey: "kharagpur",
      type: "Technical",
      season: "Winter",
      typicalMonth: "January",
      edition: "Annual · 3 Days",
      scale: "75,000+ Footfall",
      eligibility: "1st-year",
      isPaid: true,
      feeLabel: "₹400–₹1,500 Workshop",
      deadline: "2027-01-18",
      eventStart: "2027-01-29",
      eventEnd: "2027-01-31",
      registerUrl: "https://ktj.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=IIT+Kharagpur+station+hotels",
      summary:
        "Techno-management symposium combining high-stakes robotics, algorithmic finance, b-plan pitches, and certified engineering workshops.",
      flagshipEvents: [
        "Laws of Motion Robotics",
        "Overnite Algorithmic Contest",
        "B-Plan Startup Pitch",
        "Source Code Development Track",
        "Guest Lectures & Tech Expo"
      ],
      highlights: [
        "Strong beginner onboarding tracks for 1st-year CS & core branches",
        "Events certified by global engineering bodies and sponsors",
        "Balanced blend of deep engineering and management case work"
      ]
    },
    {
      id: "fest-alcheringa",
      name: "Alcheringa",
      institute: "IIT Guwahati",
      city: "Guwahati, Assam",
      cityKey: "guwahati",
      type: "Cultural",
      season: "Winter",
      typicalMonth: "January",
      edition: "Annual · 3 Days",
      scale: "1,00,000+ Footfall",
      eligibility: "all",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2027-01-22",
      eventStart: "2027-01-29",
      eventEnd: "2027-01-31",
      registerUrl: "https://www.alcheringa.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=North+Guwahati+Panbazar+budget+stay",
      summary:
        "Northeast India's largest cultural festival set along the Brahmaputra at IIT Guwahati's lush hillside campus—famous for Rock-O-Phonix, Electric Heels, and vibrant indie nights.",
      flagshipEvents: [
        "Rock-O-Phonix Band War",
        "Electric Heels Dance Finale",
        "Haute Couture Fashion Runway",
        "Saaz Classical Recitals",
        "Blitzkrieg & Juggernaut Pronites"
      ],
      highlights: [
        "Scenic green campus connected to Guwahati city by ferry & shuttle buses",
        "Strong pan-India hostel contingent culture",
        "Unbeatable blend of indie music, Northeast culture, and street art"
      ]
    },
    {
      id: "fest-quark",
      name: "Quark",
      institute: "BITS Goa",
      city: "Zuarinagar, Goa",
      cityKey: "goa",
      type: "Technical",
      season: "Spring",
      typicalMonth: "February",
      edition: "Annual · 3 Days",
      scale: "35,000+ Footfall",
      eligibility: "1st-year",
      isPaid: true,
      feeLabel: "₹300–₹1,200 Pass",
      deadline: "2027-02-01",
      eventStart: "2027-02-12",
      eventEnd: "2027-02-14",
      registerUrl: "https://bits-quark.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Vasco+da+Gama+Bogmalo+Goa+hostels",
      summary:
        "BITS Pilani Goa's flagship techno-management festival uniting robowars, coding sprints, aviation challenges, and coastal maker workshops.",
      flagshipEvents: [
        "Robowars & Burnout",
        "CodeJam & AppDev Hackathon",
        "Paper Plane & RC Flight Arena",
        "Quark Case Challenge",
        "Corporate Conclave & Keynotes"
      ],
      highlights: [
        "10 minutes from Dabolim Airport (GOI) and Vasco da Gama station",
        "Beginner-friendly coding & electronics events great for 1st-year students",
        "Vibrant campus atmosphere near South Goa beaches"
      ]
    },
    {
      id: "fest-tryst",
      name: "Tryst",
      institute: "IIT Delhi",
      city: "New Delhi",
      cityKey: "delhi",
      type: "Technical",
      season: "Spring",
      typicalMonth: "February",
      edition: "Annual · 3 Days",
      scale: "55,000+ Footfall",
      eligibility: "1st-year",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2027-02-10",
      eventStart: "2027-02-26",
      eventEnd: "2027-02-28",
      registerUrl: "https://tryst-iitd.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Hauz+Khas+South+Delhi+hostels",
      summary:
        "Annual technical festival of IIT Delhi spotlighting competitive programming, fintech modeling, hardware builds, and policy-tech case challenges.",
      flagshipEvents: [
        "Tryst Competitive Coding Finale",
        "Robo-Maze & Line Follower",
        "Quant & Algorithmic Trading Cup",
        "Drone Design Workshop",
        "Future of Systems Conclave"
      ],
      highlights: [
        "Direct Delhi Metro Magenta Line access (IIT Delhi gate)",
        "Fast-turnaround 24-hour freshman & open sprint tracks",
        "Startup & founder mentorship lounges hosted on campus"
      ]
    },
    {
      id: "fest-samanvay",
      name: "Samanvay",
      institute: "IIT Madras · DoMS",
      city: "Chennai, Tamil Nadu",
      cityKey: "chennai",
      type: "Management",
      season: "Spring",
      typicalMonth: "February",
      edition: "Annual · 2 Days",
      scale: "10,000+ Participants",
      eligibility: "all",
      isPaid: true,
      feeLabel: "₹250–₹600 Team Fee",
      deadline: "2027-02-14",
      eventStart: "2027-02-27",
      eventEnd: "2027-02-28",
      registerUrl: "https://doms.iitm.ac.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Guindy+Velachery+Chennai+budget+hotels",
      summary:
        "Annual business and management conclave by DoMS IIT Madras centered on analytics, operations excellence, product strategy, and ethical leadership.",
      flagshipEvents: [
        "ProdCraft Product Case",
        "DataVista Business Analytics",
        "Equity & Valuation Showdown",
        "OpsQuest Simulation",
        "Founder Fireside Panels"
      ],
      highlights: [
        "Quantitative and analytics-heavy problem tracks",
        "Hybrid preliminary rounds making remote participation easy",
        "Dedicated campus networking mixers with alumni mentors"
      ]
    },
    {
      id: "fest-purvodaya",
      name: "Purvodaya",
      institute: "IIT Kharagpur · VGSoM",
      city: "Kharagpur, West Bengal",
      cityKey: "kharagpur",
      type: "Management",
      season: "Spring",
      typicalMonth: "February",
      edition: "Annual · 3 Days",
      scale: "12,000+ Participants",
      eligibility: "all",
      isPaid: true,
      feeLabel: "₹300–₹750 Team Fee",
      deadline: "2027-02-16",
      eventStart: "2027-02-26",
      eventEnd: "2027-02-28",
      registerUrl: "https://som.iitkgp.ac.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Kharagpur+budget+hotels",
      summary:
        "Annual management summit hosted by Vinod Gupta School of Management combining macroeconomic simulations, GTM challenges, and VC pitch decks.",
      flagshipEvents: [
        "Srijan Flagship Strategy Case",
        "SumitUp Data Analytics Track",
        "Mulyankan Venture Pitch",
        "Mark-O-Polo Brand Battle",
        "Industry Conclave Keynotes"
      ],
      highlights: [
        "Multi-stage case competitions judged by partner firms",
        "Popular among engineering-to-product and MBA aspirants",
        "Comprehensive pre-read packs released after registration"
      ]
    },
    {
      id: "fest-pravega",
      name: "Pravega",
      institute: "IISc Bengaluru",
      city: "Bengaluru, Karnataka",
      cityKey: "bengaluru",
      type: "Technical",
      season: "Spring",
      typicalMonth: "March",
      edition: "Annual · 3 Days",
      scale: "30,000+ Footfall",
      eligibility: "1st-year",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2027-02-25",
      eventStart: "2027-03-05",
      eventEnd: "2027-03-07",
      registerUrl: "https://www.pravega.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Malleswaram+Mathikere+Bengaluru+hostels",
      summary:
        "IISc Bengaluru's flagship science, tech, and cultural festival pairing rigorous physics/CS olympiads, bio-hackathons, and classical-indie nights.",
      flagshipEvents: [
        "IBM & CS Algorithmic Challenge",
        "Decoherence Physics Arena",
        "Bio-Engineering Ideathon",
        "Battle of Bands & Literary Open",
        "Campus Science Exhibitions"
      ],
      highlights: [
        "Rare chance for 1st-year undergrads to explore IISc research labs",
        "Located in Malleswaram/Mathikere with great metro & bus links",
        "Low-cost registration across most science & quiz contests"
      ]
    },
    {
      id: "fest-cognizance",
      name: "Cognizance",
      institute: "IIT Roorkee",
      city: "Roorkee, Uttarakhand",
      cityKey: "roorkee",
      type: "Technical",
      season: "Spring",
      typicalMonth: "March",
      edition: "Annual · 3 Days",
      scale: "50,000+ Footfall",
      eligibility: "1st-year",
      isPaid: true,
      feeLabel: "₹500–₹1,800 Pass",
      deadline: "2027-03-05",
      eventStart: "2027-03-19",
      eventEnd: "2027-03-21",
      registerUrl: "https://www.cognizance.org.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Roorkee+Uttarakhand+budget+hotels",
      summary:
        "One of India's largest technical fests spanning departmental design challenges, cybersecurity CTFs, smart-infrastructure models, and coding leagues.",
      flagshipEvents: [
        "Armageddon Robotics",
        "Ideaz Research Paper Contest",
        "BlockChain & CTF Track",
        "Civil & Urban Design Studio",
        "PowerTalks Speaker Series"
      ],
      highlights: [
        "Dedicated rookie/freshman problem statements in coding & robotics",
        "Deep departmental events covering 15+ engineering streams",
        "Easy train access from New Delhi (3.5–4.5 hrs)"
      ]
    },
    {
      id: "fest-techkriti",
      name: "Techkriti",
      institute: "IIT Kanpur",
      city: "Kanpur, Uttar Pradesh",
      cityKey: "kanpur",
      type: "Technical",
      season: "Spring",
      typicalMonth: "March",
      edition: "Annual · 4 Days",
      scale: "50,000+ Footfall",
      eligibility: "all",
      isPaid: true,
      feeLabel: "₹450–₹1,900 Pass",
      deadline: "2027-03-12",
      eventStart: "2027-03-25",
      eventEnd: "2027-03-28",
      registerUrl: "https://techkriti.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Kalyanpur+Kanpur+budget+hotels",
      summary:
        "Technical and entrepreneurial festival uniting RC plane pilots, robotics builders, quant challengers, and aerospace engineering enthusiasts.",
      flagshipEvents: [
        "Hovermania & Sky Sparks",
        "Techkriti Grand Prix",
        "IOPC (Intl. Online Programming Contest)",
        "Robogames Arena",
        "Entrepreneurship Summit"
      ],
      highlights: [
        "IOPC attracts competitive programmers globally",
        "Strong emphasis on aerospace, control systems, and autonomy",
        "Active alumni mentorship and startup showcase tents"
      ]
    },
    {
      id: "fest-techniche",
      name: "Techniche",
      institute: "IIT Guwahati",
      city: "Guwahati, Assam",
      cityKey: "guwahati",
      type: "Technical",
      season: "Autumn",
      typicalMonth: "September",
      edition: "Annual · 4 Days",
      scale: "50,000+ Footfall",
      eligibility: "1st-year",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2027-08-20",
      eventStart: "2027-09-02",
      eventEnd: "2027-09-05",
      registerUrl: "https://techniche.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Guwahati+hostels+budget+hotels",
      summary:
        "IIT Guwahati's flagship techno-management festival famous for its Guwahati Half Marathon, Funniche debates, robotics modules, and startup expo.",
      flagshipEvents: [
        "Technothlon (Junior & Open)",
        "Guwahati Half Marathon",
        "RoboWars & Escalade",
        "Lecture Series & AI Conclave",
        "Industrial Conclave Pitch"
      ],
      highlights: [
        "Welcoming first-year friendly workshops and quizzes",
        "On-campus hostel stays keep trip costs super affordable",
        "Combines tech competitions with outdoor marathon energy"
      ]
    },
    {
      id: "fest-rendezvous",
      name: "Rendezvous",
      institute: "IIT Delhi",
      city: "New Delhi",
      cityKey: "delhi",
      type: "Cultural",
      season: "Autumn",
      typicalMonth: "October",
      edition: "Annual · 4 Days",
      scale: "1,20,000+ Footfall",
      eligibility: "all",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2027-09-25",
      eventStart: "2027-10-08",
      eventEnd: "2027-10-11",
      registerUrl: "https://rendezvousiitd.com/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Hauz+Khas+Green+Park+Delhi+hostels",
      summary:
        "North India's premier campus cultural festival celebrated for high-energy street dance battles, debating championships, fashion runways, and stadium shows.",
      flagshipEvents: [
        "Kaleidoscope Fashion Runway",
        "Spectrum Street Dance",
        "Dhoom Musical Extravaganza",
        "Parliamentary Debate Open",
        "Stand-Up & Open Mic Arena"
      ],
      highlights: [
        "Prime Delhi metro connectivity drawing colleges nationwide",
        "Free entry for valid college IDs via official pass portal",
        "Iconic evening amphitheatre and stadium concerts"
      ]
    },
    {
      id: "fest-thomso",
      name: "Thomso",
      institute: "IIT Roorkee",
      city: "Roorkee, Uttarakhand",
      cityKey: "roorkee",
      type: "Cultural",
      season: "Autumn",
      typicalMonth: "October",
      edition: "Annual · 3 Days",
      scale: "60,000+ Footfall",
      eligibility: "all",
      isPaid: true,
      feeLabel: "₹800–₹1,600 Fest Pass",
      deadline: "2027-10-01",
      eventStart: "2027-10-15",
      eventEnd: "2027-10-17",
      registerUrl: "https://thomso.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Roorkee+Uttarakhand+hostels",
      summary:
        "Cultural extravaganza set against IIT Roorkee's heritage main building, featuring vocal battles, photography marathons, and vibrant night concerts.",
      flagshipEvents: [
        "Battle of Bands",
        "Mr. & Ms. Thomso",
        "Vogue Fashion Night",
        "Footloose Dance Championship",
        "Campus Film & Photo Walk"
      ],
      highlights: [
        "Iconic architectural backdrop around Thomason Building lawns",
        "Bundled fest + hostel accommodation pass popular with groups",
        "Short weekend getaway proximity to Haridwar & Rishikesh"
      ]
    },
    {
      id: "fest-waves",
      name: "Waves",
      institute: "BITS Goa",
      city: "Zuarinagar, Goa",
      cityKey: "goa",
      type: "Cultural",
      season: "Autumn",
      typicalMonth: "November",
      edition: "Annual · 3 Days",
      scale: "45,000+ Footfall",
      eligibility: "all",
      isPaid: true,
      feeLabel: "₹500–₹1,500 Pass",
      deadline: "2027-10-18",
      eventStart: "2027-10-30",
      eventEnd: "2027-11-01",
      registerUrl: "https://bits-waves.org/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Bogmalo+Vasco+Goa+hostels",
      summary:
        "BITS Goa's electric annual cultural festival known across India for SeaRock rock battles, Natyanjali dance finals, Fashion Parade, and sunset concerts.",
      flagshipEvents: [
        "SeaRock National Band Finale",
        "Natyanjali Choreography Cup",
        "FashP Runway Showcase",
        "Show Me The Funny Comedy",
        "EDM & Indie Headline Nights"
      ],
      highlights: [
        "Coastal breeze campus just minutes from South Goa beaches",
        "High-energy inter-college contingents from Mumbai, Pune & Bengaluru",
        "Campus hostel packages sell out fast during October"
      ]
    },
    {
      id: "fest-avenues",
      name: "Avenues",
      institute: "IIT Bombay · SJMSOM",
      city: "Mumbai, Maharashtra",
      cityKey: "mumbai",
      type: "Management",
      season: "Autumn",
      typicalMonth: "October",
      edition: "Annual · 2 Days",
      scale: "15,000+ Participants",
      eligibility: "all",
      isPaid: false,
      feeLabel: "₹0 / Free Case Entry",
      deadline: "2027-10-05",
      eventStart: "2027-10-23",
      eventEnd: "2027-10-24",
      registerUrl: "https://www.som.iitb.ac.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Powai+Hiranandani+Mumbai+hotels",
      summary:
        "Flagship international business festival hosted by SJMSOM IIT Bombay, built around strategy simulations, consulting cases, and startup valuation rounds.",
      flagshipEvents: [
        "Altius Flagship Case Study",
        "Markathon Marketing Challenge",
        "OpsMaster Supply Chain Sim",
        "FinStreet Equity Pitch",
        "CXO Leadership Dialogue"
      ],
      highlights: [
        "Free online prelims via case portals before Powai campus finale",
        "Open to undergraduate, MBA, and engineering strategy teams",
        "Strong representation from consulting, FMCG, and product teams"
      ]
    },
    {
      id: "fest-antaragni",
      name: "Antaragni",
      institute: "IIT Kanpur",
      city: "Kanpur, Uttar Pradesh",
      cityKey: "kanpur",
      type: "Cultural",
      season: "Autumn",
      typicalMonth: "October",
      edition: "Annual · 4 Days",
      scale: "90,000+ Footfall",
      eligibility: "all",
      isPaid: false,
      feeLabel: "₹0 / Free Entry",
      deadline: "2027-10-06",
      eventStart: "2027-10-21",
      eventEnd: "2027-10-24",
      registerUrl: "https://antaragni.in/",
      stayUrl: "https://www.booking.com/searchresults.html?ss=Kalyanpur+Kanpur+hostels",
      summary:
        "IIT Kanpur's revered cultural fest steeped in musical tradition, rock history, intense parliamentary debates, and theatrical craftsmanship.",
      flagshipEvents: [
        "Synchronicity Rock Battle",
        "Junoon Folk & Fusion Night",
        "Ritambhara Fashion Gala",
        "India Quiz & Literary Cup",
        "Kavi Sammelan & Theatre"
      ],
      highlights: [
        "Close-knit campus layout where every stage is a short walk",
        "Well-curated classical, indie, and hip-hop artist lineups",
        "Generous prize pools across solo and ensemble events"
      ]
    }
  ],

  /* ========================================================================
     2. COMPUTING LANGUAGE & STACK CERTIFICATIONS
     Clearly partitioned into Free / Unpaid (isPaid: false) and Paid (isPaid: true)
     ======================================================================== */
  certifications: [
    /* ---- FREE / UNPAID TRACKS ---- */
    {
      id: "cert-python-foundations",
      title: "CS50P: Introduction to Programming with Python",
      stack: "Python",
      provider: "Harvard OpenCourseWare / edX",
      level: "Beginner",
      format: "Self-Paced",
      isPaid: false,
      feeLabel: "₹0 / Free",
      duration: "9 Weeks · ~6 hrs/wk",
      certificateNote: "Free CS50P certificate issued upon passing 9 problem sets + final project",
      summary:
        "Hands-on introduction to Pythonic problem solving—from functions and exceptions to unit testing, regular expressions, and object-oriented design.",
      syllabus: [
        "Data types, conditionals, loops, and comprehensions",
        "Exception handling, debugging, and pytest unit testing",
        "File I/O, CSV/JSON serialization, and regex parsing",
        "OOP fundamentals: classes, properties, and operator overloading",
        "Capstone CLI project with automated test coverage"
      ],
      prerequisites: "No prior programming experience required",
      enrollUrl: "https://cs50.harvard.edu/python/"
    },
    {
      id: "cert-cpp-systems",
      title: "Modern C & C++ Systems Core (LearnCpp + Open Lab)",
      stack: "C/C++",
      provider: "Open Systems Track",
      level: "Intermediate",
      format: "Self-Paced",
      isPaid: false,
      feeLabel: "₹0 / Free",
      duration: "12 Weeks · ~8 hrs/wk",
      certificateNote: "Open self-paced curriculum with GitHub portfolio projects",
      summary:
        "Master memory layouts, pointers, RAII, move semantics, STL internals, and profiling tools essential for competitive coding and systems roles.",
      syllabus: [
        "Memory model: stack, heap, pointers, and undefined behavior",
        "C++20 RAII, smart pointers, move semantics, and templates",
        "STL containers, iterators, and algorithmic complexity tuning",
        "Build systems (CMake), sanitizers (ASan/UBSan), and GDB debugging",
        "Cache-friendly data structures and micro-benchmarking"
      ],
      prerequisites: "Comfort with basic loops, arrays, and recursion",
      enrollUrl: "https://www.learncpp.com/"
    },
    {
      id: "cert-java-core",
      title: "Java Programming I & II (MOOC.fi)",
      stack: "Java",
      provider: "University of Helsinki",
      level: "Beginner",
      format: "Self-Paced",
      isPaid: false,
      feeLabel: "₹0 / Free",
      duration: "14 Weeks · 120+ Exercises",
      certificateNote: "Free university-issued PDF certificate on completing exercises",
      summary:
        "Structured, exercise-driven path through Java covering OOP design, collections, streams, generics, and clean test-driven habits.",
      syllabus: [
        "Classes, interfaces, inheritance, and polymorphism",
        "Collections framework, hashCode/equals contracts, and generics",
        "Functional programming with lambdas and Stream API",
        "JUnit testing, Maven builds, and clean refactoring",
        "Desktop GUI & file handling capstones"
      ],
      prerequisites: "None — starts from fundamentals",
      enrollUrl: "https://java-programming.mooc.fi/"
    },
    {
      id: "cert-js-ts-fullstack",
      title: "Full Stack Open (JS, TypeScript, React & Node)",
      stack: "JS/TS",
      provider: "University of Helsinki",
      level: "Intermediate",
      format: "Project Track",
      isPaid: false,
      feeLabel: "₹0 / Free",
      duration: "12 Weeks · ~8 hrs/wk",
      certificateNote: "Free University of Helsinki digital certificate after graded submissions",
      summary:
        "Industry-grade JavaScript and TypeScript deep dive covering React, REST, GraphQL, testing, Docker, CI/CD, and relational databases.",
      syllabus: [
        "Modern JavaScript, async/await, and RESTful API integration",
        "Strict TypeScript: discriminated unions, generics, and type guards",
        "Testing with Vitest, React Testing Library, and Playwright",
        "Authentication, GraphQL, Docker containers, and PostgreSQL",
        "CI/CD pipelines and production deployment"
      ],
      prerequisites: "Basic HTML, CSS, and programming logic",
      enrollUrl: "https://fullstackopen.com/en/"
    },
    {
      id: "cert-rust-systems",
      title: "Comprehensive Rust (4-Day Systems Track)",
      stack: "Rust",
      provider: "Google Android Open Team",
      level: "Intermediate",
      format: "Self-Paced",
      isPaid: false,
      feeLabel: "₹0 / Free",
      duration: "6 Weeks · Hands-on Labs",
      certificateNote: "Open Apache-2.0 interactive course with Cargo exercises",
      summary:
        "Learn fearless systems programming through ownership, borrowing, lifetimes, traits, concurrency, and safe interoperability.",
      syllabus: [
        "Ownership, borrowing, slices, and lifetime annotations",
        "Error handling idioms with Result, Option, and crates",
        "Traits, generics, iterators, and Cargo workspaces",
        "Concurrency, Send/Sync bounds, and async fundamentals",
        "Safe systems programming & Android/bare-metal tracks"
      ],
      prerequisites: "Prior experience in Python, C/C++, Go, or Java",
      enrollUrl: "https://google.github.io/comprehensive-rust/"
    },
    {
      id: "cert-go-cloud",
      title: "Tour of Go + Go by Example Cloud Path",
      stack: "Go",
      provider: "Go Official Project",
      level: "Intermediate",
      format: "Self-Paced",
      isPaid: false,
      feeLabel: "₹0 / Free",
      duration: "4 Weeks · Interactive",
      certificateNote: "Free official interactive sandbox + buildable portfolio APIs",
      summary:
        "Fast-track introduction to Go idioms, goroutines, channels, interfaces, testing, and production-ready HTTP services.",
      syllabus: [
        "Idiomatic Go packages, structs, interfaces, and slices",
        "Goroutines, channels, select loops, and race detection",
        "Standard library net/http, JSON encoding, and middleware",
        "Table-driven tests and benchmark profiling"
      ],
      prerequisites: "Comfort with one general-purpose programming language",
      enrollUrl: "https://go.dev/tour/"
    },
    {
      id: "cert-sql-databases",
      title: "CS50 SQL: Introduction to Databases with SQL",
      stack: "SQL",
      provider: "Harvard OpenCourseWare",
      level: "Beginner",
      format: "Self-Paced",
      isPaid: false,
      feeLabel: "₹0 / Free",
      duration: "7 Weeks · Interactive SQL",
      certificateNote: "Free CS50 certificate upon completing SQLite/PostgreSQL problem sets",
      summary:
        "From joins and views to indexing internals, ACID transactions, schema normalization, and scaling across real datasets.",
      syllabus: [
        "Querying, joins, subqueries, CTEs, and aggregation",
        "Entity-relationship modeling and schema normalization",
        "B-tree indexing, views, and query optimization",
        "Transactions, constraints, and PostgreSQL/MySQL transitions"
      ],
      prerequisites: "None — great starting point for all branches",
      enrollUrl: "https://cs50.harvard.edu/sql/"
    },
    {
      id: "cert-ai-fastai",
      title: "Practical Deep Learning for Coders",
      stack: "Web/AI",
      provider: "fast.ai Open Course",
      level: "Intermediate",
      format: "Project Track",
      isPaid: false,
      feeLabel: "₹0 / Free",
      duration: "8 Weeks · Code-First",
      certificateNote: "Free video lectures, Kaggle notebooks, and community labs",
      summary:
        "Top-down, code-first path to training, evaluating, and deploying vision, NLP, tabular, and fine-tuned models using PyTorch.",
      syllabus: [
        "Transfer learning & image classifiers deployed in week 1",
        "Tabular modeling, embeddings, and collaborative filtering",
        "Fine-tuning NLP transformers & ethical data auditing",
        "Implementing backpropagation & ResNet blocks from scratch"
      ],
      prerequisites: "1 year of basic coding (Python preferred)",
      enrollUrl: "https://course.fast.ai/"
    },

    /* ---- PAID TRACKS ---- */
    {
      id: "cert-python-applied-data",
      title: "DeepLearning.AI Data & ML Specialization",
      stack: "Python",
      provider: "Coursera / DeepLearning.AI",
      level: "Intermediate",
      format: "Exam-Based",
      isPaid: true,
      feeLabel: "₹2,400–₹3,999/mo",
      duration: "10 Weeks · Graded Labs",
      certificateNote: "Verified shareable credential upon passing graded assignments",
      summary:
        "Industry-recognized machine learning foundation covering regression, neural nets, decision trees, unsupervised learning, and recommender pipelines.",
      syllabus: [
        "Supervised learning, regularization, and bias/variance tuning",
        "Neural networks in TensorFlow & model evaluation practices",
        "Decision trees, random forests, and gradient boosting (XGBoost)",
        "Clustering, anomaly detection, and reinforcement learning basics"
      ],
      prerequisites: "Basic Python syntax and high-school math",
      enrollUrl: "https://www.coursera.org/specializations/machine-learning-introduction"
    },
    {
      id: "cert-cpp-hpc",
      title: "C++ Institute CPA / CPP Proctored Certification",
      stack: "C/C++",
      provider: "OpenEDG C++ Institute",
      level: "Advanced",
      format: "Exam-Based",
      isPaid: true,
      feeLabel: "₹4,900–₹24,000",
      duration: "Exam-Ready · Self-Paced",
      certificateNote: "Official globally proctored C++ credential",
      summary:
        "Formal certification track validating deep mastery of OOP, templates, STL containers, exceptions, and systems-level memory management.",
      syllabus: [
        "Advanced class hierarchies, virtual tables, and polymorphism",
        "Template metaprogramming & generic STL algorithm mastery",
        "Stream I/O, exception safety, and resource management",
        "Timed proctored examination simulating real edge cases"
      ],
      prerequisites: "Solid C++17/20 experience",
      enrollUrl: "https://cppinstitute.org/certifications"
    },
    {
      id: "cert-java-oracle",
      title: "Oracle Certified Professional: Java SE 21 Developer",
      stack: "Java",
      provider: "Oracle University",
      level: "Intermediate",
      format: "Exam-Based",
      isPaid: true,
      feeLabel: "₹12,000–₹20,500",
      duration: "10 Weeks + Proctored Exam",
      certificateNote: "Enterprise-grade Oracle official badge & transcript",
      summary:
        "Benchmark enterprise Java credential covering Java 21 language features, modules, streams, concurrency, JDBC, and localization.",
      syllabus: [
        "Records, sealed classes, pattern matching, and switch expressions",
        "Generics, lambdas, parallel streams, and collections",
        "Virtual threads, Executors, and thread-safety primitives",
        "Java Platform Module System (JPMS) and NIO.2 file APIs"
      ],
      prerequisites: "Core Java programming & basic OOP",
      enrollUrl: "https://education.oracle.com/java-se-21-developer/pexam_1Z0-830"
    },
    {
      id: "cert-js-ts-frontend",
      title: "Meta Front-End Developer Professional Certificate",
      stack: "JS/TS",
      provider: "Meta via Coursera",
      level: "Beginner",
      format: "Cohort",
      isPaid: true,
      feeLabel: "₹1,699–₹3,500/mo",
      duration: "7 Months · Flexible",
      certificateNote: "Verified professional badge + capstone portfolio app",
      summary:
        "Structured UI engineering program from semantic HTML/CSS and Figma wireframing through React hooks, testing, and UX polish.",
      syllabus: [
        "Responsive CSS Grid, Flexbox, and accessible markup",
        "JavaScript ES6+, DOM testing with Jest, and Git workflows",
        "React state architecture, routing, and form validation",
        "Capstone booking web app reviewed by peers"
      ],
      prerequisites: "No prior experience required",
      enrollUrl: "https://www.coursera.org/professional-certificates/meta-front-end-developer"
    },
    {
      id: "cert-go-cloud-paid",
      title: "CKAD: Cloud Native App Developer (Go/K8s)",
      stack: "Go",
      provider: "Linux Foundation Training",
      level: "Advanced",
      format: "Exam-Based",
      isPaid: true,
      feeLabel: "₹16,000–₹32,000",
      duration: "8 Weeks + Hands-on Exam",
      certificateNote: "Performance-based terminal exam with 1 free retake",
      summary:
        "Gold-standard cloud-native credential for backend engineers shipping containerized Go microservices on Kubernetes clusters.",
      syllabus: [
        "Multi-container pod patterns, sidecars, and init containers",
        "ConfigMaps, Secrets, probes, and zero-downtime rollouts",
        "Networking policies, Ingress, and persistent storage",
        "Debugging live workloads under timed exam conditions"
      ],
      prerequisites: "Docker, Go/Node backend basics, and Linux CLI",
      enrollUrl: "https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/"
    },
    {
      id: "cert-ai-aws-paid",
      title: "AWS Certified AI Practitioner (Foundational)",
      stack: "Web/AI",
      provider: "AWS Training & Certification",
      level: "Intermediate",
      format: "Exam-Based",
      isPaid: true,
      feeLabel: "₹4,500–₹8,500",
      duration: "6 Weeks + Proctored Exam",
      certificateNote: "50% student discount voucher often available via AWS Educate/Cloud",
      summary:
        "Cloud-backed certification validating practical judgment on foundation models, RAG architectures, responsible AI, and deployment costs.",
      syllabus: [
        "Fundamentals of ML, generative AI, and foundation model selection",
        "RAG pipelines, prompt engineering, and evaluation metrics",
        "Security, privacy, bias mitigation, and governance controls",
        "Cost optimization and scalable inference architecture"
      ],
      prerequisites: "Basic cloud & AI literacy (no deep math required)",
      enrollUrl: "https://aws.amazon.com/certification/certified-ai-practitioner/"
    }
  ],

  /* ========================================================================
     3. INDIA FEST HUBS INTERACTIVE SVG MAP DATA
     Projected accurately from real lon/lat (68°E–97.6°E, 6.8°N–37.2°N)
     ======================================================================== */
  indiaPolygon:
    "94,48 100,35 105,21 120,26 133,38 147,43 161,56 164,73 156,85 160,95 162,104 177,113 182,122 175,133 192,144 215,153 231,157 260,165 278,169 279,160 284,146 288,157 300,160 323,161 329,150 351,135 372,128 394,142 396,158 374,166 368,180 363,197 353,213 342,230 333,218 331,200 322,190 302,186 300,176 288,183 282,197 288,213 282,236 269,241 263,252 241,266 224,283 205,298 189,312 175,324 178,346 177,361 171,381 165,396 162,407 142,422 130,412 125,393 115,371 106,347 94,321 88,296 82,270 82,251 78,234 69,241 57,248 41,236 33,224 28,213 25,205 39,200 59,194 52,180 47,164 69,147 89,126 105,108 112,90 105,81 97,66",

  mapHubs: [
    { cityKey: "roorkee", name: "Roorkee", shortCampus: "IIT Roorkee", x: 147, y: 121, dx: 12, dy: 3, anchor: "start" },
    { cityKey: "delhi", name: "New Delhi", shortCampus: "IIT Delhi", x: 138, y: 139, dx: -12, dy: 5, anchor: "end" },
    { cityKey: "guwahati", name: "Guwahati", shortCampus: "IIT Guwahati", x: 325, y: 173, dx: 0, dy: -13, anchor: "middle" },
    { cityKey: "kharagpur", name: "Kharagpur", shortCampus: "IIT Kharagpur", x: 267, y: 225, dx: 11, dy: 12, anchor: "start" },
    { cityKey: "mumbai", name: "Mumbai", shortCampus: "IIT Bombay", x: 83, y: 270, dx: -12, dy: 4, anchor: "end" },
    { cityKey: "goa", name: "Goa", shortCampus: "BITS Goa", x: 95, y: 321, dx: -12, dy: 4, anchor: "end" },
    { cityKey: "bengaluru", name: "Bengaluru", shortCampus: "IISc Bengaluru", x: 143, y: 355, dx: -10, dy: 16, anchor: "end" },
    { cityKey: "chennai", name: "Chennai", shortCampus: "IIT Madras", x: 178, y: 353, dx: 12, dy: 4, anchor: "start" }
  ],

  /* ========================================================================
     4. CITY GUIDES — "Fest Survival & Explore Guide" Tab
     ======================================================================== */
  survivalChecklist: [
    { id: "id-card", category: "Docs & Gear", label: "Original college ID card + government ID (Aadhaar/PAN)" },
    { id: "photocopies", category: "1st-Year", label: "3–4 photocopies of ID & fest registration confirmation PDF" },
    { id: "power-bank", category: "Hackathon Squad", label: "Charged power bank (10,000–20,000 mAh) + charging cable" },
    { id: "shoes", category: "1st-Year", label: "Broken-in walking shoes (campuses average 12k–18k steps/day)" },
    { id: "bottle", category: "Docs & Gear", label: "Reusable water bottle (free campus refill points everywhere)" },
    { id: "cash-upi", category: "Stay & Budget", label: "Small cash notes (₹200–₹800) + backup UPI app" },
    { id: "transit", category: "Stay & Budget", label: "Offline campus map + saved local metro/bus/auto routes" },
    { id: "extension", category: "Hackathon Squad", label: "Compact 3-pin extension board for hostel/PG charging" },
    { id: "meds", category: "Docs & Gear", label: "Basic meds: ORS packets, paracetamol, band-aids, sanitizer" }
  ],

  cityGuides: {
    mumbai: {
      cityName: "Mumbai",
      instituteLabel: "IIT Bombay · Powai",
      stationCode: "CSTM",
      stationName: "Chhatrapati Shivaji Maharaj Terminus / Dadar",
      airportCode: "BOM",
      airportName: "Chhatrapati Shivaji Maharaj Intl.",
      lat: 19.076,
      lon: 72.877,
      busSlug: "mumbai",
      stayNotes:
        "IIT Bombay opens limited on-campus hostel accommodation for registered outstation contingents (Mood Indigo / Techfest) — apply weeks ahead. Outside campus, Powai, Kanjurmarg, and Vikroli offer safe budget stays and co-living hostels.",
      stayAreas: ["Kanjurmarg West (closest budget PGs)", "Vikhroli Station Belt", "Chandivali & Saki Naka", "Andheri East Metro Corridor"],
      stayRange: "₹650–₹1,600 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Powai+Mumbai+budget+hostels",
      foodCanteens: ["H2 / H3 / H10 Night Canteens", "Gulmohar & Aroma's Cafe (Campus)", "Staff Canteen near Main Building"],
      foodZones: ["Yummy Tummy & Powai Plaza stalls", "IIT Market (Main Gate opposite)", "Hiranandani Galleria (slightly pricier)", "Gallops & Ghatkopar Khau Galli"],
      transitTip: "Local train to Kanjurmarg (Central Line) + ₹15–₹20 share auto straight to IITB Main Gate saves huge traffic delays.",
      avgBudget: { transport: 1800, stayPerNight: 950, nights: 3, foodPerDay: 450, days: 4, passFee: 500 },
      places: [
        { name: "Powai Lake Promenade", vibe: "Calm sunset breeze", tip: "5–10 min walk from IITB Main Gate; best after 5:30 PM." },
        { name: "Marine Drive & Chowpatty", vibe: "Iconic skyline & waves", tip: "Central train to CSMT, short bus/auto west (~75 min total)." },
        { name: "Colaba Causeway & Gateway", vibe: "Heritage + street shopping", tip: "Combine with Marine Drive on an extra free afternoon." },
        { name: "Bandra Bandstand & Carter Rd", vibe: "Cafes & sea promenade", tip: "Direct cab or metro + local via Andheri (~55 min)." }
      ]
    },
    chennai: {
      cityName: "Chennai",
      instituteLabel: "IIT Madras · Adyar / Guindy",
      stationCode: "MAS",
      stationName: "MGR Chennai Central",
      airportCode: "MAA",
      airportName: "Chennai International Airport",
      lat: 13.082,
      lon: 80.27,
      busSlug: "chennai",
      stayNotes:
        "During Shaastra and Saarang, registered participants can book campus hostel mattresses inside IITM (best value + zero commute). Budget backups sit comfortably along Adyar, Velachery, and Guindy.",
      stayAreas: ["Velachery (cheap PGs & buses)", "Adyar / Sardar Patel Rd", "Guindy Metro Corridor", "Taramani Link Road"],
      stayRange: "₹550–₹1,400 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Adyar+Velachery+Chennai+budget+hotels",
      foodCanteens: ["Himalaya Food Court", "Taramani & Cauvery Canteens", "Zaitoon & CCD on Campus"],
      foodZones: ["Gandhi Nagar & Adyar Tiffin spots", "Sangeetha & Murugan Idli nearby", "Velachery Main Rd budget messes", "Besant Nagar Beach snacks"],
      transitTip: "Catch the campus electric bus loop inside IITM (it's huge — 617 acres of forest!). From Central, use Suburban Rail to Kasturba Nagar or Guindy Metro.",
      avgBudget: { transport: 2000, stayPerNight: 750, nights: 3, foodPerDay: 350, days: 4, passFee: 400 },
      places: [
        { name: "Elliot's Beach (Besant Nagar)", vibe: "Chill cafes & evening surf", tip: "15 min auto from IITM Adyar Gate." },
        { name: "Guindy National Park", vibe: "Urban deer reserve", tip: "Right beside the campus edge; morning entry works best." },
        { name: "Mylapore Kapaleeshwarar Temple", vibe: "Heritage + filter coffee", tip: "25 min north along the coast; great cultural morning." },
        { name: "Marina Beach Promenade", vibe: "Classic sunrise walk", tip: "Take MRTS / bus early before noon heat kicks in." }
      ]
    },
    delhi: {
      cityName: "New Delhi",
      instituteLabel: "IIT Delhi · Hauz Khas",
      stationCode: "NDLS",
      stationName: "New Delhi Railway Station",
      airportCode: "DEL",
      airportName: "Indira Gandhi Intl. Airport",
      lat: 28.614,
      lon: 77.209,
      busSlug: "delhi",
      stayNotes:
        "Rendezvous offers limited campus lodging for cultural teams. Outside, South Delhi student hubs like Jia Sarai, Ber Sarai, and Munirka sit literally across the road from IIT Delhi gates.",
      stayAreas: ["Jia Sarai & Ber Sarai (walking distance)", "Green Park & Hauz Khas", "Saket Metro Hostels", "Malviya Nagar"],
      stayRange: "₹600–₹1,500 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Hauz+Khas+South+Delhi+budget+hostels",
      foodCanteens: ["SAC Night Canteens & Rajdhani", "Amul & Mother Dairy booths", "Masala Mix & Himgiri Lawn stalls"],
      foodZones: ["SDA Market (directly opposite gate)", "Jia Sarai budget student dhabas", "Hauz Khas Village cafes", "Satya Niketan student street (15 min)"],
      transitTip: "Delhi Metro is unbeatable: IIT Delhi sits directly on Magenta Line, and Hauz Khas (Yellow Line) connects smoothly to NDLS and airport express.",
      avgBudget: { transport: 1600, stayPerNight: 800, nights: 3, foodPerDay: 400, days: 4, passFee: 0 },
      places: [
        { name: "Hauz Khas Fort & Deer Park", vibe: "Ruins + lakeside calm", tip: "10 min e-rickshaw from campus; golden hour is magic." },
        { name: "Qutub Minar Complex", vibe: "UNESCO sandstone heritage", tip: "15 min south via Yellow Line to Qutab Minar station." },
        { name: "India Gate & Kartavya Path", vibe: "Evening breeze & lawns", tip: "25 min north via Yellow Line (Central Secretariat)." },
        { name: "Sarojini / Janpath Markets", vibe: "Budget thrift & street food", tip: "Best combined with Connaught Place in late afternoon." }
      ]
    },
    roorkee: {
      cityName: "Roorkee",
      instituteLabel: "IIT Roorkee · Civil Lines",
      stationCode: "RK",
      stationName: "Roorkee Railway Station",
      airportCode: "DED",
      airportName: "Dehradun Jolly Grant (Nearest)",
      lat: 29.854,
      lon: 77.888,
      busSlug: "roorkee",
      stayNotes:
        "Thomso and Cognizance run well-organized hostel mattresses inside IIT Roorkee bhawans — strongly recommended over town hotels for safety and late-night concerts.",
      stayAreas: ["On-campus Bhawan Hospitality (best)", "Civil Lines Main Rd", "Near Roorkee Railway Station", "Haridwar Road budget lodges"],
      stayRange: "₹450–₹1,200 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Roorkee+Uttarakhand+budget+hotels",
      foodCanteens: ["MAC / Georgia / Nesci", "Cautley & Ravindra Night Canteens", "Alpahar & Heritage Lawn stalls"],
      foodZones: ["Civil Lines Roll & Momos lane", "Brijwasi & Prakash Hotel", "Century Gate tea stalls", "Pizza/Cafe strip near Main Gate"],
      transitTip: "E-rickshaws from Roorkee Station to Century Gate cost ₹20–₹30 and take ~10 min. From Delhi, Shatabdi/Jan Shatabdi reaches in ~3.5–4.5 hrs.",
      avgBudget: { transport: 1100, stayPerNight: 550, nights: 3, foodPerDay: 300, days: 4, passFee: 900 },
      places: [
        { name: "Thomason Building Lawns", vibe: "Grand 1847 colonial architecture", tip: "Right at the heart of campus; ideal morning photo walk." },
        { name: "Solani Aqueduct & Ganga Canal", vibe: "Historic river engineering", tip: "10 min walk/e-rickshaw from campus." },
        { name: "Har Ki Pauri, Haridwar", vibe: "Evening Ganga Aarti", tip: "45–60 min bus/cab along NH334." },
        { name: "Rishikesh Cafes & Ram Jhula", vibe: "River hills getaway", tip: "90 min drive — perfect add-on day after fest closes." }
      ]
    },
    kharagpur: {
      cityName: "Kharagpur",
      instituteLabel: "IIT Kharagpur · Hijli",
      stationCode: "KGP",
      stationName: "Kharagpur Junction",
      airportCode: "CCU",
      airportName: "Kolkata Netaji Subhas Bose (Nearest)",
      lat: 22.346,
      lon: 87.232,
      busSlug: "kharagpur",
      stayNotes:
        "Always prioritize official Spring Fest / Kshitij hall accommodation inside IIT KGP. Town hotels near the station fill quickly and sit 4–5 km from the academic arena.",
      stayAreas: ["On-campus Hall Hospitality (strongly advised)", "OT Road near KGP Junction", "Inda & Gole Bazar lodges", "Hijli Station belt"],
      stayRange: "₹400–₹1,050 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Kharagpur+budget+hotels",
      foodCanteens: ["Tikka / PFC / Veggi Night stalls", "HJB / RK / Patel Hall Canteens", "Dreamland & Heritage Cafe"],
      foodZones: ["Tech Market (TechM) inside campus", "Chedis & Baskin stalls", "Gole Bazar local eats (4 km)", "KGP Station platform food plaza"],
      transitTip: "Kharagpur is a massive 2,100-acre campus — bring comfy shoes and grab a shared auto from KGP Junction to Puri Gate (~15 min, ₹15–₹25).",
      avgBudget: { transport: 1400, stayPerNight: 500, nights: 3, foodPerDay: 280, days: 4, passFee: 400 },
      places: [
        { name: "Hijli Shaheed Bhavan", vibe: "Freedom struggle museum", tip: "Inside campus — quiet historical stop." },
        { name: "2.2 km Campus Loop & Lake", vibe: "Classic evening cycling/walk", tip: "Best around sunset when campus lights glow." },
        { name: "Chandrakona / Kalaikunda route", vibe: "Rural Bengal greenery", tip: "Half-day group trip if staying extra day." },
        { name: "Kolkata (Victoria / Park St)", vibe: "City food & heritage hub", tip: "Express train from KGP to Howrah takes ~2 hrs." }
      ]
    },
    guwahati: {
      cityName: "Guwahati",
      instituteLabel: "IIT Guwahati · North Guwahati",
      stationCode: "GHY",
      stationName: "Guwahati Railway Station",
      airportCode: "GAU",
      airportName: "Lokpriya Gopinath Bordoloi Intl.",
      lat: 26.144,
      lon: 91.736,
      busSlug: "guwahati",
      stayNotes:
        "Alcheringa & Techniche allocate dedicated hostel rooms on campus — far more convenient than commuting from South Guwahati across the Brahmaputra late at night.",
      stayAreas: ["On-campus Hostel Accommodation", "Amingaon (North bank)", "Panbazar / Paltan Bazar (city)", "Fancy Bazar budget hotels"],
      stayRange: "₹450–₹1,250 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Guwahati+Panbazar+budget+hotels",
      foodCanteens: ["Food Court (Academic Complex)", "Kameng / Barak / Umiam Canteens", "Lohit & Brahmaputra Night Tea"],
      foodZones: ["Khoka Market (legendary student hub)", "Panbazar Assamese thali joints", "Uzan Bazar riverside cafes", "GS Road food plazas"],
      transitTip: "Official IITG green shuttle buses run between Panbazar and campus hourly (~40–50 min), or take the scenic Brahmaputra ferry + auto!",
      avgBudget: { transport: 2600, stayPerNight: 600, nights: 3, foodPerDay: 350, days: 4, passFee: 0 },
      places: [
        { name: "Brahmaputra Ferry & Umananda", vibe: "River crossing & temple island", tip: "Board from Kachari Ghat near Panbazar." },
        { name: "Kamakhya Temple Hill", vibe: "Panoramic city viewpoint", tip: "40 min south across Saraighat Bridge; go early." },
        { name: "IITG Serpentine Lake", vibe: "Lush misty hills", tip: "Inside campus — unforgettable sunrise walk." },
        { name: "Shillong Day Trip", vibe: "Pine hills & cafes", tip: "3 hrs by shared sumo — epic post-fest detour." }
      ]
    },
    goa: {
      cityName: "Goa",
      instituteLabel: "BITS Goa · Zuarinagar",
      stationCode: "VSG",
      stationName: "Vasco da Gama / Madgaon (MAO)",
      airportCode: "GOI",
      airportName: "Dabolim Airport (10 min away!)",
      lat: 15.391,
      lon: 73.878,
      busSlug: "goa",
      stayNotes:
        "During Waves and Quark, on-campus hostel passes save serious cash compared to peak coastal resorts. Backup budget hostels sit in Vasco da Gama, Bogmalo, and Colva.",
      stayAreas: ["On-campus BITS Hostel Pass", "Vasco da Gama town lodges", "Bogmalo backpacker hostels", "Colva / Benaulim (South Goa)"],
      stayRange: "₹650–₹1,800 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Vasco+da+Gama+Bogmalo+Goa+hostels",
      foodCanteens: ["ANC (All Night Canteen)", "FoodKing & C'Not stalls", "SubSpot & Ice n Spice"],
      foodZones: ["Zuarinagar roadside eateries", "Vasco fish thali joints", "Bogmalo Beach shacks", "Margao cafe belt"],
      transitTip: "BITS Goa is literally 10 min from Dabolim Airport (GOI) and 15 min from Vasco station. Renting a scooter with a valid license splits cheaply among friends.",
      avgBudget: { transport: 2100, stayPerNight: 950, nights: 3, foodPerDay: 500, days: 4, passFee: 900 },
      places: [
        { name: "Bogmalo Beach", vibe: "Quiet cove sunset", tip: "10–12 min cab/scooter west of campus." },
        { name: "Dona Paula & Miramar", vibe: "Cliff views & sea breeze", tip: "35 min north toward Panjim." },
        { name: "Fontainhas, Panjim", vibe: "Latin Quarter pastel streets", tip: "40 min away; amazing coffee & architecture." },
        { name: "Colva & Benaulim Beaches", vibe: "Long South Goa white sand", tip: "30–35 min south via NH66." }
      ]
    },
    bengaluru: {
      cityName: "Bengaluru",
      instituteLabel: "IISc Bengaluru · Malleswaram",
      stationCode: "SBC",
      stationName: "KSR Bengaluru City Junction",
      airportCode: "BLR",
      airportName: "Kempegowda International Airport",
      lat: 12.971,
      lon: 77.594,
      busSlug: "bengaluru",
      stayNotes:
        "Mathikere, Yeshwanthpur, and Malleswaram sit adjacent to IISc with plenty of student-priced PGs, backpacker dorms, and clean budget hotels.",
      stayAreas: ["Mathikere (closest student area)", "Yeshwanthpur Metro Hub", "Malleswaram West", "Sadashivanagar / RT Nagar"],
      stayRange: "₹600–₹1,500 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Mathikere+Malleswaram+Bengaluru+hostels",
      foodCanteens: ["Prakruthi & Nesara (Campus)", "Sarvam & Kabini Canteens", "Tea stalls near Main Bldg"],
      foodZones: ["CTR Malleswaram (iconic dosa)", "Veena Stores idli/vada", "Ramaiah Rd (New BEL Rd) cafes", "Yeshwanthpur Udupi darshinis"],
      transitTip: "Skip peak-hour cabs! Take Green Line Metro to Yeshwanthpur or Sandal Soap Factory and walk/auto 8 min to IISc.",
      avgBudget: { transport: 1900, stayPerNight: 850, nights: 3, foodPerDay: 420, days: 4, passFee: 0 },
      places: [
        { name: "Sankey Tank Park", vibe: "Peaceful morning lake loop", tip: "10 min walk from IISc Malleswaram edge." },
        { name: "CTR & 8th Cross Malleswaram", vibe: "Heritage filter coffee & dosa", tip: "10 min auto — beat the Sunday queue early." },
        { name: "Cubbon Park & Church Street", vibe: "Bookstores, trees & indie cafes", tip: "25 min via Green/Purple Metro to MG Road." },
        { name: "Vidhana Soudha Evening View", vibe: "Lit granite landmark", tip: "Pairs cleanly with Cubbon Park sunset." }
      ]
    },
    kanpur: {
      cityName: "Kanpur",
      instituteLabel: "IIT Kanpur · Kalyanpur",
      stationCode: "CNB",
      stationName: "Kanpur Central",
      airportCode: "KNU",
      airportName: "Kanpur Chakeri / Lucknow (LKO)",
      lat: 26.512,
      lon: 80.232,
      busSlug: "kanpur",
      stayNotes:
        "Antaragni & Techkriti host contingent accommodations directly inside IITK halls. Kalyanpur and Kakadeo offer clean budget backups along GT Road.",
      stayAreas: ["On-campus Hall Accommodation", "Kalyanpur Metro Belt", "Kakadeo student hub", "Swaroop Nagar (quieter)"],
      stayRange: "₹450–₹1,100 / night",
      staySearchUrl: "https://www.booking.com/searchresults.html?ss=Kalyanpur+Kanpur+budget+hotels",
      foodCanteens: ["Hall Canteens (open till 2 AM)", "CCD / MT / Mama Mio", "Campus Food Plaza"],
      foodZones: ["IIT Gate Market chaat & rolls", "Kalyanpur crossings", "Swaroop Nagar cafes", "Naveen Market street eats"],
      transitTip: "Kanpur Metro connects IIT Kanpur Gate straight into the city center quickly and cheaply; shared autos run constantly to CNB.",
      avgBudget: { transport: 1200, stayPerNight: 550, nights: 3, foodPerDay: 280, days: 4, passFee: 450 },
      places: [
        { name: "IITK Flight Lab & Campus", vibe: "Quiet tree-lined campus", tip: "Explore OAT, PK Kelkar Library, and airstrip view." },
        { name: "Bithoor Ghats", vibe: "Historic riverside calm", tip: "25–30 min auto north along the Ganga." },
        { name: "Motijheel Park", vibe: "Evening lake promenade", tip: "20 min via Kanpur Metro." },
        { name: "JK Temple", vibe: "White marble serenity", tip: "Great morning stop before heading to CNB station." }
      ]
    }
  },

  /* ========================================================================
     5. ORIGIN CITIES — "Cheapest Route Finder" (GPS + Haversine)
     ======================================================================== */
  originCities: [
    { key: "bengaluru", name: "Bengaluru", state: "Karnataka", lat: 12.9716, lon: 77.5946, stationCode: "SBC", airportCode: "BLR", busSlug: "bangalore" },
    { key: "delhi", name: "New Delhi", state: "Delhi NCR", lat: 28.6139, lon: 77.209, stationCode: "NDLS", airportCode: "DEL", busSlug: "delhi" },
    { key: "mumbai", name: "Mumbai", state: "Maharashtra", lat: 19.076, lon: 72.8777, stationCode: "CSTM", airportCode: "BOM", busSlug: "mumbai" },
    { key: "kolkata", name: "Kolkata", state: "West Bengal", lat: 22.5726, lon: 88.3639, stationCode: "HWH", airportCode: "CCU", busSlug: "kolkata" },
    { key: "hyderabad", name: "Hyderabad", state: "Telangana", lat: 17.385, lon: 78.4867, stationCode: "SC", airportCode: "HYD", busSlug: "hyderabad" },
    { key: "chennai", name: "Chennai", state: "Tamil Nadu", lat: 13.0827, lon: 80.2707, stationCode: "MAS", airportCode: "MAA", busSlug: "chennai" },
    { key: "patna", name: "Patna", state: "Bihar", lat: 25.5941, lon: 85.1376, stationCode: "PNBE", airportCode: "PAT", busSlug: "patna" },
    { key: "lucknow", name: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lon: 80.9462, stationCode: "LKO", airportCode: "LKO", busSlug: "lucknow" },
    { key: "pune", name: "Pune", state: "Maharashtra", lat: 18.5204, lon: 73.8567, stationCode: "PUNE", airportCode: "PNQ", busSlug: "pune" },
    { key: "jaipur", name: "Jaipur", state: "Rajasthan", lat: 26.9124, lon: 75.7873, stationCode: "JP", airportCode: "JAI", busSlug: "jaipur" },
    { key: "ahmedabad", name: "Ahmedabad", state: "Gujarat", lat: 23.0225, lon: 72.5714, stationCode: "ADI", airportCode: "AMD", busSlug: "ahmedabad" },
    { key: "guwahati", name: "Guwahati", state: "Assam", lat: 26.1445, lon: 91.7362, stationCode: "GHY", airportCode: "GAU", busSlug: "guwahati" }
  ],

  /* ========================================================================
     6. UPCOMING HACKATHONS HUB
     ======================================================================== */
  hackathons: [
    {
      id: "hack-winter-sprint-27",
      title: "WinterBuild AI Sprint 2027",
      organizer: "Open Builders Coalition",
      mode: "Online",
      location: "Global · Discord + Dev Portal",
      tracks: ["Agentic AI", "Developer Tools", "Open Source"],
      teamSize: "1–4 members",
      prizePoolValue: 400000,
      prizePool: "₹4,00,000",
      registrationDeadline: "2026-12-30T23:59:00+05:30",
      eventStart: "2027-01-02T10:00:00+05:30",
      eventEnd: "2027-01-04T18:00:00+05:30",
      eligibility: "All college undergrad & postgrad students",
      summary:
        "48-hour rapid build sprint focused on local-first AI workflows, developer productivity plugins, and open evaluation harnesses.",
      highlights: [
        "No prior ML research background required — ship a working tool",
        "Live office hours with staff engineers across India & Europe",
        "Fast-track interviews for top 5 finalist teams"
      ],
      officialUrl: "https://devfolio.co/"
    },
    {
      id: "hack-campus-grid-27",
      title: "GridPulse Smart Campus Hack",
      organizer: "IIT Madras Energy Cell (Sample)",
      mode: "Hybrid",
      location: "Chennai + Remote Prelims",
      tracks: ["Clean Energy", "IoT", "Civic Tech"],
      teamSize: "2–4 members",
      prizePoolValue: 650000,
      prizePool: "₹6,50,000",
      registrationDeadline: "2027-01-08T20:00:00+05:30",
      eventStart: "2027-01-16T09:00:00+05:30",
      eventEnd: "2027-01-17T20:00:00+05:30",
      eligibility: "Undergraduate & Master's teams (cross-college allowed)",
      summary:
        "Solve real campus sustainability challenges—energy load balancing, smart waste telemetry, micro-mobility scheduling, and water auditing.",
      highlights: [
        "Datasets modeled on real academic campus consumption profiles",
        "Hardware grant stipends for shortlisted finalist teams",
        "Travel reimbursement available for outstation finalists"
      ],
      officialUrl: "https://unstop.com/"
    },
    {
      id: "hack-indiehacks-27",
      title: "ByteCraft National Hackathon",
      organizer: "Deccan Engineering Collective",
      mode: "In-Person",
      location: "Bengaluru, Karnataka",
      tracks: ["FinTech", "Cybersecurity", "Edge Computing"],
      teamSize: "2–4 members",
      prizePoolValue: 1000000,
      prizePool: "₹10,00,000",
      registrationDeadline: "2027-01-18T23:59:00+05:30",
      eventStart: "2027-01-30T09:00:00+05:30",
      eventEnd: "2027-01-31T21:00:00+05:30",
      eligibility: "Students enrolled in accredited universities",
      summary:
        "High-intensity 36-hour onsite buildathon uniting campus security researchers, embedded systems hackers, and fintech product designers.",
      highlights: [
        "Midnight hardware lab, meals, and nap zones included",
        "Live red-team/blue-team security scoring arena",
        "Direct founder pitching slot for top 8 finalists"
      ],
      officialUrl: "https://devfolio.co/"
    },
    {
      id: "hack-rust-go-27",
      title: "ZeroLatency Systems Jam",
      organizer: "Systems Craft India",
      mode: "Online",
      location: "Remote · GitHub Submissions",
      tracks: ["Rust", "Go", "Databases", "Networking"],
      teamSize: "1–3 members",
      prizePoolValue: 300000,
      prizePool: "₹3,00,000",
      registrationDeadline: "2027-01-29T23:59:00+05:30",
      eventStart: "2027-02-05T18:00:00+05:30",
      eventEnd: "2027-02-07T22:00:00+05:30",
      eligibility: "Open to students worldwide",
      summary:
        "Build tiny databases, KV stores, WASM runtimes, packet visualizers, or high-throughput schedulers with benchmark-driven judging.",
      highlights: [
        "Judged strictly on reproducible benchmarks & architecture clarity",
        "Automated benchmark harness provided at kickoff",
        "Detailed code reviews from systems maintainers"
      ],
      officialUrl: "https://devpost.com/"
    },
    {
      id: "hack-health-ai-27",
      title: "MedLens Accessibility Buildathon",
      organizer: "CivicHealth Labs",
      mode: "Hybrid",
      location: "Hyderabad + Virtual Track",
      tracks: ["Healthcare", "Assistive Tech", "Computer Vision"],
      teamSize: "2–5 members",
      prizePoolValue: 750000,
      prizePool: "₹7,50,000",
      registrationDeadline: "2027-02-12T23:59:00+05:30",
      eventStart: "2027-02-20T09:30:00+05:30",
      eventEnd: "2027-02-21T19:00:00+05:30",
      eligibility: "Students across CS, design, biotech, and medicine",
      summary:
        "Design accessible diagnostic companions, regional-language triage interfaces, and assistive vision tools for low-connectivity clinics.",
      highlights: [
        "Interdisciplinary team bonus for pairing CS + medical/design students",
        "Clinical mentors reviewing usability and privacy compliance",
        "Pilot deployment funding for winning prototypes"
      ],
      officialUrl: "https://unstop.com/"
    },
    {
      id: "hack-design-dev-27",
      title: "Pixel & Protocol Product Hack",
      organizer: "NorthStar Design Society",
      mode: "In-Person",
      location: "New Delhi · NCR",
      tracks: ["Design Systems", "Frontend", "EdTech"],
      teamSize: "2–4 members",
      prizePoolValue: 500000,
      prizePool: "₹5,00,000",
      registrationDeadline: "2027-02-24T23:59:00+05:30",
      eventStart: "2027-03-06T09:00:00+05:30",
      eventEnd: "2027-03-07T18:00:00+05:30",
      eligibility: "All university students (designers welcome)",
      summary:
        "Craft-first hackathon rewarding extraordinary typography, accessibility, offline resilience, and joyful student-facing web software.",
      highlights: [
        "Dedicated scoring rubric for UX craft and accessibility",
        "Portfolio review clinic with product designers",
        "All-inclusive workspace and coffee bar across 30 hours"
      ],
      officialUrl: "https://devfolio.co/"
    },
    {
      id: "hack-climate-data-27",
      title: "EarthSignal Open Data Challenge",
      organizer: "GeoCompute Commons",
      mode: "Online",
      location: "Global · Remote",
      tracks: ["Climate Tech", "Geospatial", "Data Visualization"],
      teamSize: "1–4 members",
      prizePoolValue: 450000,
      prizePool: "₹4,50,000",
      registrationDeadline: "2027-03-08T23:59:00+05:30",
      eventStart: "2027-03-14T10:00:00+05:30",
      eventEnd: "2027-03-21T18:00:00+05:30",
      eligibility: "Open to undergrad, master's, and PhD students",
      summary:
        "Week-long data science hackathon turning satellite imagery, monsoon grids, and air-quality logs into actionable urban dashboards.",
      highlights: [
        "Open-license climate datasets pre-cleaned in Parquet format",
        "Emphasis on interpretable maps and reproducible notebooks",
        "Winning visualizations featured in annual student climate report"
      ],
      officialUrl: "https://kaggle.com/competitions"
    },
    {
      id: "hack-robotics-autonomy-27",
      title: "RoboForge Campus Arena",
      organizer: "Western Robotics Consortium",
      mode: "In-Person",
      location: "Pune, Maharashtra",
      tracks: ["Robotics", "ROS 2", "Embedded AI"],
      teamSize: "3–5 members",
      prizePoolValue: 850000,
      prizePool: "₹8,50,000",
      registrationDeadline: "2027-03-20T23:59:00+05:30",
      eventStart: "2027-04-02T09:00:00+05:30",
      eventEnd: "2027-04-04T19:00:00+05:30",
      eligibility: "Student robotics clubs & independent squads",
      summary:
        "Autonomous rover navigation, warehouse pick-and-place, and edge vision inference trials evaluated on physical indoor obstacle arenas.",
      highlights: [
        "Simulation starter kit released 3 weeks prior to arena day",
        "Soldering stations, LiDAR loaners, and power benches on site",
        "Industry scouting from autonomous mobility startups"
      ],
      officialUrl: "https://unstop.com/"
    }
  ],

  /* ========================================================================
     7. STUDENT NEWS FEED
     ======================================================================== */
  news: [
    {
      id: "news-summer-intern-windows",
      title: "2027 Summer Engineering Internships: Early Rolling Windows Open",
      topic: "Internships",
      date: "2026-12-22",
      readTime: "4 min read",
      source: "Careers Desk",
      summary:
        "Multiple product, semiconductor, and cloud infrastructure teams have opened early rolling applications for second- and third-year undergraduates.",
      body: [
        "Across major software, hardware, and quantitative engineering teams, summer 2027 campus internship windows are shifting noticeably earlier compared to previous cycles. Several employers now prioritize rolling assessments completed during late December and January before finalizing headcount.",
        "Recruiters reviewing sophomore and junior resumes report that concise, deployed project links—especially repositories with clear benchmarks, tests, and architecture READMEs—stand out far more than generic tutorial clones.",
        "If you plan to apply during the holiday break, polish a single-page PDF resume, validate every project demo link, and block out focused time for timed data-structures and debugging assessments."
      ],
      takeaways: [
        "Keep resumes to one page with measurable impact bullets",
        "Prepare fundamentals in DSA, OS, SQL, and Git workflows",
        "Track rolling application IDs and referral dates locally"
      ],
      officialUrl: "https://careers.google.com/"
    },
    {
      id: "news-oss-fellowships",
      title: "Open-Source Summer Stipend Programs: Pre-Proposal Playbook",
      topic: "Open Source",
      date: "2026-12-20",
      readTime: "5 min read",
      source: "OSS Digest",
      summary:
        "Mentors from major open-source foundations share what separates accepted student proposals from last-minute submissions before spring deadlines.",
      body: [
        "Getting selected for paid open-source fellowships rarely begins the week the application portal opens. Maintainers overwhelmingly prefer contributors who have already spent 3–6 weeks reading issue trackers, reproducing bugs, and submitting small, well-scoped pull requests.",
        "Strong proposals break the 10–12 week timeline into realistic weekly milestones, explicitly name test strategies, and discuss edge cases or failure modes before writing a line of production code.",
        "Start by shortlisting 2–3 organizations whose stack matches your curiosity—whether Python tooling, Rust compilers, documentation systems, or web accessibility—and join their public contributor channels thoughtfully."
      ],
      takeaways: [
        "Target 'good first issue' bugs with clean, minimal PR diffs",
        "Communicate blockers early in public issue threads",
        "Include concrete testing and documentation milestones in proposals"
      ],
      officialUrl: "https://summerofcode.withgoogle.com/"
    },
    {
      id: "news-merit-scholarships",
      title: "National Merit & Research Scholarships Checklist for 2027",
      topic: "Scholarships",
      date: "2026-12-18",
      readTime: "3 min read",
      source: "Grants Bulletin",
      summary:
        "A consolidated calendar reminder covering undergraduate merit-cum-means grants, women-in-tech awards, and semester-exchange travel fellowships.",
      body: [
        "Many eligible students miss out on significant tuition waivers and conference travel grants simply because recommendation letters and income/bonafide certificates take longer than expected to assemble during semester transitions.",
        "Start collecting digital copies of verified transcripts, faculty endorsement contacts, and a reusable 300-word statement of purpose before January deadlines tighten.",
        "Always cross-verify eligibility clauses—such as minimum CGPA thresholds, active backlog policies, and renewal requirements—directly on the sponsoring body's official portal."
      ],
      takeaways: [
        "Request faculty recommendation letters at least 2–3 weeks early",
        "Keep a clean folder of scanned transcripts and ID proofs",
        "Verify whether renewal requires an annual CGPA review"
      ],
      officialUrl: "https://scholarships.gov.in/"
    },
    {
      id: "news-gate-prep-final",
      title: "GATE & Postgraduate Admissions: Final 6-Week Revision Strategy",
      topic: "Exams & Admissions",
      date: "2026-12-17",
      readTime: "6 min read",
      source: "Exam Radar",
      summary:
        "Top scorers recommend shifting from passive video lectures to timed full-length mock analysis, error logs, and high-weightage formula sheets.",
      body: [
        "With postgraduate entrance examinations approaching in early 2027, the highest-return hours come from structured mock tests paired with honest post-test analysis rather than attempting to start unfamiliar reference textbooks from scratch.",
        "Create a two-column error notebook distinguishing conceptual gaps from silly arithmetic or misread-question mistakes. Re-solve flagged NAT (numerical answer type) questions twice without looking at the key.",
        "Protect sleep consistency in the final fortnight and simulate actual exam-slot timings during mocks so peak focus lines up with test day."
      ],
      takeaways: [
        "Spend 1.5x more time reviewing each mock than writing it",
        "Prioritize past 12 years of official question papers",
        "Practice virtual calculator shortcuts to save valuable minutes"
      ],
      officialUrl: "https://gate2027.iitk.ac.in/"
    },
    {
      id: "news-local-ai-labs",
      title: "Universities Expand On-Campus GPU Clusters for Student Research",
      topic: "Campus Tech",
      date: "2026-12-15",
      readTime: "4 min read",
      source: "Campus Tech",
      summary:
        "Several engineering campuses are introducing shared compute quotas so undergraduates can run reproducible small-model benchmarks without cloud bills.",
      body: [
        "Instead of relying exclusively on costly commercial APIs, student AI clubs and departmental labs are gaining scheduled access to shared multi-GPU workstations for coursework, evaluation harnesses, and capstone projects.",
        "Faculty advisors emphasize disciplined experiment tracking: logging random seeds, quantized memory footprints, and token-throughput numbers alongside accuracy scores.",
        "Even students working on laptops can practice 80% of the engineering workflow—dataset cleaning, prompt evaluation, and synthetic unit tests—before scheduling final runs on campus nodes."
      ],
      takeaways: [
        "Check your department's compute-grant request form early in the term",
        "Master Slurm job scripts and quantized local model serving",
        "Benchmark small baselines before scaling parameter counts"
      ],
      officialUrl: "https://huggingface.co/learn"
    },
    {
      id: "news-research-intern-portals",
      title: "Undergraduate Research Internships: Cold Emailing Faculty Effectively",
      topic: "Internships",
      date: "2026-12-12",
      readTime: "4 min read",
      source: "Careers Desk",
      summary:
        "How to write crisp, 150-word research outreach notes that reference a lab's actual papers and clearly state your available dates.",
      body: [
        "Faculty inboxes receive hundreds of generic summer-internship requests every semester. The messages that earn replies almost always stay under 160 words, reference one specific paper or dataset from the lab, and propose a concrete way the student can contribute.",
        "Attach a lightweight CV or link directly to a clean GitHub portfolio showing relevant coursework, simulations, or lab replications. Avoid large zip attachments or vague subject lines.",
        "Track sent outreach politely and send at most one concise follow-up after 10–14 days if the term window is still open."
      ],
      takeaways: [
        "Use a clear subject line mentioning role, term, and topic",
        "Reference one recent lab paper—no flattery filler",
        "State exact availability dates and core technical skills upfront"
      ],
      officialUrl: "https://arxiv.org/"
    },
    {
      id: "news-wasm-edge-clubs",
      title: "Why Campus Web Clubs Are Adopting Zero-Backend & Static Architectures",
      topic: "Campus Tech",
      date: "2026-12-10",
      readTime: "5 min read",
      source: "Campus Tech",
      summary:
        "From offline-first exam planners to in-browser PDF tools, student maintainers favor static sites that cost nothing to host and survive fest traffic spikes.",
      body: [
        "Every college festival season exposes the same engineering lesson: dynamic club portals hosted on tiny free-tier servers often crash right when registration peaks. Static HTML/JS apps paired with localStorage sidestep that failure mode completely.",
        "Students building campus utilities report dramatically lower maintenance burden across graduating batches because static files can live on Netlify Drop or GitHub Pages indefinitely with zero database migrations.",
        "Zero-backend apps also encourage privacy by default—bookmarks, checklists, and budgets remain strictly on the student's own device."
      ],
      takeaways: [
        "Static sites survive viral fest-day traffic at zero hosting cost",
        "LocalStorage & IndexedDB enable instant offline persistence",
        "Handover between student club batches becomes trivial"
      ],
      officialUrl: "https://app.netlify.com/drop"
    },
    {
      id: "news-gre-ielts-timelines",
      title: "Fall 2028 Abroad Planning: Early Timeline for Sophomores & Juniors",
      topic: "Exams & Admissions",
      date: "2026-12-08",
      readTime: "5 min read",
      source: "Exam Radar",
      summary:
        "Spacing out standardized tests, lab projects, and transcript requests over 18 months avoids crunch-time burnout during final-year placements.",
      body: [
        "Students considering international master's or direct-PhD programs frequently compress language exams, GRE attempts, research papers, and SOP drafts into a single chaotic autumn semester.",
        "Working backward 18 months lets you lock down standardized scores by spring of junior year, use the following summer for a focused research or industry internship, and iterate calmly on statements of purpose before November–December deadlines.",
        "Keep an updated spreadsheet of program prerequisites, fee-waiver windows, and faculty advisors whose research aligns with your portfolio."
      ],
      takeaways: [
        "Separate test preparation from placement interview season",
        "Aim for 2–3 strong recommenders who know your actual work",
        "Watch early-round scholarship deadlines that precede regular dates"
      ],
      officialUrl: "https://www.ets.org/gre.html"
    },
    {
      id: "news-hardware-grants",
      title: "Student Hardware & Robotics Micro-Grants Open for Spring Prototypes",
      topic: "Scholarships",
      date: "2026-12-05",
      readTime: "3 min read",
      source: "Grants Bulletin",
      summary:
        "Maker foundations are offering small component grants (₹15k–₹50k) for open-source PCB, sensor, and assistive hardware builds documented in public.",
      body: [
        "Hardware projects rarely fit inside hackathon weekend budgets, which is why micro-grant programs focused on bill-of-materials funding have become a vital launchpad for undergraduate maker teams.",
        "Evaluators generally look for a clean block diagram, a realistic BOM table, safety considerations, and a commitment to publishing schematics and firmware openly.",
        "Even unsuccessful proposals gain valuable feedback from volunteer engineers who review hundreds of student designs each year."
      ],
      takeaways: [
        "Prepare a clear BOM with unit pricing and sourcing links",
        "Document progress weekly with photos, logs, and schematics",
        "Prioritize open hardware licenses to maximize community impact"
      ],
      officialUrl: "https://hackaday.io/"
    },
    {
      id: "news-docathon-oss",
      title: "Documentation Sprints: An Underrated First Open-Source Contribution",
      topic: "Open Source",
      date: "2026-12-02",
      readTime: "3 min read",
      source: "OSS Digest",
      summary:
        "Fixing ambiguous setup steps, adding runnable examples, and improving accessibility copy builds reliable maintainer rapport fast.",
      body: [
        "New contributors often overlook documentation issues assuming they carry less weight than core compiler or backend patches. In reality, maintainers spend hours troubleshooting user setup failures caused by outdated guides.",
        "A crisp pull request that updates a broken quickstart, clarifies an error message, or adds keyboard-accessible code samples demonstrates empathy for users and strong technical writing—two traits prized in every engineering internship.",
        "Pair documentation fixes with verifying the steps cleanly on a fresh environment so your review cycle finishes fast."
      ],
      takeaways: [
        "Test every quickstart command yourself before opening a PR",
        "Flag broken links, version mismatches, and missing prerequisites",
        "Clear technical writing directly helps internship interviews"
      ],
      officialUrl: "https://opensource.guide/"
    }
  ]
};

/**
 * Enrich all event/program entries with:
 *   - difficulty: "Beginner / 1st-Year" | "Intermediate" | "Advanced"
 *   - noCodingRequired: boolean
 *   - platform: "Unstop" | "Devfolio" | "Devpost" | "Luma" | "Commudle" | "Official Portal"
 */
(function enrichCampusData() {
  const D = window.CAMPUS_DATA;
  if (!D) return;

  function inferPlatform(url) {
    const u = String(url || "").toLowerCase();
    if (u.includes("unstop")) return "Unstop";
    if (u.includes("devfolio")) return "Devfolio";
    if (u.includes("devpost")) return "Devpost";
    if (u.includes("lu.ma") || u.includes("luma")) return "Luma";
    if (u.includes("commudle")) return "Commudle";
    return "Official Portal";
  }

  function applyDefaults(list, defaultsFn) {
    if (!Array.isArray(list)) return;
    list.forEach(function (item) {
      const def = defaultsFn(item);
      if (!item.difficulty) item.difficulty = def.difficulty;
      if (typeof item.noCodingRequired !== "boolean") item.noCodingRequired = def.noCodingRequired;
      if (!item.platform) item.platform = def.platform;
    });
  }

  applyDefaults(D.fests, function (f) {
    const isNonCoding = f.type === "Cultural" || f.type === "Management";
    return {
      difficulty: f.eligibility === "1st-year" ? "Beginner / 1st-Year" : "Intermediate",
      noCodingRequired: isNonCoding,
      platform: inferPlatform(f.registerUrl)
    };
  });

  applyDefaults(D.corporate, function (c) {
    return {
      difficulty: c.eligibility === "1st-year" ? "Beginner / 1st-Year" : "Intermediate",
      noCodingRequired: c.id === "corp-ms-imagine-cup" || c.id === "corp-google-gsoc-sol",
      platform: inferPlatform(c.registerUrl)
    };
  });

  applyDefaults(D.privateFests, function (p) {
    return {
      difficulty: p.eligibility === "1st-year" ? "Beginner / 1st-Year" : "Intermediate",
      noCodingRequired: p.type === "Cultural" || p.type === "Sports",
      platform: inferPlatform(p.registerUrl)
    };
  });

  applyDefaults(D.government, function (g) {
    return {
      difficulty: g.eligibility === "1st-year" ? "Beginner / 1st-Year" : "Intermediate",
      noCodingRequired: g.id === "gov-mygov-innovate" || g.id === "gov-niti-aim",
      platform: inferPlatform(g.portalUrl)
    };
  });

  applyDefaults(D.fellowships, function (f) {
    return {
      difficulty: f.eligibility === "1st-year" ? "Beginner / 1st-Year" : "Intermediate",
      noCodingRequired: f.type === "Scholarship",
      platform: inferPlatform(f.portalUrl)
    };
  });

  applyDefaults(D.hackathons, function (h) {
    return {
      difficulty: h.id === "hack-rust-go-27" || h.id === "hack-robotics-autonomy-27" ? "Advanced" : "Intermediate",
      noCodingRequired: false,
      platform: inferPlatform(h.officialUrl)
    };
  });

  // Tactical Hologram Command Center metadata (backward-compatible)
  D.defaultOriginCity = D.defaultOriginCity || "bengaluru";
  const allSections = [
    ["fests", D.fests],
    ["corporate", D.corporate],
    ["privateFests", D.privateFests],
    ["government", D.government],
    ["fellowships", D.fellowships],
    ["hackathons", D.hackathons]
  ];
  allSections.forEach(function (pair) {
    const list = pair[1];
    if (!Array.isArray(list)) return;
    list.forEach(function (item) {
      if (!item.deadlineDate) item.deadlineDate = item.deadline || item.registrationDeadline || null;
      if (!item.eligibilityTag) {
        item.eligibilityTag = item.eligibility === "1st-year" ? "1st-Year Friendly" : "All Semesters";
      }
      if (!item.certTrack) {
        item.certTrack = item.type === "Hiring Exam" || item.type === "Fellowship" ? "Career / Cert" : "Competition";
      }
      if (!item.venueZones) {
        item.venueZones = ["Main Arena", "Registration Desk", "Hack / Lounge Zone"];
      }
      if (!item.elevationLayers) {
        item.elevationLayers = ["Ground: Check-in & Expo", "Level 1: Main Stage", "Level 2: Labs & Quiet Pods"];
      }
      if (!item.routeEstimates) {
        item.routeEstimates = {
          defaultOrigin: D.defaultOriginCity,
          cityKey: item.cityKey || "bengaluru"
        };
      }
    });
  });
})();
