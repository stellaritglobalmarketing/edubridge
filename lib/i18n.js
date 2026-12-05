'use client'
import { useEffect, useState } from 'react'

const HI = {
  'Dashboard': 'डैशबोर्ड', 'Mock Test': 'मॉक टेस्ट', 'Doubt Solver': 'डाउट सॉल्वर', 'Previous': 'पिछले पेपर', 'Expected Qs': 'संभावित प्रश्न', 'Study Plan': 'अध्ययन योजना', 'Unacademy': 'Unacademy',
  'Home': 'होम', 'Practice': 'अभ्यास', 'Tests': 'टेस्ट', 'Analysis': 'विश्लेषण', 'Profile': 'प्रोफाइल', 'Language': 'भाषा', 'Log out': 'लॉग आउट',
  'Install app': 'ऐप इंस्टॉल करें', 'Why you lost marks': 'अंक क्यों कटे', 'Fix': 'उपाय',
  'These reasons are estimates based on your time and answers.': 'ये कारण आपके समय और उत्तरों पर आधारित अनुमान हैं।',
  'No mistakes in this test.': 'इस टेस्ट में कोई गलती नहीं।', 'No tests yet. Take a test to see your analysis.': 'अभी कोई टेस्ट नहीं। विश्लेषण देखने के लिए टेस्ट दें।',
  'Start a test': 'टेस्ट शुरू करें', 'Your tests': 'आपके टेस्ट', 'Mark for Review': 'रिव्यू के लिए चिह्नित', 'Marked': 'चिह्नित', 'Clear': 'हटाएँ',
  'On iPhone: tap Share, then Add to Home Screen. On Android: open the Chrome menu and tap Install app.': 'iPhone: Share दबाकर Add to Home Screen चुनें। Android: Chrome मेनू में Install app दबाएँ।',
  'Predicted Practice': 'संभावित अभ्यास', 'Official question': 'आधिकारिक प्रश्न',
}
const KEY = 'edubridge_lang'

export function useLang() {
  const [lang, set] = useState('en')
  useEffect(() => {
    const read = () => { try { set(localStorage.getItem(KEY) === 'hi' ? 'hi' : 'en') } catch {} }
    read()
    window.addEventListener('edubridge-lang', read)
    return () => window.removeEventListener('edubridge-lang', read)
  }, [])
  const setLang = l => { try { localStorage.setItem(KEY, l) } catch {}; window.dispatchEvent(new Event('edubridge-lang')) }
  return { lang, setLang, t: s => (lang === 'hi' && HI[s]) || s }
}
