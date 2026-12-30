import {
  FaBone,
  FaBrain,
  FaCalendarCheck,
  FaComments,
  FaEye,
  FaFlask,
  FaHeartPulse,
  FaHospital,
  FaHouse,
  FaMicroscope,
  FaPills,
  FaStethoscope,
  FaTooth,
  FaUserDoctor,
  FaVideo,
} from "react-icons/fa6";

export const services = [
  {
    title: "Appointments",
    description: "Find a clinician and choose a time that works for you.",
    Icon: FaCalendarCheck,
  },
  {
    title: "Virtual visits",
    description: "Talk with a care professional from wherever you are.",
    Icon: FaVideo,
  },
  {
    title: "Clinics & hospitals",
    description: "Explore trusted teams and facilities close to home.",
    Icon: FaHospital,
  },
  {
    title: "Everyday health",
    description: "Get support for checkups, questions, and ongoing care.",
    Icon: FaHeartPulse,
  },
  {
    title: "Lab testing",
    description: "Understand common tests and what to do next.",
    Icon: FaFlask,
  },
  {
    title: "Home support",
    description: "Bring practical health support into your routine.",
    Icon: FaHouse,
  },
  {
    title: "Medicine guidance",
    description: "Keep treatment conversations clear and personal.",
    Icon: FaPills,
  },
];

export const locations = ["Downtown", "Northside", "West End"];

export const specialities = [
  {
    title: "Cardiology",
    detail: "Heart & circulation",
    Icon: FaHeartPulse,
    image:
      "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=720&q=85",
  },
  {
    title: "Dentistry",
    detail: "Oral health",
    Icon: FaTooth,
    image:
      "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=720&q=85",
  },
  {
    title: "Neurology",
    detail: "Brain & nerves",
    Icon: FaBrain,
    image:
      "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=720&q=85",
  },
  {
    title: "Orthopedics",
    detail: "Bones & movement",
    Icon: FaBone,
    image:
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=720&q=85",
  },
  {
    title: "Diagnostics",
    detail: "Lab & imaging",
    Icon: FaMicroscope,
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=720&q=85",
  },
  {
    title: "Eye care",
    detail: "Vision & wellness",
    Icon: FaEye,
    image:
      "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?auto=format&fit=crop&w=720&q=85",
  },
  {
    title: "Primary care",
    detail: "Your first point of care",
    Icon: FaStethoscope,
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=720&q=85",
  },
  {
    title: "Urology",
    detail: "Personal, expert support",
    Icon: FaUserDoctor,
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=720&q=85",
  },
];

export const doctors = [
  {
    id: "elena-morris",
    name: "Dr. Elena Morris",
    specialty: "Cardiology",
    experience: "12 years in practice",
    location: "Downtown",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "marcus-chen",
    name: "Dr. Marcus Chen",
    specialty: "Neurology",
    experience: "9 years in practice",
    location: "Northside",
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "sophia-patel",
    name: "Dr. Sophia Patel",
    specialty: "Dentistry",
    experience: "11 years in practice",
    location: "West End",
    image:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "james-walker",
    name: "Dr. James Walker",
    specialty: "Orthopedics",
    experience: "15 years in practice",
    location: "Downtown",
    image:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=85",
  },
];

export const benefits = [
  {
    title: "Care that starts with listening",
    description: "Find options shaped around your questions and priorities.",
    Icon: FaComments,
  },
  {
    title: "Clinicians you can learn about",
    description: "Compare experience, specialty, and clinic location.",
    Icon: FaUserDoctor,
  },
  {
    title: "A simpler way to get started",
    description: "Move from searching to booking without unnecessary steps.",
    Icon: FaCalendarCheck,
  },
  {
    title: "Support beyond the first visit",
    description:
      "Clear follow-up information helps you understand what comes next.",
    Icon: FaHeartPulse,
  },
];

export const steps = [
  {
    number: "01",
    title: "Tell us what you need",
    description: "Search by specialty, clinician, or location.",
    Icon: FaStethoscope,
  },
  {
    number: "02",
    title: "Explore your options",
    description: "Review profiles and find the right fit.",
    Icon: FaUserDoctor,
  },
  {
    number: "03",
    title: "Choose a time",
    description: "Select an appointment that fits your day.",
    Icon: FaCalendarCheck,
  },
  {
    number: "04",
    title: "Meet your care team",
    description: "Start a conversation and plan the next step.",
    Icon: FaHeartPulse,
  },
];

export const testimonials = [
  {
    name: "Olivia Bennett",
    detail: "Hospital patient",
    quote:
      "I finally felt like I had time to ask all of my questions. The whole experience was calm, clear, and genuinely personal.",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=85",
  },
  {
    name: "Noah Williams",
    detail: "Hospital patient",
    quote:
      "Comparing my options made it easier to find someone who understood what I was looking for.",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=85",
  },
  {
    name: "Amara Johnson",
    detail: "Hospital patient",
    quote:
      "The follow-up details gave me confidence about what to do after my visit.",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=85",
  },
];

export const statistics = [
  {
    value: services.length,
    label: "Care services listed",
    Icon: FaCalendarCheck,
  },
  { value: specialities.length, label: "Speciality areas", Icon: FaHeartPulse },
  {
    value: doctors.length,
    label: "Doctor profiles",
    Icon: FaUserDoctor,
  },
  {
    value: locations.length,
    label: "Hospital locations",
    Icon: FaHospital,
  },
];

export const faqs = [
  {
    question: "How do I book an appointment?",
    answer:
      "Search for a doctor or speciality, review the available profile information, and submit an appointment request through the hospital website.",
  },
  {
    question: "Can I choose an in-person or virtual visit?",
    answer:
      "Visit types depend on the clinician. Review their profile for the available options before requesting an appointment.",
  },
  {
    question: "What should I bring to my first appointment?",
    answer:
      "Bring a photo ID, relevant medical records, a list of current medications, and any questions you would like to discuss.",
  },
  {
    question: "Can I change or cancel an appointment?",
    answer:
      "For changes to an appointment request, use the contact details provided by the hospital.",
  },
  {
    question: "Is my health information stored here?",
    answer:
      "Please use the hospital website only for the information and services currently made available. Do not submit emergency requests through online forms.",
  },
];

export const articles = [
  {
    category: "HEART HEALTH",
    date: "December 14, 2026",
    title: "Small habits that support your heart",
    description:
      "A few everyday routines can help you build a heart-friendly lifestyle over time.",
    more: "Start with small, sustainable choices: add movement you enjoy, make room for restful sleep, and ask your clinician which checks make sense for you.",
    image:
      "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=900&q=85",
  },
  {
    category: "PATIENT GUIDE",
    date: "December 06, 2026",
    title: "Make the most of your next doctor visit",
    description:
      "Simple ways to prepare questions and feel more confident during an appointment.",
    more: "Before your visit, write down your top questions and bring a current medication list. Sharing what has changed helps you focus the conversation.",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=85",
  },
  {
    category: "PREVENTIVE CARE",
    date: "November 29, 2026",
    title: "A friendly guide to routine screenings",
    description:
      "Learn how to talk with your clinician about screenings that may suit your needs.",
    more: "Screening recommendations can depend on age, health history, and other personal factors. Ask your clinician which tests are right for you.",
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=85",
  },
];
