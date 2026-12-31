import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export const LANGUAGE_STORAGE_KEY = "bundelkhand-language";

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
};

const resources = {
  en: {
    translation: {
      // Navbar
      "Home": "Home",
      "About Us": "About Us",
      "Services": "Services",
      "Care services": "Care services",
      "Find a clinician": "Find a clinician",
      "How it works": "How it works",
      "Specialities": "Specialities",
      "All specialities": "All specialities",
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

      // Hero & Common CTAs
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
      "Try Again": "Try Again",
    },
  },
  hi: {
    translation: {
      // Navbar
      "Home": "होम",
      "About Us": "हमारे बारे में",
      "Services": "सेवाएँ",
      "Care services": "देखभाल सेवाएँ",
      "Find a clinician": "डॉक्टर खोजें",
      "How it works": "यह कैसे काम करता है",
      "Specialities": "विशेषताएँ",
      "All specialities": "सभी विशेषताएँ",
      "Care team": "देखभाल टीम",
      "Request an appointment": "अपॉइंटमेंट अनुरोध करें",
      "Doctors": "डॉक्टर",
      "Health Resources": "स्वास्थ्य संसाधन",
      "Health Notes": "स्वास्थ्य नोट्स",
      "Frequently Asked Questions": "अक्सर पूछे जाने वाले प्रश्न",
      "Patient Stories": "रोगी की कहानियाँ",
      "Contact": "संपर्क करें",
      "Book Appointment": "अपॉइंटमेंट बुक करें",
      "Book an Appointment": "अपॉइंटमेंट बुक करें",
      "Emergency Call": "आपातकालीन कॉल",
      "Login": "लॉगिन",
      "Sign Up": "साइन अप",
      "Hospital contact details": "अस्पताल संपर्क विवरण",
      "Phone": "फ़ोन",
      "Email": "ईमेल",
      "Social media": "सोशल मीडिया",
      "Bundelkhand Superspeciality Hospital home": "बुंदेलखंड सुपरस्पेशलिटी अस्पताल होम",
      "Select website language": "वेबसाइट की भाषा चुनें",

      // Hero & Common CTAs
      "WORLD-CLASS CARDIAC CARE": "विश्व-स्तरीय हृदय देखभाल",
      "Your Heart Deserves": "आपके दिल को चाहिए",
      "Expert Care": "विशेषज्ञ देखभाल",
      "Advanced heart treatments, experienced cardiologists and compassionate care – all under one roof.": "उन्नत हृदय उपचार, अनुभवी हृदय रोग विशेषज्ञ और संवेदनशील देखभाल – सब एक छत के नीचे।",
      "Trusted by": "विश्वास",
      "50,000+ Patients": "50,000+ रोगी",
      "Patient Rating": "रोगी रेटिंग",
      "Emergency Care": "आपातकालीन सेवा",
      "Our Heart Specialists": "हमारे हृदय विशेषज्ञ",
      "Meet our experienced cardiology & multispeciality team": "हमारी अनुभवी कार्डियोलॉजी और मल्टीस्पेशलिटी टीम से मिलें",
      "View All Doctors": "सभी डॉक्टर देखें",
      "Advanced Cardiac Technology": "उन्नत हृदय तकनीक",
      "State-of-the-art infrastructure for better diagnosis and treatment.": "बेहतर निदान और उपचार के लिए अत्याधुनिक सुविधाएँ।",
      "Learn More": "अधिक जानें",
      "24/7 Emergency": "24/7 आपातकालीन",
      "For Immediate Assistance": "तत्काल सहायता के लिए",
      "Explore All Services": "सभी सेवाएँ देखें",
      "Explore All Specialities": "सभी विशेषताएँ देखें",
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
      "Explore our services": "हमारी सेवाएँ देखें",
      "Your Health, Our Priority.": "आपका स्वास्थ्य, हमारी प्राथमिकता।",
      "Exceptional Healthcare. Compassionate Care.": "उत्कृष्ट स्वास्थ्य सेवा। संवेदनशील देखभाल।",
      "Exceptional Healthcare.Compassionate Care.": "उत्कृष्ट स्वास्थ्य सेवा। संवेदनशील देखभाल।",
      "Experience quality healthcare with dedicated medical professionals, advanced medical facilities and personalised attention. At Bundelkhand, we make your healthcare journey simpler, safer and more convenient.": "समर्पित चिकित्सा विशेषज्ञों, आधुनिक सुविधाओं और व्यक्तिगत ध्यान के साथ गुणवत्तापूर्ण स्वास्थ्य सेवा का अनुभव करें। बुंदेलखंड में हम आपकी स्वास्थ्य यात्रा को सरल, सुरक्षित और सुविधाजनक बनाते हैं।",
      "Cardiology & Heart Care": "कार्डियोलॉजी और हृदय देखभाल",
      "24/7 Cath Lab, Echo & Interventional Cardiology": "24/7 कैथ लैब, इको और इंटरवेंशनल कार्डियोलॉजी",
      "24/7 Emergency & Trauma": "24/7 आपातकालीन एवं ट्रॉमा",
      "Immediate triage, ICU beds & ambulance dispatch": "तत्काल ट्रायज, आईसीयू बेड और एम्बुलेंस सेवा",
      "Advanced Diagnostics": "उन्नत डायग्नोस्टिक्स",
      "Digital imaging, pathology & same-day reports": "डिजिटल इमेजिंग, पैथोलॉजी और उसी दिन रिपोर्ट",
      "OUR AVAILABLE CARE TEAM": "हमारी उपलब्ध देखभाल टीम",
      "Meet our medical experts and find the right care.": "हमारे चिकित्सा विशेषज्ञों से मिलें और सही देखभाल पाएं।",
      // Footer
      "Navigate": "नेविगेट करें",
      "Find your way": "अपना रास्ता खोजें",
      "Contact & support": "संपर्क और सहायता",
      "A note from Bundelkhand Hospital.": "बुंदेलखंड अस्पताल की ओर से एक संदेश।",
      "Hospital updates and useful health information for our community.": "हमारे समुदाय के लिए अस्पताल के अपडेट और उपयोगी स्वास्थ्य जानकारी।",
      "Stay connected with hospital updates.": "अस्पताल के अपडेट से जुड़े रहें।",
      "Contact our team": "हमारी टीम से संपर्क करें",
      "Patient care, information and support.": "रोगी देखभाल, जानकारी और सहायता।",
      "About the Hospital": "अस्पताल के बारे में",
      "Care team": "देखभाल टीम",
      "Health journal": "स्वास्थ्य पत्रिका",
      "FAQs": "सामान्य प्रश्न",
      "Virtual visits": "वर्चुअल विज़िट",
      "Clinic partners": "क्लिनिक पार्टनर्स",
      "Your email address": "आपका ईमेल पता",
      // Common Home Sections
      "EXPLORE THE PRACTICE": "विभाग देखें",
      "WHY CHOOSE BUNDELKHAND HOSPITAL": "बुंदेलखंड अस्पताल क्यों चुनें",
      "MEET YOUR CARE TEAM": "हमारी देखभाल टीम से मिलें",
      "A SIMPLE WAY THROUGH": "आसान प्रक्रिया",
      "GOOD TO KNOW": "महत्वपूर्ण जानकारी",
      // Auth (Login / Register)
      "WELCOME BACK": "वापसी पर स्वागत है",
      "Welcome back! Please login to continue.": "वापसी पर स्वागत है! जारी रखने के लिए कृपया लॉगिन करें।",
      "Email address": "ईमेल पता",
      "Password": "पासवर्ड",
      "Forgot password?": "पासवर्ड भूल गए?",
      "Remember me": "मुझे याद रखें",
      "Sign in": "साइन इन करें",
      "Don't have an account?": "खाता नहीं है?",
      "Create an account": "खाता बनाएं",
      "JOIN BUNDELKHAND HOSPITAL": "बुंदेलखंड अस्पताल से जुड़ें",
      "Create Account": "खाता बनाएं",
      "Sign up to get started with your care journey.": "अपनी स्वास्थ्य यात्रा शुरू करने के लिए साइन अप करें।",
      "Full name": "पूरा नाम",
      "Phone number": "फ़ोन नंबर",
      "Confirm password": "पासवर्ड की पुष्टि करें",
      "Already have an account?": "पहले से खाता है?",
      "Your health journey": "आपकी स्वास्थ्य यात्रा",
      "starts": "शुरू होती है",
      "here.": "यहाँ।",
      "Secure access": "सुरक्षित पहुँच",
      "Your information stays protected.": "आपकी जानकारी सुरक्षित रहती है।",
      "Care that connects": "जोड़ने वाली देखभाल",
      "Your healthcare, all in one place.": "आपकी स्वास्थ्य सेवा, एक ही स्थान पर।",
      // Inner Pages Common
      "About": "हमारे बारे में",
      "What Are You Looking For?": "आप क्या खोज रहे हैं?",
      "Find a Doctor": "डॉक्टर खोजें",
      "Find a Clinic": "क्लिनिक खोजें",
      "Find a Lab": "लैब खोजें",
      "Explore": "देखें",
      "Explore Service": "सेवा देखें",
      "Explore Profile": "प्रोफ़ाइल देखें",
      "Book Visit": "अपॉइंटमेंट बुक करें",
      "View All Articles": "सभी लेख देखें",
      "Our doctors": "हमारे डॉक्टर",
      "All Specialities": "सभी विशेषताएँ",
      "Loading doctors...": "डॉक्टर लोड हो रहे हैं...",
      "Loading questions...": "प्रश्न लोड हो रहे हैं...",
      "Loading patient stories...": "रोगी की कहानियाँ लोड हो रही हैं...",
      "Frequently asked questions": "अक्सर पूछे जाने वाले प्रश्न",
      "Browse by topic": "विषय के अनुसार देखें",
      "Send us a message": "हमें संदेश भेजें",
      "Your message": "आपका संदेश",
      "Send your message": "अपना संदेश भेजें",
      "Working hours": "कार्य समय",
      "Get directions": "दिशा-निर्देश देखें",
      "Request an appointment": "अपॉइंटमेंट अनुरोध करें",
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
      "Save Changes": "परिवर्तन सहेजें",
      "Cancel": "रद्द करें",
      "Delete": "हटाएं",
      "Edit": "संपादित करें",
      "Active": "सक्रिय",
      "Inactive": "निष्क्रिय",
      "Try Again": "पुनः प्रयास करें",
    },
  },
};

const initialLanguage = getInitialLanguage();

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: "en",
  keySeparator: false,
  interpolation: {
    escapeValue: false,
  },
});

export function applyDocumentLanguage(lang) {
  const safeLang = lang === "hi" ? "hi" : "en";
  document.documentElement.lang = safeLang;
  if (document.body) {
    document.body.classList.toggle("translated-ltr", safeLang === "hi");
    document.body.classList.toggle("lang-hi", safeLang === "hi");
  }
}

applyDocumentLanguage(initialLanguage);

i18n.on("languageChanged", (lang) => {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang === "hi" ? "hi" : "en");
  } catch {
    // ignore storage errors
  }
  applyDocumentLanguage(lang);
});

export default i18n;
