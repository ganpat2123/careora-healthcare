
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export const LANGUAGE_STORAGE_KEY = "bundelkhand-language";

// Keep the user's selected language after page reload.
const getInitialLanguage = () => {
  try {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return savedLanguage === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
};

const en = {
  // Navbar
  "Home": "Home",
  "About Us": "About Us",
  "About": "About",
  "Services": "Services",
  "Care services": "Care services",
  "Find a clinician": "Find a clinician",
  "How it works": "How it works",
  "Specialities": "Specialities",
  "All specialities": "All specialities",
  "All Specialities": "All Specialities",
  "Care team": "Care team",
  "Request an appointment": "Request an appointment",
  "Doctors": "Doctors",
  "Health Resources": "Health Resources",
  "Health Notes": "Health Notes",
  "Frequently Asked Questions": "Frequently Asked Questions",
  "Patient Stories": "Patient Stories",
  "Contact": "Contact",
  "Book Appointment": "Book Appointment",
  "Book an Appointment": "Book an Appointment",
  "Emergency Call": "Emergency Call",
  "Login": "Login",
  "Sign Up": "Sign Up",
  "Hospital contact details": "Hospital contact details",
  "Phone": "Phone",
  "Email": "Email",
  "Social media": "Social media",
  "Bundelkhand Superspeciality Hospital home": "Bundelkhand Superspeciality Hospital home",
  "Select website language": "Select website language",

  // Hero and common actions
  "WORLD-CLASS CARDIAC CARE": "WORLD-CLASS CARDIAC CARE",
  "Your Heart Deserves": "Your Heart Deserves",
  "Expert Care": "Expert Care",
  "Advanced heart treatments, experienced cardiologists and compassionate care – all under one roof.": "Advanced heart treatments, experienced cardiologists and compassionate care – all under one roof.",
  "Trusted by": "Trusted by",
  "50,000+ Patients": "50,000+ Patients",
  "Patient Rating": "Patient Rating",
  "Emergency Care": "Emergency Care",
  "Our Heart Specialists": "Our Heart Specialists",
  "Meet our experienced cardiology & multispeciality team": "Meet our experienced cardiology & multispeciality team",
  "View All Doctors": "View All Doctors",
  "Advanced Cardiac Technology": "Advanced Cardiac Technology",
  "State-of-the-art infrastructure for better diagnosis and treatment.": "State-of-the-art infrastructure for better diagnosis and treatment.",
  "Learn More": "Learn More",
  "24/7 Emergency": "24/7 Emergency",
  "For Immediate Assistance": "For Immediate Assistance",
  "Explore All Services": "Explore All Services",
  "Explore All Specialities": "Explore All Specialities",
  "Find a Doctor": "Find a Doctor",
  "View Profile": "View Profile",
  "Book": "Book",
  "Read article": "Read article",
  "Read story": "Read story",
  "Send us a message": "Send us a message",
  "Submit Appointment Request": "Submit Appointment Request",
  "Talk to our team": "Talk to our team",
  "View all": "View all",
  "Search": "Search",
  "All": "All",
  "Loading...": "Loading...",
  "Loading doctors...": "Loading doctors...",
  "Loading questions...": "Loading questions...",
  "Loading patient stories...": "Loading patient stories...",
  "Try Again": "Try Again",
  "Explore our services": "Explore our services",
  "Your Health, Our Priority.": "Your Health, Our Priority.",
  "Exceptional Healthcare. Compassionate Care.": "Exceptional Healthcare. Compassionate Care.",
  "Exceptional Healthcare.Compassionate Care.": "Exceptional Healthcare.Compassionate Care.",
  "Experience quality healthcare with dedicated medical professionals, advanced medical facilities and personalised attention. At Bundelkhand, we make your healthcare journey simpler, safer and more convenient.": "Experience quality healthcare with dedicated medical professionals, advanced medical facilities and personalised attention. At Bundelkhand, we make your healthcare journey simpler, safer and more convenient.",
  "Cardiology & Heart Care": "Cardiology & Heart Care",
  "24/7 Cath Lab, Echo & Interventional Cardiology": "24/7 Cath Lab, Echo & Interventional Cardiology",
  "24/7 Emergency & Trauma": "24/7 Emergency & Trauma",
  "Immediate triage, ICU beds & ambulance dispatch": "Immediate triage, ICU beds & ambulance dispatch",
  "Advanced Diagnostics": "Advanced Diagnostics",
  "Digital imaging, pathology & same-day reports": "Digital imaging, pathology & same-day reports",
  "OUR AVAILABLE CARE TEAM": "OUR AVAILABLE CARE TEAM",
  "Meet our medical experts and find the right care.": "Meet our medical experts and find the right care.",

  // Footer
  "Navigate": "Navigate",
  "Find your way": "Find your way",
  "Contact & support": "Contact & support",
  "A note from Bundelkhand Hospital.": "A note from Bundelkhand Hospital.",
  "About the Hospital": "About the Hospital",
  "Health journal": "Health journal",
  "FAQs": "FAQs",
  "Virtual visits": "Virtual visits",
  "Clinic partners": "Clinic partners",
  "Contact our team": "Contact our team",
  "Hospital updates and useful health information for our community.": "Hospital updates and useful health information for our community.",
  "Email address": "Email address",
  "Your email address": "Your email address",
  "Subscribe to newsletter": "Subscribe to newsletter",
  "Thank you for your interest!": "Thank you for your interest!",
  "Stay connected with hospital updates.": "Stay connected with hospital updates.",
  "Patient care, information and support.": "Patient care, information and support.",
  "All rights reserved.": "All rights reserved.",
  "Our team is committed to providing clear information and helping patients connect with the care and services they need.": "Our team is committed to providing clear information and helping patients connect with the care and services they need.",

  // Home sections
  "EXPLORE THE PRACTICE": "EXPLORE THE PRACTICE",
  "WHY CHOOSE BUNDELKHAND HOSPITAL": "WHY CHOOSE BUNDELKHAND HOSPITAL",
  "MEET YOUR CARE TEAM": "MEET YOUR CARE TEAM",
  "A SIMPLE WAY THROUGH": "A SIMPLE WAY THROUGH",
  "GOOD TO KNOW": "GOOD TO KNOW",

  // Authentication
  "WELCOME BACK": "WELCOME BACK",
  "Welcome back! Please login to continue.": "Welcome back! Please login to continue.",
  "Password": "Password",
  "Forgot password?": "Forgot password?",
  "Remember me": "Remember me",
  "Sign in": "Sign in",
  "Don't have an account?": "Don't have an account?",
  "Create an account": "Create an account",
  "JOIN BUNDELKHAND HOSPITAL": "JOIN BUNDELKHAND HOSPITAL",
  "Create Account": "Create Account",
  "Sign up to get started with your care journey.": "Sign up to get started with your care journey.",
  "Full name": "Full name",
  "Phone number": "Phone number",
  "Confirm password": "Confirm password",
  "Already have an account?": "Already have an account?",
  "Your health journey": "Your health journey",
  "starts": "starts",
  "here.": "here.",
  "Secure access": "Secure access",
  "Your information stays protected.": "Your information stays protected.",
  "Care that connects": "Care that connects",
  "Your healthcare, all in one place.": "Your healthcare, all in one place.",

  // Inner pages and forms
  "What Are You Looking For?": "What Are You Looking For?",
  "Find a Clinic": "Find a Clinic",
  "Find a Lab": "Find a Lab",
  "Explore": "Explore",
  "Explore Service": "Explore Service",
  "Explore Profile": "Explore Profile",
  "Book Visit": "Book Visit",
  "View All Articles": "View All Articles",
  "Our doctors": "Our doctors",
  "Frequently asked questions": "Frequently asked questions",
  "Browse by topic": "Browse by topic",
  "Your message": "Your message",
  "Send your message": "Send your message",
  "Working hours": "Working hours",
  "Get directions": "Get directions",
  "Patient Name": "Patient Name",
  "Preferred Date": "Preferred Date",
  "Preferred Time": "Preferred Time",
  "Reason for Visit": "Reason for Visit",
  "Select Doctor": "Select Doctor",
  "Dashboard": "Dashboard",
  "Enquiries": "Enquiries",
  "Appointments": "Appointments",
  "Profile": "Profile",
  "Logout": "Logout",
  "Save Changes": "Save Changes",
  "Cancel": "Cancel",
  "Delete": "Delete",
  "Edit": "Edit",
  "Active": "Active",
  "Inactive": "Inactive",
};

const hi = {
  // Navbar
  "Home": "होम",
  "About Us": "हमारे बारे में",
  "About": "परिचय",
  "Services": "सेवाएँ",
  "Care services": "देखभाल सेवाएँ",
  "Find a clinician": "डॉक्टर खोजें",
  "How it works": "यह कैसे काम करता है",
  "Specialities": "विशेषताएँ",
  "All specialities": "सभी विशेषताएँ",
  "All Specialities": "सभी विशेषताएँ",
  "Care team": "चिकित्सा टीम",
  "Request an appointment": "अपॉइंटमेंट का अनुरोध करें",
  "Doctors": "डॉक्टर",
  "Health Resources": "स्वास्थ्य संसाधन",
  "Health Notes": "स्वास्थ्य लेख",
  "Frequently Asked Questions": "अक्सर पूछे जाने वाले प्रश्न",
  "Patient Stories": "रोगियों की कहानियाँ",
  "Contact": "संपर्क करें",
  "Book Appointment": "अपॉइंटमेंट बुक करें",
  "Book an Appointment": "अपॉइंटमेंट बुक करें",
  "Emergency Call": "आपातकालीन कॉल",
  "Login": "लॉगिन",
  "Sign Up": "साइन अप",
  "Hospital contact details": "अस्पताल का संपर्क विवरण",
  "Phone": "फ़ोन",
  "Email": "ईमेल",
  "Social media": "सोशल मीडिया",
  "Bundelkhand Superspeciality Hospital home": "बुंदेलखंड सुपरस्पेशलिटी अस्पताल का होम पेज",
  "Select website language": "वेबसाइट की भाषा चुनें",

  // Hero and common actions
  "WORLD-CLASS CARDIAC CARE": "विश्वस्तरीय हृदय देखभाल",
  "Your Heart Deserves": "आपके दिल को चाहिए",
  "Expert Care": "विशेषज्ञ देखभाल",
  "Advanced heart treatments, experienced cardiologists and compassionate care – all under one roof.": "उन्नत हृदय उपचार, अनुभवी हृदय रोग विशेषज्ञ और संवेदनशील देखभाल — सब एक ही छत के नीचे।",
  "Trusted by": "भरोसा करने वाले",
  "50,000+ Patients": "50,000+ रोगी",
  "Patient Rating": "रोगियों की रेटिंग",
  "Emergency Care": "आपातकालीन देखभाल",
  "Our Heart Specialists": "हमारे हृदय विशेषज्ञ",
  "Meet our experienced cardiology & multispeciality team": "हमारी अनुभवी हृदय रोग एवं बहुविशेषज्ञता टीम से मिलें",
  "View All Doctors": "सभी डॉक्टर देखें",
  "Advanced Cardiac Technology": "उन्नत हृदय तकनीक",
  "State-of-the-art infrastructure for better diagnosis and treatment.": "बेहतर जाँच और उपचार के लिए अत्याधुनिक सुविधाएँ।",
  "Learn More": "और जानें",
  "24/7 Emergency": "24/7 आपातकालीन सेवा",
  "For Immediate Assistance": "तत्काल सहायता के लिए",
  "Explore All Services": "सभी सेवाएँ देखें",
  "Explore All Specialities": "सभी विशेषज्ञताएँ देखें",
  "Find a Doctor": "डॉक्टर खोजें",
  "View Profile": "प्रोफ़ाइल देखें",
  "Book": "बुक करें",
  "Read article": "लेख पढ़ें",
  "Read story": "कहानी पढ़ें",
  "Send us a message": "हमें संदेश भेजें",
  "Submit Appointment Request": "अपॉइंटमेंट अनुरोध भेजें",
  "Talk to our team": "हमारी टीम से बात करें",
  "View all": "सभी देखें",
  "Search": "खोजें",
  "All": "सभी",
  "Loading...": "लोड हो रहा है...",
  "Loading doctors...": "डॉक्टर लोड हो रहे हैं...",
  "Loading questions...": "प्रश्न लोड हो रहे हैं...",
  "Loading patient stories...": "रोगियों की कहानियाँ लोड हो रही हैं...",
  "Try Again": "पुनः प्रयास करें",
  "Explore our services": "हमारी सेवाएँ देखें",
  "Your Health, Our Priority.": "आपका स्वास्थ्य, हमारी प्राथमिकता।",
  "Exceptional Healthcare. Compassionate Care.": "उत्कृष्ट स्वास्थ्य सेवा। संवेदनशील देखभाल।",
  "Exceptional Healthcare.Compassionate Care.": "उत्कृष्ट स्वास्थ्य सेवा। संवेदनशील देखभाल।",
  "Experience quality healthcare with dedicated medical professionals, advanced medical facilities and personalised attention. At Bundelkhand, we make your healthcare journey simpler, safer and more convenient.": "समर्पित चिकित्सा विशेषज्ञों, आधुनिक चिकित्सा सुविधाओं और व्यक्तिगत देखभाल के साथ गुणवत्तापूर्ण स्वास्थ्य सेवा का अनुभव करें। बुंदेलखंड में हम आपकी स्वास्थ्य यात्रा को सरल, सुरक्षित और सुविधाजनक बनाते हैं।",
  "Cardiology & Heart Care": "हृदय रोग एवं हृदय देखभाल",
  "24/7 Cath Lab, Echo & Interventional Cardiology": "24/7 कैथ लैब, इको और इंटरवेंशनल कार्डियोलॉजी",
  "24/7 Emergency & Trauma": "24/7 आपातकालीन एवं ट्रॉमा सेवा",
  "Immediate triage, ICU beds & ambulance dispatch": "तत्काल प्राथमिक जाँच, आईसीयू बेड और एम्बुलेंस सेवा",
  "Advanced Diagnostics": "उन्नत जाँच सुविधाएँ",
  "Digital imaging, pathology & same-day reports": "डिजिटल इमेजिंग, पैथोलॉजी और उसी दिन रिपोर्ट",
  "OUR AVAILABLE CARE TEAM": "हमारी उपलब्ध चिकित्सा टीम",
  "Meet our medical experts and find the right care.": "हमारे चिकित्सा विशेषज्ञों से मिलें और सही उपचार पाएँ।",

  // Footer
  "Navigate": "नेविगेशन",
  "Find your way": "अपना रास्ता खोजें",
  "Contact & support": "संपर्क और सहायता",
  "A note from Bundelkhand Hospital.": "बुंदेलखंड अस्पताल की ओर से एक संदेश।",
  "About the Hospital": "अस्पताल के बारे में",
  "Health journal": "स्वास्थ्य पत्रिका",
  "FAQs": "सामान्य प्रश्न",
  "Virtual visits": "वर्चुअल परामर्श",
  "Clinic partners": "क्लिनिक सहयोगी",
  "Contact our team": "हमारी टीम से संपर्क करें",
  "Hospital updates and useful health information for our community.": "हमारे समुदाय के लिए अस्पताल की जानकारी और उपयोगी स्वास्थ्य समाचार।",
  "Email address": "ईमेल पता",
  "Your email address": "आपका ईमेल पता",
  "Subscribe to newsletter": "न्यूज़लेटर की सदस्यता लें",
  "Thank you for your interest!": "आपकी रुचि के लिए धन्यवाद!",
  "Stay connected with hospital updates.": "अस्पताल की जानकारी से जुड़े रहें।",
  "Patient care, information and support.": "रोगी देखभाल, जानकारी और सहायता।",
  "All rights reserved.": "सर्वाधिकार सुरक्षित।",
  "Our team is committed to providing clear information and helping patients connect with the care and services they need.": "हमारी टीम स्पष्ट जानकारी देने और रोगियों को आवश्यक देखभाल एवं सेवाओं से जोड़ने के लिए प्रतिबद्ध है।",

  // Home sections
  "EXPLORE THE PRACTICE": "हमारी सेवाएँ देखें",
  "WHY CHOOSE BUNDELKHAND HOSPITAL": "बुंदेलखंड अस्पताल क्यों चुनें",
  "MEET YOUR CARE TEAM": "अपनी चिकित्सा टीम से मिलें",
  "A SIMPLE WAY THROUGH": "आसान प्रक्रिया",
  "GOOD TO KNOW": "जानने योग्य बातें",

  // Authentication
  "WELCOME BACK": "वापसी पर स्वागत है",
  "Welcome back! Please login to continue.": "वापसी पर स्वागत है! आगे बढ़ने के लिए कृपया लॉगिन करें।",
  "Password": "पासवर्ड",
  "Forgot password?": "पासवर्ड भूल गए?",
  "Remember me": "मुझे याद रखें",
  "Sign in": "साइन इन करें",
  "Don't have an account?": "क्या आपका खाता नहीं है?",
  "Create an account": "खाता बनाएँ",
  "JOIN BUNDELKHAND HOSPITAL": "बुंदेलखंड अस्पताल से जुड़ें",
  "Create Account": "खाता बनाएँ",
  "Sign up to get started with your care journey.": "अपनी स्वास्थ्य यात्रा शुरू करने के लिए साइन अप करें।",
  "Full name": "पूरा नाम",
  "Phone number": "फ़ोन नंबर",
  "Confirm password": "पासवर्ड की पुष्टि करें",
  "Already have an account?": "क्या आपका पहले से खाता है?",
  "Your health journey": "आपकी स्वास्थ्य यात्रा",
  "starts": "शुरू होती है",
  "here.": "यहाँ।",
  "Secure access": "सुरक्षित पहुँच",
  "Your information stays protected.": "आपकी जानकारी सुरक्षित रहती है।",
  "Care that connects": "जुड़ी हुई देखभाल",
  "Your healthcare, all in one place.": "आपकी स्वास्थ्य सेवाएँ, एक ही जगह।",

  // Inner pages and forms
  "What Are You Looking For?": "आप क्या खोज रहे हैं?",
  "Find a Clinic": "क्लिनिक खोजें",
  "Find a Lab": "लैब खोजें",
  "Explore": "देखें",
  "Explore Service": "सेवा देखें",
  "Explore Profile": "प्रोफ़ाइल देखें",
  "Book Visit": "अपॉइंटमेंट बुक करें",
  "View All Articles": "सभी लेख देखें",
  "Our doctors": "हमारे डॉक्टर",
  "Frequently asked questions": "अक्सर पूछे जाने वाले प्रश्न",
  "Browse by topic": "विषय के अनुसार देखें",
  "Your message": "आपका संदेश",
  "Send your message": "अपना संदेश भेजें",
  "Working hours": "कार्य समय",
  "Get directions": "रास्ता देखें",
  "Patient Name": "रोगी का नाम",
  "Preferred Date": "पसंदीदा तारीख",
  "Preferred Time": "पसंदीदा समय",
  "Reason for Visit": "आने का कारण",
  "Select Doctor": "डॉक्टर चुनें",
  "Dashboard": "डैशबोर्ड",
  "Enquiries": "पूछताछ",
  "Appointments": "अपॉइंटमेंट",
  "Profile": "प्रोफ़ाइल",
  "Logout": "लॉगआउट",
  "Save Changes": "बदलाव सहेजें",
  "Cancel": "रद्द करें",
  "Delete": "हटाएँ",
  "Edit": "संपादित करें",
  "Active": "सक्रिय",
  "Inactive": "निष्क्रिय",
};

const resources = {
  en: { translation: en },
  hi: { translation: hi },
};

const initialLanguage = getInitialLanguage();

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: "en",
  supportedLngs: ["en", "hi"],
  keySeparator: false,
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export function applyDocumentLanguage(lang) {
  const safeLang = lang === "hi" ? "hi" : "en";

  if (typeof document === "undefined") return;

  document.documentElement.lang = safeLang;

  if (document.body) {
    document.body.classList.toggle("translated-ltr", safeLang === "hi");
    document.body.classList.toggle("lang-hi", safeLang === "hi");
  }
}

applyDocumentLanguage(initialLanguage);

i18n.on("languageChanged", (lang) => {
  const safeLang = lang === "hi" ? "hi" : "en";

  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, safeLang);
  } catch {
    // Ignore storage errors.
  }

  applyDocumentLanguage(safeLang);
});

export default i18n;
