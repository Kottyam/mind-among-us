/* ഉള്ളിലെ ശത്രു — i18n strings (en, ml, ta, te, kn) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MindI18n = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var S = {};

  S.en = {
    appName: "The Mind Among Us", appSub: "Detective · Puzzles · Betrayal",
     nameLabel: "Your name", namePh: "e.g. Amal",
      howTo: "How to play", gotIt: "Got it",
    
    
    
    
    
    
    menu: "Menu", language: "Language", sound: "Sound", on: "On", off: "Off", mainMenu: "Main menu (progress saved)", close: "Close",
       locked: "Locked", 
         
    
    
    
    
    
    
     pinN: "Pin {n}", you: "You",   
     
      correct: "Correct! Pin unlocked.", 
    wrong: "Wrong answer — a fuse blew ⚡", 
      
     
    tapTiles: "Tap the tiles in the right order", clear: "Clear", submit: "Submit", memReplay: "Show again", memForgot: "Forgot it?",
       
       
     
      
     
        
       
       
       
      
    f_glasses_yes: "The Mind wears glasses.", f_glasses_no: "The Mind does not wear glasses.",
    f_hand_left: "The Mind is left-handed.", f_hand_right: "The Mind is right-handed.",
    f_night_archive: "The Mind was in the Archive last night.", f_night_lab: "The Mind was in the Lab last night.",
    f_night_canteen: "The Mind was in the Canteen last night.", f_night_parking: "The Mind was in the Parking lot last night.",
    f_colour_red: "The Mind's favourite colour is red.", f_colour_blue: "The Mind's favourite colour is blue.",
    f_colour_green: "The Mind's favourite colour is green.", f_colour_yellow: "The Mind's favourite colour is yellow.",
    f_shoes_sneakers: "The Mind wears sneakers.", f_shoes_boots: "The Mind wears boots.", f_shoes_sandals: "The Mind wears sandals.",
    
      
       
    ev_cipher: "A coded note. Use the key to decode the number.",
    ev_tap: "Knocks on the wall. Each group of knocks is one digit. Enter the code.",
    ev_photo: "A torn photo. Tap two strips to swap them until the line is unbroken.",
    ev_cctv: "CCTV stills. Tap the clocks from earliest to latest.",
    ev_print: "Which fingerprint matches the one found on the lock?",
    check: "Check", 
     
     skip: "Skip",  
     
     yes: "Accuse", no: "Cancel",
     
     
       
    playAgain: "New investigation", 
    cat_riddle: "Riddle", cat_math: "Math", cat_sequence: "Sequence", cat_logic: "Symbols", cat_cipher: "Code",
    cat_word: "Words", cat_visual: "Visual", cat_memory: "Memory", cat_clock: "Clock",
    q_seq: "Find the missing number:", q_calc: "Solve:", q_sym: "Each symbol is a number. Find the answer:",
    q_code: "Find the rule, then the missing value:", q_binary: "Convert this binary number to decimal:",
    q_roman: "Roman numerals — give the answer as a number:",
    q_clock: "What time does the clock show? Type it as digits (3:15 → 315).",
    q_odd: "Which one is different?", q_count_tri: "How many triangles are in this picture?",
    q_count_sq: "How many squares are in this picture?", q_dots: "How many dots are on both dice in total?",
    q_mem_show: "Memorise this! It will disappear.", q_mem_code: "Type the code you saw:", q_mem_third: "What was the third digit?",
    q_mem_order: "Which order was shown?", q_mem_second: "What was the second symbol?",
    q_mem_sum: "What is the sum of the digits you saw?", q_mem_max: "What was the largest digit?",
    q_mem_reverse: "Type the code you saw, in reverse:", q_mem_last: "What was the last arrow?",
    q_oddword: "Which word does not belong?", q_opposite: "Opposite of '{w}'?", q_scramble: "Unscramble the tiles to make a word:",
     
     };

  S.ml = {
    appName: "ഉള്ളിലെ ശത്രു", appSub: "ഡിറ്റക്ടീവ് · പസിൽ · ചതി",
     nameLabel: "നിന്റെ പേര്", namePh: "ഉദാ: അമൽ",
      howTo: "എങ്ങനെ കളിക്കും", gotIt: "മനസ്സിലായി",
    
    
    
    
    
    
    menu: "മെനു", language: "ഭാഷ", sound: "ശബ്ദം", on: "ഓൺ", off: "ഓഫ്", mainMenu: "പ്രധാന മെനു (പുരോഗതി സേവ് ചെയ്തു)", close: "അടയ്ക്കുക",
       locked: "പൂട്ടിയത്", 
         
    
    
    
    
    
    
     pinN: "പിൻ {n}", you: "നീ",   
     
      correct: "ശരി! പിൻ തുറന്നു.", 
    wrong: "തെറ്റ് — ഒരു ഫ്യൂസ് പോയി ⚡", 
      
     
    tapTiles: "ടൈലുകൾ ശരിയായ ക്രമത്തിൽ തൊടുക", clear: "മായ്ക്കുക", submit: "സമർപ്പിക്കുക", memReplay: "വീണ്ടും കാണുക", memForgot: "മറന്നോ?",
       
       
     
      
     
        
       
       
       
      
    f_glasses_yes: "ശത്രു കണ്ണട വെക്കുന്നയാളാണ്.", f_glasses_no: "ശത്രു കണ്ണട വെക്കാറില്ല.",
    f_hand_left: "ശത്രു ഇടംകൈയനാണ്.", f_hand_right: "ശത്രു വലംകൈയനാണ്.",
    f_night_archive: "ഇന്നലെ രാത്രി ശത്രു ആർക്കൈവിലായിരുന്നു.", f_night_lab: "ഇന്നലെ രാത്രി ശത്രു ലാബിലായിരുന്നു.",
    f_night_canteen: "ഇന്നലെ രാത്രി ശത്രു കാന്റീനിലായിരുന്നു.", f_night_parking: "ഇന്നലെ രാത്രി ശത്രു പാർക്കിംഗിലായിരുന്നു.",
    f_colour_red: "ശത്രുവിന്റെ ഇഷ്ടനിറം ചുവപ്പാണ്.", f_colour_blue: "ശത്രുവിന്റെ ഇഷ്ടനിറം നീലയാണ്.",
    f_colour_green: "ശത്രുവിന്റെ ഇഷ്ടനിറം പച്ചയാണ്.", f_colour_yellow: "ശത്രുവിന്റെ ഇഷ്ടനിറം മഞ്ഞയാണ്.",
    f_shoes_sneakers: "ശത്രു സ്നീക്കേഴ്സ് ധരിക്കുന്നു.", f_shoes_boots: "ശത്രു ബൂട്ട് ധരിക്കുന്നു.", f_shoes_sandals: "ശത്രു ചെരിപ്പ് ധരിക്കുന്നു.",
    
      
       
    ev_cipher: "ഒരു രഹസ്യ കുറിപ്പ്. താക്കോൽപ്പട്ടിക ഉപയോഗിച്ച് നമ്പർ കണ്ടെത്തുക.",
    ev_tap: "ചുവരിൽ മുട്ടുകൾ. ഓരോ കൂട്ടം മുട്ടും ഒരു അക്കം. കോഡ് നൽകുക.",
    ev_photo: "കീറിയ ഫോട്ടോ. രണ്ട് കഷണങ്ങൾ തൊട്ട് സ്ഥാനം മാറ്റി, വര മുറിയാതെ ചേർക്കുക.",
    ev_cctv: "സിസിടിവി ചിത്രങ്ങൾ. ആദ്യത്തെ സമയം മുതൽ അവസാനത്തേത് വരെ ക്ലോക്കുകൾ ക്രമത്തിൽ തൊടുക.",
    ev_print: "പൂട്ടിൽ കണ്ട വിരലടയാളവുമായി ചേരുന്നത് ഏത്?",
    check: "പരിശോധിക്കുക", 
     
     skip: "ഒഴിവാക്കുക",  
     
     yes: "കുറ്റപ്പെടുത്തുക", no: "വേണ്ട",
     
     
       
    playAgain: "പുതിയ അന്വേഷണം", 
    cat_riddle: "കടങ്കഥ", cat_math: "ഗണിതം", cat_sequence: "ശ്രേണി", cat_logic: "ചിഹ്നങ്ങൾ", cat_cipher: "കോഡ്",
    cat_word: "വാക്കുകൾ", cat_visual: "കാഴ്ച", cat_memory: "ഓർമ്മ", cat_clock: "ക്ലോക്ക്",
    q_seq: "വിട്ടുപോയ സംഖ്യ കണ്ടെത്തുക:", q_calc: "ഉത്തരം കാണുക:", q_sym: "ഓരോ ചിഹ്നവും ഒരു സംഖ്യയാണ്. ഉത്തരം കണ്ടെത്തുക:",
    q_code: "നിയമം കണ്ടെത്തി, വിട്ടുപോയ വില കണ്ടെത്തുക:", q_binary: "ഈ ബൈനറി സംഖ്യ ദശാംശ സംഖ്യയാക്കുക:",
    q_roman: "റോമൻ അക്കങ്ങൾ — ഉത്തരം സംഖ്യയായി നൽകുക:",
    q_clock: "ക്ലോക്കിലെ സമയം എത്ര? അക്കങ്ങളായി നൽകുക (3:15 → 315).",
    q_odd: "കൂട്ടത്തിൽ വ്യത്യസ്തമായത് ഏത്?", q_count_tri: "ഈ ചിത്രത്തിൽ എത്ര ത്രികോണങ്ങൾ?",
    q_count_sq: "ഈ ചിത്രത്തിൽ എത്ര സമചതുരങ്ങൾ?", q_dots: "രണ്ട് ഡൈസിലും കൂടി ആകെ എത്ര കുത്തുകൾ?",
    q_mem_show: "ഓർമ്മിച്ചുവെക്കൂ! ഉടനെ മറയും.", q_mem_code: "കണ്ട കോഡ് നൽകുക:", q_mem_third: "മൂന്നാമത്തെ അക്കം ഏതായിരുന്നു?",
    q_mem_order: "ഏത് ക്രമമാണ് കാണിച്ചത്?", q_mem_second: "രണ്ടാമത്തെ ചിഹ്നം ഏതായിരുന്നു?",
    q_mem_sum: "കണ്ട അക്കങ്ങളുടെ തുക എത്ര?", q_mem_max: "ഏറ്റവും വലിയ അക്കം ഏതായിരുന്നു?",
    q_mem_reverse: "കണ്ട കോഡ് തിരിച്ച് എഴുതുക:", q_mem_last: "അവസാനത്തെ അമ്പടയാളം ഏതായിരുന്നു?",
    q_oddword: "കൂട്ടത്തിൽ പെടാത്ത വാക്ക് ഏത്?", q_opposite: "'{w}' എന്നതിന്റെ വിപരീതം?", q_scramble: "ടൈലുകൾ ക്രമപ്പെടുത്തി ഒരു വാക്ക് ഉണ്ടാക്കുക:",
     
     };

  S.ta = {
    appName: "உள்ளிருக்கும் எதிரி", appSub: "துப்பறிதல் · புதிர் · துரோகம்",
     nameLabel: "உங்கள் பெயர்", namePh: "எ.கா: அமல்",
      howTo: "எப்படி விளையாடுவது", gotIt: "புரிந்தது",
    
    
    
    
    
    
    menu: "மெனு", language: "மொழி", sound: "ஒலி", on: "இயக்கு", off: "நிறுத்து", mainMenu: "முதன்மை மெனு (முன்னேற்றம் சேமிக்கப்பட்டது)", close: "மூடு",
       locked: "பூட்டியது", 
         
    
    
    
    
    
    
     pinN: "பின் {n}", you: "நீங்கள்",   
     
      correct: "சரி! பின் திறந்தது.", 
    wrong: "தவறு — ஒரு ஃப்யூஸ் போனது ⚡", 
      
     
    tapTiles: "ஓடுகளைச் சரியான வரிசையில் தொடவும்", clear: "அழி", submit: "சமர்ப்பி", memReplay: "மீண்டும் காட்டு", memForgot: "மறந்துவிட்டீர்களா?",
       
       
     
      
     
        
       
       
       
      
    f_glasses_yes: "எதிரி கண்ணாடி அணிபவர்.", f_glasses_no: "எதிரி கண்ணாடி அணிவதில்லை.",
    f_hand_left: "எதிரி இடது கைப் பழக்கம் உள்ளவர்.", f_hand_right: "எதிரி வலது கைப் பழக்கம் உள்ளவர்.",
    f_night_archive: "நேற்றிரவு எதிரி ஆவணக் காப்பகத்தில் இருந்தார்.", f_night_lab: "நேற்றிரவு எதிரி ஆய்வகத்தில் இருந்தார்.",
    f_night_canteen: "நேற்றிரவு எதிரி உணவகத்தில் இருந்தார்.", f_night_parking: "நேற்றிரவு எதிரி வாகன நிறுத்தத்தில் இருந்தார்.",
    f_colour_red: "எதிரிக்குப் பிடித்த நிறம் சிவப்பு.", f_colour_blue: "எதிரிக்குப் பிடித்த நிறம் நீலம்.",
    f_colour_green: "எதிரிக்குப் பிடித்த நிறம் பச்சை.", f_colour_yellow: "எதிரிக்குப் பிடித்த நிறம் மஞ்சள்.",
    f_shoes_sneakers: "எதிரி ஸ்னீக்கர்ஸ் அணிகிறார்.", f_shoes_boots: "எதிரி பூட்ஸ் அணிகிறார்.", f_shoes_sandals: "எதிரி செருப்பு அணிகிறார்.",
    
      
       
    ev_cipher: "ஒரு ரகசியக் குறிப்பு. சாவி அட்டவணையைப் பயன்படுத்தி எண்ணைக் கண்டுபிடியுங்கள்.",
    ev_tap: "சுவரில் தட்டல்கள். ஒவ்வொரு தட்டல் குழுவும் ஒரு இலக்கம். குறியீட்டை உள்ளிடுங்கள்.",
    ev_photo: "கிழிந்த புகைப்படம். இரண்டு துண்டுகளைத் தொட்டு இடம் மாற்றி, கோடு உடையாமல் சேருங்கள்.",
    ev_cctv: "சிசிடிவி படங்கள். முதல் நேரத்திலிருந்து கடைசி வரை கடிகாரங்களை வரிசையாகத் தொடுங்கள்.",
    ev_print: "பூட்டில் கிடைத்த கைரேகையுடன் பொருந்துவது எது?",
    check: "சரிபார்", 
     
     skip: "தவிர்",  
     
     yes: "குற்றம் சாட்டு", no: "வேண்டாம்",
     
     
       
    playAgain: "புதிய விசாரணை", 
    cat_riddle: "விடுகதை", cat_math: "கணிதம்", cat_sequence: "தொடர்", cat_logic: "சின்னங்கள்", cat_cipher: "குறியீடு",
    cat_word: "சொற்கள்", cat_visual: "காட்சி", cat_memory: "நினைவு", cat_clock: "கடிகாரம்",
    q_seq: "விடுபட்ட எண்ணைக் கண்டுபிடிக்கவும்:", q_calc: "விடை காண்க:", q_sym: "ஒவ்வொரு சின்னமும் ஒரு எண். விடையைக் கண்டுபிடிக்கவும்:",
    q_code: "விதியைக் கண்டறிந்து, விடுபட்ட மதிப்பைக் கண்டுபிடிக்கவும்:", q_binary: "இந்த பைனரி எண்ணைத் தசம எண்ணாக மாற்றவும்:",
    q_roman: "ரோமன் எண்கள் — விடையை எண்ணாகத் தருக:",
    q_clock: "கடிகாரம் காட்டும் நேரம் என்ன? இலக்கங்களாக உள்ளிடவும் (3:15 → 315).",
    q_odd: "இவற்றில் வித்தியாசமானது எது?", q_count_tri: "இந்தப் படத்தில் எத்தனை முக்கோணங்கள்?",
    q_count_sq: "இந்தப் படத்தில் எத்தனை சதுரங்கள்?", q_dots: "இரண்டு பகடைகளிலும் மொத்தம் எத்தனை புள்ளிகள்?",
    q_mem_show: "நினைவில் வையுங்கள்! விரைவில் மறையும்.", q_mem_code: "நீங்கள் பார்த்த குறியீட்டை உள்ளிடவும்:", q_mem_third: "மூன்றாவது இலக்கம் எது?",
    q_mem_order: "எந்த வரிசை காட்டப்பட்டது?", q_mem_second: "இரண்டாவது சின்னம் எது?",
    q_mem_sum: "பார்த்த இலக்கங்களின் கூட்டுத்தொகை என்ன?", q_mem_max: "மிகப்பெரிய இலக்கம் எது?",
    q_mem_reverse: "பார்த்த குறியீட்டைத் தலைகீழாக உள்ளிடவும்:", q_mem_last: "கடைசி அம்புக்குறி எது?",
    q_oddword: "பொருந்தாத சொல் எது?", q_opposite: "'{w}' என்பதன் எதிர்ச்சொல்?", q_scramble: "ஓடுகளை வரிசைப்படுத்தி ஒரு சொல்லை உருவாக்குங்கள்:",
     
     };

  S.te = {
    appName: "లోపలి శత్రువు", appSub: "డిటెక్టివ్ · పజిల్ · ద్రోహం",
     nameLabel: "మీ పేరు", namePh: "ఉదా: అమల్",
      howTo: "ఎలా ఆడాలి", gotIt: "అర్థమైంది",
    
    
    
    
    
    
    menu: "మెనూ", language: "భాష", sound: "శబ్దం", on: "ఆన్", off: "ఆఫ్", mainMenu: "ప్రధాన మెనూ (పురోగతి సేవ్ అయింది)", close: "మూసివేయి",
       locked: "తాళం వేసి ఉంది", 
         
    
    
    
    
    
    
     pinN: "పిన్ {n}", you: "మీరు",   
     
      correct: "సరైనది! పిన్ తెరుచుకుంది.", 
    wrong: "తప్పు — ఒక ఫ్యూజ్ పోయింది ⚡", 
      
     
    tapTiles: "టైల్స్‌ను సరైన క్రమంలో తాకండి", clear: "చెరిపివేయి", submit: "సమర్పించు", memReplay: "మళ్ళీ చూపించు", memForgot: "మర్చిపోయారా?",
       
       
     
      
     
        
       
       
       
      
    f_glasses_yes: "శత్రువు కళ్ళద్దాలు పెట్టుకుంటారు.", f_glasses_no: "శత్రువు కళ్ళద్దాలు పెట్టుకోరు.",
    f_hand_left: "శత్రువు ఎడమచేతి వాటం గలవారు.", f_hand_right: "శత్రువు కుడిచేతి వాటం గలవారు.",
    f_night_archive: "నిన్న రాత్రి శత్రువు ఆర్కైవ్‌లో ఉన్నారు.", f_night_lab: "నిన్న రాత్రి శత్రువు ప్రయోగశాలలో ఉన్నారు.",
    f_night_canteen: "నిన్న రాత్రి శత్రువు క్యాంటీన్‌లో ఉన్నారు.", f_night_parking: "నిన్న రాత్రి శత్రువు పార్కింగ్‌లో ఉన్నారు.",
    f_colour_red: "శత్రువుకు ఇష్టమైన రంగు ఎరుపు.", f_colour_blue: "శత్రువుకు ఇష్టమైన రంగు నీలం.",
    f_colour_green: "శత్రువుకు ఇష్టమైన రంగు ఆకుపచ్చ.", f_colour_yellow: "శత్రువుకు ఇష్టమైన రంగు పసుపు.",
    f_shoes_sneakers: "శత్రువు స్నీకర్స్ వేసుకుంటారు.", f_shoes_boots: "శత్రువు బూట్లు వేసుకుంటారు.", f_shoes_sandals: "శత్రువు చెప్పులు వేసుకుంటారు.",
    
      
       
    ev_cipher: "ఒక రహస్య చీటీ. కీ పట్టికను ఉపయోగించి సంఖ్యను కనుగొనండి.",
    ev_tap: "గోడపై తట్టడాలు. ప్రతి తట్టుల గుంపు ఒక అంకె. కోడ్ నమోదు చేయండి.",
    ev_photo: "చిరిగిన ఫోటో. రెండు ముక్కలను తాకి స్థానం మార్చి, గీత తెగకుండా కలపండి.",
    ev_cctv: "సీసీటీవీ చిత్రాలు. మొదటి సమయం నుండి చివరి వరకు గడియారాలను క్రమంగా తాకండి.",
    ev_print: "తాళంపై దొరికిన వేలిముద్రతో సరిపోయేది ఏది?",
    check: "తనిఖీ చేయి", 
     
     skip: "వదిలేయి",  
     
     yes: "నిందించు", no: "వద్దు",
     
     
       
    playAgain: "కొత్త దర్యాప్తు", 
    cat_riddle: "పొడుపు కథ", cat_math: "గణితం", cat_sequence: "శ్రేణి", cat_logic: "గుర్తులు", cat_cipher: "కోడ్",
    cat_word: "పదాలు", cat_visual: "దృశ్యం", cat_memory: "జ్ఞాపకశక్తి", cat_clock: "గడియారం",
    q_seq: "తప్పిపోయిన సంఖ్యను కనుగొనండి:", q_calc: "సమాధానం కనుగొనండి:", q_sym: "ప్రతి గుర్తు ఒక సంఖ్య. సమాధానం కనుగొనండి:",
    q_code: "నియమాన్ని కనిపెట్టి, తప్పిపోయిన విలువను కనుగొనండి:", q_binary: "ఈ బైనరీ సంఖ్యను దశాంశ సంఖ్యగా మార్చండి:",
    q_roman: "రోమన్ అంకెలు — సమాధానాన్ని సంఖ్యగా ఇవ్వండి:",
    q_clock: "గడియారం చూపే సమయం ఎంత? అంకెలుగా నమోదు చేయండి (3:15 → 315).",
    q_odd: "వీటిలో భిన్నమైనది ఏది?", q_count_tri: "ఈ చిత్రంలో ఎన్ని త్రిభుజాలు ఉన్నాయి?",
    q_count_sq: "ఈ చిత్రంలో ఎన్ని చతురస్రాలు ఉన్నాయి?", q_dots: "రెండు పాచికలపై కలిపి మొత్తం ఎన్ని చుక్కలు?",
    q_mem_show: "గుర్తుంచుకోండి! త్వరలో మాయమవుతుంది.", q_mem_code: "మీరు చూసిన కోడ్ నమోదు చేయండి:", q_mem_third: "మూడవ అంకె ఏది?",
    q_mem_order: "ఏ క్రమం చూపించబడింది?", q_mem_second: "రెండవ గుర్తు ఏది?",
    q_mem_sum: "చూసిన అంకెల మొత్తం ఎంత?", q_mem_max: "అతిపెద్ద అంకె ఏది?",
    q_mem_reverse: "చూసిన కోడ్‌ను తిరగేసి నమోదు చేయండి:", q_mem_last: "చివరి బాణం ఏది?",
    q_oddword: "సరిపోని పదం ఏది?", q_opposite: "'{w}'కి వ్యతిరేక పదం?", q_scramble: "టైల్స్‌ను క్రమంలో పెట్టి ఒక పదం తయారు చేయండి:",
     
     };

  S.kn = {
    appName: "ಒಳಗಿನ ಶತ್ರು", appSub: "ಪತ್ತೇದಾರಿ · ಒಗಟು · ದ್ರೋಹ",
     nameLabel: "ನಿಮ್ಮ ಹೆಸರು", namePh: "ಉದಾ: ಅಮಲ್",
      howTo: "ಆಡುವುದು ಹೇಗೆ", gotIt: "ಅರ್ಥವಾಯಿತು",
    
    
    
    
    
    
    menu: "ಮೆನು", language: "ಭಾಷೆ", sound: "ಧ್ವನಿ", on: "ಆನ್", off: "ಆಫ್", mainMenu: "ಮುಖ್ಯ ಮೆನು (ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ)", close: "ಮುಚ್ಚು",
       locked: "ಬೀಗ ಹಾಕಿದೆ", 
         
    
    
    
    
    
    
     pinN: "ಪಿನ್ {n}", you: "ನೀವು",   
     
      correct: "ಸರಿ! ಪಿನ್ ತೆರೆಯಿತು.", 
    wrong: "ತಪ್ಪು — ಒಂದು ಫ್ಯೂಸ್ ಹೋಯಿತು ⚡", 
      
     
    tapTiles: "ಟೈಲ್‌ಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಸ್ಪರ್ಶಿಸಿ", clear: "ಅಳಿಸಿ", submit: "ಸಲ್ಲಿಸಿ", memReplay: "ಮತ್ತೆ ತೋರಿಸು", memForgot: "ಮರೆತಿರಾ?",
       
       
     
      
     
        
       
       
       
      
    f_glasses_yes: "ಶತ್ರು ಕನ್ನಡಕ ಧರಿಸುತ್ತಾರೆ.", f_glasses_no: "ಶತ್ರು ಕನ್ನಡಕ ಧರಿಸುವುದಿಲ್ಲ.",
    f_hand_left: "ಶತ್ರು ಎಡಗೈ ಬಳಸುವವರು.", f_hand_right: "ಶತ್ರು ಬಲಗೈ ಬಳಸುವವರು.",
    f_night_archive: "ನಿನ್ನೆ ರಾತ್ರಿ ಶತ್ರು ದಾಖಲೆ ಕೋಣೆಯಲ್ಲಿದ್ದರು.", f_night_lab: "ನಿನ್ನೆ ರಾತ್ರಿ ಶತ್ರು ಪ್ರಯೋಗಾಲಯದಲ್ಲಿದ್ದರು.",
    f_night_canteen: "ನಿನ್ನೆ ರಾತ್ರಿ ಶತ್ರು ಕ್ಯಾಂಟೀನ್‌ನಲ್ಲಿದ್ದರು.", f_night_parking: "ನಿನ್ನೆ ರಾತ್ರಿ ಶತ್ರು ಪಾರ್ಕಿಂಗ್‌ನಲ್ಲಿದ್ದರು.",
    f_colour_red: "ಶತ್ರುವಿನ ಇಷ್ಟದ ಬಣ್ಣ ಕೆಂಪು.", f_colour_blue: "ಶತ್ರುವಿನ ಇಷ್ಟದ ಬಣ್ಣ ನೀಲಿ.",
    f_colour_green: "ಶತ್ರುವಿನ ಇಷ್ಟದ ಬಣ್ಣ ಹಸಿರು.", f_colour_yellow: "ಶತ್ರುವಿನ ಇಷ್ಟದ ಬಣ್ಣ ಹಳದಿ.",
    f_shoes_sneakers: "ಶತ್ರು ಸ್ನೀಕರ್ಸ್ ಧರಿಸುತ್ತಾರೆ.", f_shoes_boots: "ಶತ್ರು ಬೂಟು ಧರಿಸುತ್ತಾರೆ.", f_shoes_sandals: "ಶತ್ರು ಚಪ್ಪಲಿ ಧರಿಸುತ್ತಾರೆ.",
    
      
       
    ev_cipher: "ಒಂದು ರಹಸ್ಯ ಚೀಟಿ. ಕೀ ಪಟ್ಟಿ ಬಳಸಿ ಸಂಖ್ಯೆಯನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ.",
    ev_tap: "ಗೋಡೆಯ ಮೇಲೆ ತಟ್ಟುವಿಕೆಗಳು. ಪ್ರತಿ ತಟ್ಟುವಿಕೆಯ ಗುಂಪು ಒಂದು ಅಂಕೆ. ಕೋಡ್ ನಮೂದಿಸಿ.",
    ev_photo: "ಹರಿದ ಫೋಟೋ. ಎರಡು ತುಂಡುಗಳನ್ನು ಸ್ಪರ್ಶಿಸಿ ಸ್ಥಾನ ಬದಲಿಸಿ, ಗೆರೆ ತುಂಡಾಗದಂತೆ ಜೋಡಿಸಿ.",
    ev_cctv: "ಸಿಸಿಟಿವಿ ಚಿತ್ರಗಳು. ಮೊದಲ ಸಮಯದಿಂದ ಕೊನೆಯವರೆಗೆ ಗಡಿಯಾರಗಳನ್ನು ಕ್ರಮವಾಗಿ ಸ್ಪರ್ಶಿಸಿ.",
    ev_print: "ಬೀಗದ ಮೇಲೆ ಸಿಕ್ಕ ಬೆರಳಚ್ಚಿಗೆ ಹೊಂದುವುದು ಯಾವುದು?",
    check: "ಪರಿಶೀಲಿಸಿ", 
     
     skip: "ಬಿಟ್ಟುಬಿಡಿ",  
     
     yes: "ಆರೋಪಿಸಿ", no: "ಬೇಡ",
     
     
       
    playAgain: "ಹೊಸ ತನಿಖೆ", 
    cat_riddle: "ಒಗಟು", cat_math: "ಗಣಿತ", cat_sequence: "ಸರಣಿ", cat_logic: "ಚಿಹ್ನೆಗಳು", cat_cipher: "ಕೋಡ್",
    cat_word: "ಪದಗಳು", cat_visual: "ದೃಶ್ಯ", cat_memory: "ನೆನಪು", cat_clock: "ಗಡಿಯಾರ",
    q_seq: "ಕಾಣೆಯಾದ ಸಂಖ್ಯೆಯನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ:", q_calc: "ಉತ್ತರ ಕಂಡುಹಿಡಿಯಿರಿ:", q_sym: "ಪ್ರತಿ ಚಿಹ್ನೆಯೂ ಒಂದು ಸಂಖ್ಯೆ. ಉತ್ತರ ಕಂಡುಹಿಡಿಯಿರಿ:",
    q_code: "ನಿಯಮವನ್ನು ಕಂಡುಹಿಡಿದು, ಕಾಣೆಯಾದ ಮೌಲ್ಯವನ್ನು ಹುಡುಕಿ:", q_binary: "ಈ ಬೈನರಿ ಸಂಖ್ಯೆಯನ್ನು ದಶಮಾಂಶ ಸಂಖ್ಯೆಗೆ ಬದಲಿಸಿ:",
    q_roman: "ರೋಮನ್ ಅಂಕಿಗಳು — ಉತ್ತರವನ್ನು ಸಂಖ್ಯೆಯಾಗಿ ನೀಡಿ:",
    q_clock: "ಗಡಿಯಾರ ತೋರಿಸುವ ಸಮಯ ಎಷ್ಟು? ಅಂಕೆಗಳಾಗಿ ನಮೂದಿಸಿ (3:15 → 315).",
    q_odd: "ಇವುಗಳಲ್ಲಿ ಭಿನ್ನವಾದದ್ದು ಯಾವುದು?", q_count_tri: "ಈ ಚಿತ್ರದಲ್ಲಿ ಎಷ್ಟು ತ್ರಿಕೋನಗಳಿವೆ?",
    q_count_sq: "ಈ ಚಿತ್ರದಲ್ಲಿ ಎಷ್ಟು ಚೌಕಗಳಿವೆ?", q_dots: "ಎರಡೂ ದಾಳಗಳಲ್ಲಿ ಒಟ್ಟು ಎಷ್ಟು ಚುಕ್ಕೆಗಳು?",
    q_mem_show: "ನೆನಪಿಟ್ಟುಕೊಳ್ಳಿ! ಬೇಗ ಮಾಯವಾಗುತ್ತದೆ.", q_mem_code: "ನೀವು ನೋಡಿದ ಕೋಡ್ ನಮೂದಿಸಿ:", q_mem_third: "ಮೂರನೇ ಅಂಕೆ ಯಾವುದು?",
    q_mem_order: "ಯಾವ ಕ್ರಮ ತೋರಿಸಲಾಯಿತು?", q_mem_second: "ಎರಡನೇ ಚಿಹ್ನೆ ಯಾವುದು?",
    q_mem_sum: "ನೋಡಿದ ಅಂಕೆಗಳ ಮೊತ್ತ ಎಷ್ಟು?", q_mem_max: "ಅತಿ ದೊಡ್ಡ ಅಂಕೆ ಯಾವುದು?",
    q_mem_reverse: "ನೋಡಿದ ಕೋಡ್ ಅನ್ನು ತಿರುಗುಮುರುಗಾಗಿ ನಮೂದಿಸಿ:", q_mem_last: "ಕೊನೆಯ ಬಾಣ ಯಾವುದು?",
    q_oddword: "ಹೊಂದದ ಪದ ಯಾವುದು?", q_opposite: "'{w}' ಪದದ ವಿರುದ್ಧಾರ್ಥಕ?", q_scramble: "ಟೈಲ್‌ಗಳನ್ನು ಕ್ರಮಗೊಳಿಸಿ ಒಂದು ಪದ ರಚಿಸಿ:",
     
     };

  var EXT = {};
  EXT.en = {
    q_clock_add: "What time will the clock show {h} h {m} min later? Type digits (3:15 → 315).",
    q_lock: "Crack the {n}-digit lock. All digits are different.",
    lock_legend: "🟢 right digit, right place · 🟡 right digit, wrong place · ❌ nothing right",
    q_matrix: "Every row follows the same rule. Find ?",
    q_count_star: "How many stars ★ are in the picture?",
    q_mem_kth: "What was digit number {k}?", q_mem_kth_sym: "What was symbol number {k}?",
    q_mem_count: "How many times did the digit {x} appear?",
    q_letters: "A=1, B=2 … Z=26. Add up the letters:", q_shift: "Every digit changes by the same rule. Find ?",
    cat_lock: "Lock", cat_matrix: "Matrix",
      
     score: "Score", best: "Best",  
      timeUp: "Time's up! You lost a life.", 
      
    
    
         
         
       
       
     pts: "+{n} pts",
       
       
     
       
       
     
     
     
     
     
       
        
       
      
        
     mpConnecting: "Connecting…", 
      
     
    
     
       
        
      
       
     };
  EXT.ml = {
    q_clock_add: "{h} മണിക്കൂർ {m} മിനിറ്റ് കഴിഞ്ഞാൽ ക്ലോക്കിൽ സമയം എത്ര? അക്കങ്ങളായി നൽകുക (3:15 → 315).",
    q_lock: "{n} അക്ക പൂട്ട് തുറക്കുക. എല്ലാ അക്കങ്ങളും വ്യത്യസ്തം.",
    lock_legend: "🟢 ശരിയായ അക്കം, ശരിയായ സ്ഥാനം · 🟡 ശരിയായ അക്കം, തെറ്റായ സ്ഥാനം · ❌ ഒന്നും ശരിയല്ല",
    q_matrix: "എല്ലാ വരികളും ഒരേ നിയമം പാലിക്കുന്നു. ? കണ്ടെത്തുക",
    q_count_star: "ചിത്രത്തിൽ എത്ര നക്ഷത്രങ്ങൾ ★ ഉണ്ട്?",
    q_mem_kth: "{k}-ാമത്തെ അക്കം ഏതായിരുന്നു?", q_mem_kth_sym: "{k}-ാമത്തെ ചിഹ്നം ഏതായിരുന്നു?",
    q_mem_count: "{x} എന്ന അക്കം എത്ര തവണ വന്നു?",
    q_letters: "A=1, B=2 … Z=26. അക്ഷരങ്ങളുടെ വിലകൾ കൂട്ടുക:", q_shift: "ഓരോ അക്കവും ഒരേ നിയമപ്രകാരം മാറുന്നു. ? കണ്ടെത്തുക",
    cat_lock: "പൂട്ട്", cat_matrix: "മാട്രിക്സ്",
      
     score: "സ്കോർ", best: "മികച്ചത്",  
      timeUp: "സമയം കഴിഞ്ഞു! ഒരു ജീവൻ പോയി.", 
      
    
    
         
         
       
       
     pts: "+{n} പോയിന്റ്",
       
       
     
       
       
     
     
     
     
     
       
        
       
      
        
     mpConnecting: "ബന്ധിപ്പിക്കുന്നു…", 
      
     
    
     
       
        
      
       
     };
  EXT.ta = {
    q_clock_add: "{h} மணி {m} நிமிடம் கழித்து கடிகாரம் என்ன நேரம் காட்டும்? இலக்கங்களாக உள்ளிடவும் (3:15 → 315).",
    q_lock: "{n} இலக்கப் பூட்டைத் திறக்கவும். எல்லா இலக்கங்களும் வெவ்வேறு.",
    lock_legend: "🟢 சரியான இலக்கம், சரியான இடம் · 🟡 சரியான இலக்கம், தவறான இடம் · ❌ எதுவும் சரியில்லை",
    q_matrix: "ஒவ்வொரு வரிசையும் ஒரே விதியைப் பின்பற்றுகிறது. ? கண்டுபிடிக்கவும்",
    q_count_star: "படத்தில் எத்தனை நட்சத்திரங்கள் ★ உள்ளன?",
    q_mem_kth: "{k}-வது இலக்கம் எது?", q_mem_kth_sym: "{k}-வது சின்னம் எது?",
    q_mem_count: "{x} என்ற இலக்கம் எத்தனை முறை வந்தது?",
    q_letters: "A=1, B=2 … Z=26. எழுத்துகளின் மதிப்பைக் கூட்டவும்:", q_shift: "ஒவ்வொரு இலக்கமும் ஒரே விதிப்படி மாறுகிறது. ? கண்டுபிடிக்கவும்",
    cat_lock: "பூட்டு", cat_matrix: "அணி",
      
     score: "மதிப்பெண்", best: "சிறந்தது",  
      timeUp: "நேரம் முடிந்தது! ஒரு உயிர் போனது.", 
      
    
    
         
         
       
       
     pts: "+{n} புள்ளிகள்",
       
       
     
       
       
     
     
     
     
     
       
        
       
      
        
     mpConnecting: "இணைக்கிறது…", 
      
     
    
     
       
        
      
       
     };
  EXT.te = {
    q_clock_add: "{h} గంటల {m} నిమిషాల తర్వాత గడియారం ఏ సమయం చూపిస్తుంది? అంకెలుగా నమోదు చేయండి (3:15 → 315).",
    q_lock: "{n} అంకెల తాళాన్ని తెరవండి. అన్ని అంకెలు వేర్వేరు.",
    lock_legend: "🟢 సరైన అంకె, సరైన స్థానం · 🟡 సరైన అంకె, తప్పు స్థానం · ❌ ఏదీ సరికాదు",
    q_matrix: "ప్రతి వరుస ఒకే నియమాన్ని పాటిస్తుంది. ? కనుగొనండి",
    q_count_star: "చిత్రంలో ఎన్ని నక్షత్రాలు ★ ఉన్నాయి?",
    q_mem_kth: "{k}వ అంకె ఏది?", q_mem_kth_sym: "{k}వ గుర్తు ఏది?",
    q_mem_count: "{x} అనే అంకె ఎన్నిసార్లు వచ్చింది?",
    q_letters: "A=1, B=2 … Z=26. అక్షరాల విలువలను కూడండి:", q_shift: "ప్రతి అంకె ఒకే నియమం ప్రకారం మారుతుంది. ? కనుగొనండి",
    cat_lock: "తాళం", cat_matrix: "మాత్రిక",
      
     score: "స్కోరు", best: "అత్యుత్తమం",  
      timeUp: "సమయం అయిపోయింది! ఒక ప్రాణం పోయింది.", 
      
    
    
         
         
       
       
     pts: "+{n} పాయింట్లు",
       
       
     
       
       
     
     
     
     
     
       
        
       
      
        
     mpConnecting: "కనెక్ట్ అవుతోంది…", 
      
     
    
     
       
        
      
       
     };
  EXT.kn = {
    q_clock_add: "{h} ಗಂಟೆ {m} ನಿಮಿಷದ ನಂತರ ಗಡಿಯಾರ ಯಾವ ಸಮಯ ತೋರಿಸುತ್ತದೆ? ಅಂಕೆಗಳಾಗಿ ನಮೂದಿಸಿ (3:15 → 315).",
    q_lock: "{n} ಅಂಕಿಯ ಬೀಗವನ್ನು ತೆರೆಯಿರಿ. ಎಲ್ಲಾ ಅಂಕೆಗಳು ಬೇರೆ ಬೇರೆ.",
    lock_legend: "🟢 ಸರಿಯಾದ ಅಂಕೆ, ಸರಿಯಾದ ಸ್ಥಾನ · 🟡 ಸರಿಯಾದ ಅಂಕೆ, ತಪ್ಪು ಸ್ಥಾನ · ❌ ಯಾವುದೂ ಸರಿಯಿಲ್ಲ",
    q_matrix: "ಪ್ರತಿ ಸಾಲೂ ಒಂದೇ ನಿಯಮವನ್ನು ಪಾಲಿಸುತ್ತದೆ. ? ಕಂಡುಹಿಡಿಯಿರಿ",
    q_count_star: "ಚಿತ್ರದಲ್ಲಿ ಎಷ್ಟು ನಕ್ಷತ್ರಗಳು ★ ಇವೆ?",
    q_mem_kth: "{k}ನೇ ಅಂಕೆ ಯಾವುದು?", q_mem_kth_sym: "{k}ನೇ ಚಿಹ್ನೆ ಯಾವುದು?",
    q_mem_count: "{x} ಅಂಕೆ ಎಷ್ಟು ಬಾರಿ ಬಂತು?",
    q_letters: "A=1, B=2 … Z=26. ಅಕ್ಷರಗಳ ಮೌಲ್ಯಗಳನ್ನು ಕೂಡಿಸಿ:", q_shift: "ಪ್ರತಿ ಅಂಕೆಯೂ ಒಂದೇ ನಿಯಮದಂತೆ ಬದಲಾಗುತ್ತದೆ. ? ಕಂಡುಹಿಡಿಯಿರಿ",
    cat_lock: "ಬೀಗ", cat_matrix: "ಮ್ಯಾಟ್ರಿಕ್ಸ್",
      
     score: "ಅಂಕ", best: "ಅತ್ಯುತ್ತಮ",  
      timeUp: "ಸಮಯ ಮುಗಿಯಿತು! ಒಂದು ಜೀವ ಹೋಯಿತು.", 
      
    
    
         
         
       
       
     pts: "+{n} ಅಂಕ",
       
       
     
       
       
     
     
     
     
     
       
        
       
      
        
     mpConnecting: "ಸಂಪರ್ಕಿಸುತ್ತಿದೆ…", 
      
     
    
     
       
        
      
       
     };
  Object.keys(EXT).forEach(function (l) { Object.keys(EXT[l]).forEach(function (k) { S[l][k] = EXT[l][k]; }); });

  /* round 4 extras */
  S.en.fSkip = "Pin {n} skipped with a card."; S.en.mpClaim = "{name} is on it"; S.en.mpOnIt = "I'm on it";
  S.ml.fSkip = "കാർഡ് ഉപയോഗിച്ച് പിൻ {n} ഒഴിവാക്കി."; S.ml.mpClaim = "{name} ഇത് ചെയ്യുന്നു"; S.ml.mpOnIt = "ഞാൻ നോക്കാം";
  S.ta.fSkip = "அட்டையால் பின் {n} தவிர்க்கப்பட்டது."; S.ta.mpClaim = "{name} இதைச் செய்கிறார்"; S.ta.mpOnIt = "நான் பார்க்கிறேன்";
  S.te.fSkip = "కార్డుతో పిన్ {n} దాటవేయబడింది."; S.te.mpClaim = "{name} దీన్ని చేస్తున్నారు"; S.te.mpOnIt = "నేను చూస్తాను";
  S.kn.fSkip = "ಕಾರ್ಡ್ ಬಳಸಿ ಪಿನ್ {n} ಬಿಡಲಾಗಿದೆ."; S.kn.mpClaim = "{name} ಇದನ್ನು ಮಾಡುತ್ತಿದ್ದಾರೆ"; S.kn.mpOnIt = "ನಾನು ನೋಡುತ್ತೇನೆ";
  /* ---- Infinite Reasoning mode + reasoning generators (ta/te/kn: machine-quality, need native review) ---- */
  var RX = {};
  RX.en = {
     
    modeReason: "Infinite Reasoning", modeReasonSub: "Pure logic puzzles. Endless levels, timers, crowns",
    q_order: "From the clues, who is number {p} from the top?", order_legend: "A > B: A is above B · B = A + 2: B is 2 places below A",
    q_liar: "😇 always tells the truth, 🤥 always lies. Type the numbers of all liars (smallest first). No liars? Type 0.",
    liar_legend: "1: 2 = 🤥 → person 1 says 2 is a liar · 2 = 3 → same type · 2 ≠ 3 → different · 🤥 × 2 → exactly 2 liars",
    q_syl: "If these are true, is the last line definitely true?",
    s_all: "All {a} are {b}.", s_no: "No {a} is {b}.", s_some: "Some {a} are {b}.", s_somenot: "Some {a} are not {b}.",
    q_grid: "Each person has exactly one of each. Who has {x}?", grid_legend: "↔ same person · ✗ not the same person",
    cat_order: "Ranking", cat_liar: "Truth & lies", cat_syllog: "Syllogism", cat_grid: "Grid logic", r_yes: "Yes, definitely", r_no: "Not necessarily",
    r_title: "Infinite Reasoning", r_level: "Level {n}", r_play: "Play level {n}", r_streak: "Streak", r_bestStreak: "Best streak", r_points: "Points",
    r_bestTime: "Best time", r_time: "Time", r_correct: "+{n} pts in {t}s", r_wrong: "Not quite — try again", r_timeout: "Time's up! New puzzle, same level.",
    r_next: "Next level →", r_newBest: "New best time for this level!", r_crowns: "Crowns & badges",
    cr_bronze: "Bronze crown", cr_silver: "Silver crown", cr_gold: "Gold crown", cr_diamond: "Diamond crown", cr_mythic: "Mythic crown",
    b_streak: "{n} in a row", b_daily: "{n}-day streak", r_newCrown: "New: {x}!", r_daily: "Daily challenge", r_dailySub: "5 puzzles, the same for everyone today",
    r_dailyDone: "Today's challenge done: {s} pts. Come back tomorrow!", r_dayStreak: "{n}-day streak", r_dailyQ: "Daily {i}/{n}", r_back: "← Back",
    r_live: "Live board", r_liveSub: "Players in Infinite Reasoning right now", r_liveOff: "Live board needs an internet connection",
    r_nextCrown: "Next: {x} at level {n}", r_welcome: "Welcome back, {name}! Level {n} is waiting.", r_hard: "Difficulty", r_quit: "Stop"
  };
  RX.ml = {
     
    modeReason: "അനന്ത യുക്തി", modeReasonSub: "ശുദ്ധമായ ലോജിക് പസിലുകൾ. അവസാനമില്ലാത്ത ലെവലുകൾ, ടൈമർ, കിരീടങ്ങൾ",
    q_order: "സൂചനകൾ വെച്ച് മുകളിൽ നിന്ന് {p}-ാം സ്ഥാനത്ത് ആര്?", order_legend: "A > B: A, B-യുടെ മുകളിൽ · B = A + 2: B, A-യെക്കാൾ 2 സ്ഥാനം താഴെ",
    q_liar: "😇 എപ്പോഴും സത്യം പറയും, 🤥 എപ്പോഴും കള്ളം പറയും. എല്ലാ കള്ളന്മാരുടെയും നമ്പറുകൾ ടൈപ്പ് ചെയ്യൂ (ചെറുത് ആദ്യം). ആരുമില്ലെങ്കിൽ 0.",
    liar_legend: "1: 2 = 🤥 → 1 പറയുന്നു 2 കള്ളനാണ് · 2 = 3 → ഒരേ തരം · 2 ≠ 3 → വ്യത്യസ്തം · 🤥 × 2 → കൃത്യം 2 കള്ളന്മാർ",
    q_syl: "ഇവയെല്ലാം സത്യമാണെങ്കിൽ, അവസാന വരി ഉറപ്പായും സത്യമാണോ?",
    s_all: "എല്ലാ {a}-ഉം {b} ആണ്.", s_no: "ഒരു {a}-ഉം {b} അല്ല.", s_some: "ചില {a} {b} ആണ്.", s_somenot: "ചില {a} {b} അല്ല.",
    q_grid: "ഓരോരുത്തർക്കും ഓരോ തരത്തിലും കൃത്യം ഒന്ന് വീതം. {x} ആരുടേതാണ്?", grid_legend: "↔ ഒരേ ആൾ · ✗ ഒരേ ആളല്ല",
    cat_order: "സ്ഥാനക്രമം", cat_liar: "സത്യവും കള്ളവും", cat_syllog: "നിഗമനം", cat_grid: "ഗ്രിഡ് ലോജിക്", r_yes: "അതെ, ഉറപ്പ്", r_no: "ഉറപ്പില്ല",
    r_title: "അനന്ത യുക്തി", r_level: "ലെവൽ {n}", r_play: "ലെവൽ {n} കളിക്കൂ", r_streak: "തുടർച്ച", r_bestStreak: "മികച്ച തുടർച്ച", r_points: "പോയിന്റ്",
    r_bestTime: "മികച്ച സമയം", r_time: "സമയം", r_correct: "{t} സെക്കൻഡിൽ +{n} പോയിന്റ്", r_wrong: "ശരിയായില്ല — വീണ്ടും ശ്രമിക്കൂ", r_timeout: "സമയം കഴിഞ്ഞു! അതേ ലെവലിൽ പുതിയ പസിൽ.",
    r_next: "അടുത്ത ലെവൽ →", r_newBest: "ഈ ലെവലിലെ പുതിയ മികച്ച സമയം!", r_crowns: "കിരീടങ്ങളും ബാഡ്ജുകളും",
    cr_bronze: "വെങ്കല കിരീടം", cr_silver: "വെള്ളി കിരീടം", cr_gold: "സ്വർണ കിരീടം", cr_diamond: "വജ്ര കിരീടം", cr_mythic: "ഇതിഹാസ കിരീടം",
    b_streak: "തുടർച്ചയായി {n}", b_daily: "{n} ദിവസം തുടർച്ച", r_newCrown: "പുതിയത്: {x}!", r_daily: "ഇന്നത്തെ ചലഞ്ച്", r_dailySub: "5 പസിലുകൾ, ഇന്ന് എല്ലാവർക്കും ഒരേത്",
    r_dailyDone: "ഇന്നത്തെ ചലഞ്ച് കഴിഞ്ഞു: {s} പോയിന്റ്. നാളെ വരൂ!", r_dayStreak: "{n} ദിവസം തുടർച്ച", r_dailyQ: "ഡെയ്‌ലി {i}/{n}", r_back: "← തിരികെ",
    r_live: "ലൈവ് ബോർഡ്", r_liveSub: "ഇപ്പോൾ അനന്ത യുക്തി കളിക്കുന്നവർ", r_liveOff: "ലൈവ് ബോർഡിന് ഇന്റർനെറ്റ് വേണം",
    r_nextCrown: "അടുത്തത്: ലെവൽ {n}-ൽ {x}", r_welcome: "തിരികെ സ്വാഗതം, {name}! ലെവൽ {n} കാത്തിരിക്കുന്നു.", r_hard: "കാഠിന്യം", r_quit: "നിർത്തുക"
  };
  RX.ta = {
     
    modeReason: "முடிவில்லா தர்க்கம்", modeReasonSub: "தூய தர்க்கப் புதிர்கள். முடிவில்லா நிலைகள், நேரம், கிரீடங்கள்",
    q_order: "குறிப்புகளின்படி மேலிருந்து {p}-வது இடத்தில் யார்?", order_legend: "A > B: A, B-க்கு மேலே · B = A + 2: B, A-வை விட 2 இடம் கீழே",
    q_liar: "😇 எப்போதும் உண்மை சொல்வார், 🤥 எப்போதும் பொய் சொல்வார். எல்லா பொய்யர்களின் எண்களையும் தட்டச்சு செய்யவும் (சிறியது முதலில்). யாருமில்லை என்றால் 0.",
    liar_legend: "1: 2 = 🤥 → 2 பொய்யர் என்று 1 சொல்கிறார் · 2 = 3 → ஒரே வகை · 2 ≠ 3 → வேறு வகை · 🤥 × 2 → சரியாக 2 பொய்யர்கள்",
    q_syl: "இவை அனைத்தும் உண்மையானால், கடைசி வரி நிச்சயமாக உண்மையா?",
    s_all: "எல்லா {a}-களும் {b}.", s_no: "எந்த {a}-வும் {b} அல்ல.", s_some: "சில {a}-கள் {b}.", s_somenot: "சில {a}-கள் {b} அல்ல.",
    q_grid: "ஒவ்வொருவரிடமும் ஒவ்வொரு வகையிலும் சரியாக ஒன்று. {x} யாரிடம்?", grid_legend: "↔ அதே நபர் · ✗ அதே நபர் அல்ல",
    cat_order: "வரிசை", cat_liar: "உண்மையும் பொய்யும்", cat_syllog: "முடிவு", cat_grid: "கட்ட தர்க்கம்", r_yes: "ஆம், நிச்சயம்", r_no: "நிச்சயமில்லை",
    r_title: "முடிவில்லா தர்க்கம்", r_level: "நிலை {n}", r_play: "நிலை {n} விளையாடு", r_streak: "தொடர்", r_bestStreak: "சிறந்த தொடர்", r_points: "புள்ளிகள்",
    r_bestTime: "சிறந்த நேரம்", r_time: "நேரம்", r_correct: "{t} விநாடியில் +{n} புள்ளிகள்", r_wrong: "சரியில்லை — மீண்டும் முயலுங்கள்", r_timeout: "நேரம் முடிந்தது! அதே நிலையில் புதிய புதிர்.",
    r_next: "அடுத்த நிலை →", r_newBest: "இந்த நிலைக்கான புதிய சிறந்த நேரம்!", r_crowns: "கிரீடங்களும் பதக்கங்களும்",
    cr_bronze: "வெண்கல கிரீடம்", cr_silver: "வெள்ளி கிரீடம்", cr_gold: "தங்க கிரீடம்", cr_diamond: "வைர கிரீடம்", cr_mythic: "புராண கிரீடம்",
    b_streak: "தொடர்ந்து {n}", b_daily: "{n} நாள் தொடர்", r_newCrown: "புதியது: {x}!", r_daily: "இன்றைய சவால்", r_dailySub: "5 புதிர்கள், இன்று அனைவருக்கும் ஒரே மாதிரி",
    r_dailyDone: "இன்றைய சவால் முடிந்தது: {s} புள்ளிகள். நாளை வாருங்கள்!", r_dayStreak: "{n} நாள் தொடர்", r_dailyQ: "தினசரி {i}/{n}", r_back: "← பின்செல்",
    r_live: "நேரலை பலகை", r_liveSub: "இப்போது விளையாடுபவர்கள்", r_liveOff: "நேரலை பலகைக்கு இணையம் தேவை",
    r_nextCrown: "அடுத்து: நிலை {n}-இல் {x}", r_welcome: "மீண்டும் வருக, {name}! நிலை {n} காத்திருக்கிறது.", r_hard: "கடினம்", r_quit: "நிறுத்து"
  };
  RX.te = {
     
    modeReason: "అనంత తర్కం", modeReasonSub: "స్వచ్ఛమైన తర్క పజిల్స్. అంతులేని స్థాయిలు, టైమర్, కిరీటాలు",
    q_order: "సూచనల ప్రకారం పై నుండి {p}వ స్థానంలో ఎవరు?", order_legend: "A > B: A, B కంటే పైన · B = A + 2: B, A కంటే 2 స్థానాలు కింద",
    q_liar: "😇 ఎప్పుడూ నిజం చెబుతారు, 🤥 ఎప్పుడూ అబద్ధం చెబుతారు. అబద్ధాలకోర్ల సంఖ్యలన్నీ టైప్ చేయండి (చిన్నది ముందు). ఎవరూ లేకపోతే 0.",
    liar_legend: "1: 2 = 🤥 → 2 అబద్ధాలకోరు అని 1 అంటారు · 2 = 3 → ఒకే రకం · 2 ≠ 3 → వేరు రకం · 🤥 × 2 → సరిగ్గా 2 అబద్ధాలకోర్లు",
    q_syl: "ఇవన్నీ నిజమైతే, చివరి వాక్యం ఖచ్చితంగా నిజమా?",
    s_all: "అన్ని {a} {b}.", s_no: "ఏ {a} కూడా {b} కాదు.", s_some: "కొన్ని {a} {b}.", s_somenot: "కొన్ని {a} {b} కాదు.",
    q_grid: "ప్రతి ఒక్కరికి ప్రతి రకంలో సరిగ్గా ఒకటి ఉంది. {x} ఎవరిది?", grid_legend: "↔ అదే వ్యక్తి · ✗ అదే వ్యక్తి కాదు",
    cat_order: "క్రమం", cat_liar: "నిజం & అబద్ధం", cat_syllog: "నిర్ధారణ", cat_grid: "గ్రిడ్ తర్కం", r_yes: "అవును, ఖచ్చితంగా", r_no: "ఖచ్చితం కాదు",
    r_title: "అనంత తర్కం", r_level: "స్థాయి {n}", r_play: "స్థాయి {n} ఆడండి", r_streak: "వరుస", r_bestStreak: "ఉత్తమ వరుస", r_points: "పాయింట్లు",
    r_bestTime: "ఉత్తమ సమయం", r_time: "సమయం", r_correct: "{t} సెకన్లలో +{n} పాయింట్లు", r_wrong: "సరి కాదు — మళ్ళీ ప్రయత్నించండి", r_timeout: "సమయం అయిపోయింది! అదే స్థాయిలో కొత్త పజిల్.",
    r_next: "తదుపరి స్థాయి →", r_newBest: "ఈ స్థాయికి కొత్త ఉత్తమ సమయం!", r_crowns: "కిరీటాలు & బ్యాడ్జీలు",
    cr_bronze: "కంచు కిరీటం", cr_silver: "వెండి కిరీటం", cr_gold: "బంగారు కిరీటం", cr_diamond: "వజ్ర కిరీటం", cr_mythic: "పౌరాణిక కిరీటం",
    b_streak: "వరుసగా {n}", b_daily: "{n} రోజుల వరుస", r_newCrown: "కొత్తది: {x}!", r_daily: "నేటి ఛాలెంజ్", r_dailySub: "5 పజిల్స్, ఈ రోజు అందరికీ ఒకటే",
    r_dailyDone: "నేటి ఛాలెంజ్ పూర్తైంది: {s} పాయింట్లు. రేపు రండి!", r_dayStreak: "{n} రోజుల వరుస", r_dailyQ: "డైలీ {i}/{n}", r_back: "← వెనక్కి",
    r_live: "లైవ్ బోర్డు", r_liveSub: "ఇప్పుడు ఆడుతున్నవారు", r_liveOff: "లైవ్ బోర్డుకు ఇంటర్నెట్ అవసరం",
    r_nextCrown: "తదుపరి: స్థాయి {n}లో {x}", r_welcome: "మళ్ళీ స్వాగతం, {name}! స్థాయి {n} ఎదురుచూస్తోంది.", r_hard: "కష్టం", r_quit: "ఆపండి"
  };
  RX.kn = {
     
    modeReason: "ಅನಂತ ತರ್ಕ", modeReasonSub: "ಶುದ್ಧ ತರ್ಕ ಒಗಟುಗಳು. ಕೊನೆಯಿಲ್ಲದ ಹಂತಗಳು, ಟೈಮರ್, ಕಿರೀಟಗಳು",
    q_order: "ಸುಳಿವುಗಳ ಪ್ರಕಾರ ಮೇಲಿನಿಂದ {p}ನೇ ಸ್ಥಾನದಲ್ಲಿ ಯಾರು?", order_legend: "A > B: A, B ಗಿಂತ ಮೇಲೆ · B = A + 2: B, A ಗಿಂತ 2 ಸ್ಥಾನ ಕೆಳಗೆ",
    q_liar: "😇 ಯಾವಾಗಲೂ ಸತ್ಯ ಹೇಳುತ್ತಾರೆ, 🤥 ಯಾವಾಗಲೂ ಸುಳ್ಳು ಹೇಳುತ್ತಾರೆ. ಎಲ್ಲ ಸುಳ್ಳುಗಾರರ ಸಂಖ್ಯೆಗಳನ್ನು ಟೈಪ್ ಮಾಡಿ (ಚಿಕ್ಕದು ಮೊದಲು). ಯಾರೂ ಇಲ್ಲದಿದ್ದರೆ 0.",
    liar_legend: "1: 2 = 🤥 → 2 ಸುಳ್ಳುಗಾರ ಎಂದು 1 ಹೇಳುತ್ತಾರೆ · 2 = 3 → ಒಂದೇ ಬಗೆ · 2 ≠ 3 → ಬೇರೆ ಬಗೆ · 🤥 × 2 → ನಿಖರವಾಗಿ 2 ಸುಳ್ಳುಗಾರರು",
    q_syl: "ಇವೆಲ್ಲ ಸತ್ಯವಾದರೆ, ಕೊನೆಯ ಸಾಲು ಖಂಡಿತ ಸತ್ಯವೇ?",
    s_all: "ಎಲ್ಲ {a} {b}.", s_no: "ಯಾವ {a} ಕೂಡ {b} ಅಲ್ಲ.", s_some: "ಕೆಲವು {a} {b}.", s_somenot: "ಕೆಲವು {a} {b} ಅಲ್ಲ.",
    q_grid: "ಪ್ರತಿಯೊಬ್ಬರ ಬಳಿ ಪ್ರತಿ ಬಗೆಯಲ್ಲಿ ನಿಖರವಾಗಿ ಒಂದು ಇದೆ. {x} ಯಾರದು?", grid_legend: "↔ ಅದೇ ವ್ಯಕ್ತಿ · ✗ ಅದೇ ವ್ಯಕ್ತಿ ಅಲ್ಲ",
    cat_order: "ಕ್ರಮ", cat_liar: "ಸತ್ಯ & ಸುಳ್ಳು", cat_syllog: "ತೀರ್ಮಾನ", cat_grid: "ಗ್ರಿಡ್ ತರ್ಕ", r_yes: "ಹೌದು, ಖಂಡಿತ", r_no: "ಖಚಿತವಿಲ್ಲ",
    r_title: "ಅನಂತ ತರ್ಕ", r_level: "ಹಂತ {n}", r_play: "ಹಂತ {n} ಆಡಿ", r_streak: "ಸರಣಿ", r_bestStreak: "ಉತ್ತಮ ಸರಣಿ", r_points: "ಅಂಕಗಳು",
    r_bestTime: "ಉತ್ತಮ ಸಮಯ", r_time: "ಸಮಯ", r_correct: "{t} ಸೆಕೆಂಡಿನಲ್ಲಿ +{n} ಅಂಕ", r_wrong: "ಸರಿಯಿಲ್ಲ — ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", r_timeout: "ಸಮಯ ಮುಗಿಯಿತು! ಅದೇ ಹಂತದಲ್ಲಿ ಹೊಸ ಒಗಟು.",
    r_next: "ಮುಂದಿನ ಹಂತ →", r_newBest: "ಈ ಹಂತಕ್ಕೆ ಹೊಸ ಉತ್ತಮ ಸಮಯ!", r_crowns: "ಕಿರೀಟಗಳು & ಬ್ಯಾಡ್ಜ್‌ಗಳು",
    cr_bronze: "ಕಂಚಿನ ಕಿರೀಟ", cr_silver: "ಬೆಳ್ಳಿ ಕಿರೀಟ", cr_gold: "ಚಿನ್ನದ ಕಿರೀಟ", cr_diamond: "ವಜ್ರದ ಕಿರೀಟ", cr_mythic: "ಪೌರಾಣಿಕ ಕಿರೀಟ",
    b_streak: "ಸತತ {n}", b_daily: "{n} ದಿನಗಳ ಸರಣಿ", r_newCrown: "ಹೊಸದು: {x}!", r_daily: "ಇಂದಿನ ಸವಾಲು", r_dailySub: "5 ಒಗಟುಗಳು, ಇಂದು ಎಲ್ಲರಿಗೂ ಒಂದೇ",
    r_dailyDone: "ಇಂದಿನ ಸವಾಲು ಮುಗಿದಿದೆ: {s} ಅಂಕ. ನಾಳೆ ಬನ್ನಿ!", r_dayStreak: "{n} ದಿನಗಳ ಸರಣಿ", r_dailyQ: "ದೈನಂದಿನ {i}/{n}", r_back: "← ಹಿಂದೆ",
    r_live: "ಲೈವ್ ಬೋರ್ಡ್", r_liveSub: "ಈಗ ಆಡುತ್ತಿರುವವರು", r_liveOff: "ಲೈವ್ ಬೋರ್ಡ್‌ಗೆ ಇಂಟರ್ನೆಟ್ ಬೇಕು",
    r_nextCrown: "ಮುಂದೆ: ಹಂತ {n}ರಲ್ಲಿ {x}", r_welcome: "ಮರಳಿ ಸ್ವಾಗತ, {name}! ಹಂತ {n} ಕಾಯುತ್ತಿದೆ.", r_hard: "ಕಠಿಣತೆ", r_quit: "ನಿಲ್ಲಿಸಿ"
  };
  Object.keys(RX).forEach(function (l) { Object.keys(RX[l]).forEach(function (k) { S[l][k] = RX[l][k]; }); });
  /* ---- Tiered clues (Infinite Reasoning only) ---- */
  var CL = {};
  CL.en = {
    mpReact: "React",
    r_clue: "Clue",
    r_cluePick: "Pick a clue",
    r_clueEasy: "Easy clue",
    r_clueMed: "Medium clue",
    r_clueHard: "Hard clue",
    r_clueCost: "−{n} pts",
    r_clueTaken: "Used",
    r_clueLockEasy: "Easy clues disappear from level 11",
    r_clueLockMed: "Medium clues disappear from level 26",
    r_clueLockAll: "No clues from level 51 onwards",
    r_clueUsed: "Clues used: {n}",
    r_noClue: "No clues used",
    r_newBestClean: "New best · no clues",
    r_cleanBest: "No-clue best",
    r_cluesStat: "Clues used",
    r_cleanStat: "No-clue solves",
    b_clean: "No-clue ×{n}",
    r_clueLeft: "{n} left",
    r_clueNone: "No clues on this level",
    c_even: "even",
    c_oddnum: "odd",
    c_arith_h: "Work through each part, then add or subtract the results in order.",
    c_arith_m: "The first part equals {a}.",
    c_arith_e: "After combining the parts, the answer lies between {a} and {b}.",
    c_seq_h: "Look at how each term comes from the one before it.",
    c_seq_e: "Apply that rule to {a}.",
    c_seq_arith: "Each term changes by {k}.",
    c_seq_geo: "Each term is multiplied by {k}.",
    c_seq_half: "Each term is half of the one before it.",
    c_seq_second: "The gap between terms itself grows by a steady amount.",
    c_seq_sq: "These numbers sit close to a run of square numbers.",
    c_seq_alt: "Odd and even positions follow two different rules.",
    c_seq_fib: "Each term is the sum of the two terms before it.",
    c_seq_lin: "Each term is the previous one multiplied, then adjusted by a constant.",
    c_seq_cube: "These numbers sit close to a run of cubes.",
    c_seq_fact: "Think of a starting number multiplied by 2, then 3, then 4…",
    c_seq_prime: "These are prime numbers, in order.",
    c_seq_generic: "Find the pattern that takes you from one term to the next.",
    c_sym_h: "Solve the first equations to learn each symbol's value.",
    c_sym_m: "From the first equation: {a}.",
    c_sym_e: "Use those values in the last line. The result is between {a} and {b}.",
    c_bin_h: "This is a binary (base-2) number. Each step to the left doubles the place value.",
    c_bin_m: "Count the bits from the right. The leftmost bit has the highest place value.",
    c_bin_e: "The number is {p} and lies between {a} and {b}.",
    c_roman_h: "Read the letters as Roman numerals (I=1, V=5, X=10, L=50, C=100, D=500, M=1000).",
    c_roman_m: "A letter before a larger one is subtracted; otherwise they add.",
    c_roman_e: "The value is between {a} and {b}.",
    c_roman_add_e: "Convert each numeral, then add. The total is between {a} and {b}.",
    c_letters_h: "Each letter stands for its place in the alphabet (A=1, B=2, … Z=26).",
    c_letters_m: "“{a}” is {n}. Add the place values of every letter.",
    c_letters_e: "There are {n} letters, so the sum is at most {a}.",
    c_shift_h: "Every digit has been shifted by the same amount (9 wraps back to 0).",
    c_shift_m: "The shift is +{k}.",
    c_shift_e: "The first digit {a} becomes {b}.",
    c_rule_h: "Find one rule that fits every example, then use it on the last number.",
    c_rule_m: "Look closely at {a}.",
    c_rule_mul: "Each number is multiplied by {k}, then {c} is added.",
    c_rule_sq: "Each result is the number squared, then {c} is added.",
    c_rule_rev: "The digits are written in reverse.",
    c_rule_dsum: "The digits are added, then multiplied by {k}.",
    c_rule_e: "Apply that same rule to {a}.",
    c_clock_h: "The short hand shows the hour; the long hand shows the minutes.",
    c_clock_m: "The hour hand is near {h}.",
    c_clock_e: "The hour is {h}. The minute hand points toward {p}.",
    c_clock_add_h: "Add the given hours and minutes to the time on the clock.",
    c_clock_add_m: "Start from the time shown, then add {h} hours and {m} minutes.",
    c_clock_add_e: "After adding the minutes, the minute hand lands at {m}.",
    c_odd_h: "Compare shape, colour, rotation, and whether any figure is flipped.",
    c_odd_m_shape: "One figure is a different shape from the others.",
    c_odd_m_color: "One figure is a different colour from the others.",
    c_odd_m_turn: "One figure is rotated differently.",
    c_odd_m_flip: "One figure is mirrored (flipped).",
    c_odd_e: "Look closely at {a}.",
    c_tri_h: "Count every triangle, including ones made of smaller triangles.",
    c_tri_m: "There are {n} lines coming down from the top point (not counting the two sides).",
    c_tri_e: "Don't forget the large outer triangle, and any bands that cut across.",
    c_sq_h: "Count every square, not just the smallest cells: 1×1, 2×2, and so on.",
    c_sq_m: "The grid is {a} rows by {b} columns.",
    c_sq_e: "There are {n} of the smallest squares, plus the larger ones.",
    c_dice_h: "Add the pip counts on every die.",
    c_dice_m: "There are {n} dice.",
    c_dice_e: "One die shows {n}. The total is between {a} and {b}.",
    c_star_h: "Count only the stars; ignore the other shapes.",
    c_star_m: "Stars have five points. Circles, squares and triangles do not count.",
    c_star_e: "There are more than {a} stars, but fewer than {b}.",
    c_mem_h: "Replay the flash in your head from the first item to the last.",
    c_mem_m: "Watch both how many items flashed and the order they appeared in.",
    c_mem_e: "The first item was {a}.",
    c_lock_h: "Start with the most restrictive guess. 🟢 = right digit in the right place, 🟡 = right digit in the wrong place.",
    c_lock_m: "The code has {n} different digits.",
    c_lock_e: "The first digit is {a}, {b} or {c}.",
    c_matrix_h: "The same rule turns the first two numbers of each row into the third.",
    c_matrix_e: "Use that rule on {a} and {b}.",
    c_mat_add: "Each row adds the first two numbers.",
    c_mat_sub: "Each row subtracts the second number from the first.",
    c_mat_mul: "Each row multiplies the first two numbers.",
    c_mat_ap: "The three numbers in each row form an arithmetic progression.",
    c_mat_addk: "Each row adds the first two numbers, then adds {k}.",
    c_mat_addmul: "Each row adds the first two numbers, then multiplies by {k}.",
    c_mat_mulsub: "Each row is the first number times the second, minus the first number.",
    c_mat_sqadd: "Each row is the first number squared, plus the second.",
    c_mat_mulplus: "Each row is the product of the two numbers, plus both numbers.",
    c_order_h: "Line the people up and place anyone who is fixed by a clue first.",
    c_order_m: "You are asked who stands at position {n}.",
    c_order_e: "The answer is not {a}.",
    c_liar_h: "If someone is a liar, the opposite of their statement is true.",
    c_liar_m: "Work out each speaker's type. The answer is the liar numbers in order, or zero if nobody is lying.",
    c_liar_e_t: "Person {n} is a truth-teller.",
    c_liar_e_l: "Person {n} is a liar.",
    c_syl_h: "A last line is definite only if it holds in every case the premises allow.",
    c_syl_m: "Try to draw a case where the premises are true. Does the last line have to follow?",
    c_syl_e: "If you can find a counterexample, it is not definite; if you cannot, it is.",
    c_grid_h: "Put each person in a column and fill only what a clue forces.",
    c_grid_m: "You need to find who has {a}.",
    c_grid_e: "The answer is not {a}.",
    c_oddword_h: "Three of these words belong to the same group.",
    c_oddword_m: "The shared group is: {a}.",
    c_oddword_e: "The odd one is not a {a}.",
    c_opp_h: "You need a word with the opposite meaning.",
    c_opp_m: "Think of a common antonym of “{a}”.",
    c_opp_e: "It starts with “{a}” and has {n} letters (or aksharas).",
    c_scramble_h: "The tiles make a common word when put in the right order.",
    c_scramble_m: "The word has {n} tiles and starts with “{a}”.",
    c_scramble_e: "The first two tiles, in order, are “{a}” then “{b}”.",
    c_calc_h: "Use the usual order: brackets first, then × and ÷, then + and −.",
    c_calc_m: "First compute the highest-precedence operation.",
    c_calc_e: "The result is between {a} and {b}.",
    c_code_h: "Find the rule shown in the examples, then apply it once more.",
    c_code_m: "Compare the digits on the left with those on the right.",
    c_code_e: "The answer is between {a} and {b}.",
    g_fruit: "fruits",
    g_veg: "vegetable",
    g_land: "land animals",
    g_bird: "bird",
    g_planet: "planets",
    g_moon: "moon (not a planet)",
    g_string: "string instruments",
    g_drum: "drum",
    g_metal: "metals",
    g_gem: "gemstone",
    g_flat: "flat (2-D) shapes",
    g_solid: "solid (3-D) shape",
    g_month: "months",
    g_day: "day of the week",
    g_colour: "colours",
    g_notcol: "colour",
    g_road: "road vehicles",
    g_water: "water vehicle",
    g_body: "parts of the body",
    g_cloth: "piece of clothing",
    g_sweet: "sweet things",
    g_spicy: "spicy thing",
    g_birds: "birds",
    g_mammal: "mammal"
  };
  CL.ml = {
    mpReact: "റിയാക്ഷൻ",
    r_clue: "ക്ലൂ",
    r_cluePick: "ഒരു ക്ലൂ തിരഞ്ഞെടുക്കൂ",
    r_clueEasy: "ഈസി ക്ലൂ",
    r_clueMed: "മീഡിയം ക്ലൂ",
    r_clueHard: "ഹാർഡ് ക്ലൂ",
    r_clueCost: "−{n} പോയിന്റ്",
    r_clueTaken: "എടുത്തു",
    r_clueLockEasy: "ലെവൽ 11 മുതൽ ഈസി ക്ലൂ ഇല്ല",
    r_clueLockMed: "ലെവൽ 26 മുതൽ മീഡിയം ക്ലൂ ഇല്ല",
    r_clueLockAll: "ലെവൽ 51 മുതൽ ക്ലൂ ഇല്ല",
    r_clueUsed: "ഉപയോഗിച്ച ക്ലൂകൾ: {n}",
    r_noClue: "ക്ലൂ ഉപയോഗിച്ചില്ല",
    r_newBestClean: "പുതിയ മികച്ച സമയം · ക്ലൂ ഇല്ലാതെ",
    r_cleanBest: "ക്ലൂ ഇല്ലാത്ത മികച്ച സമയം",
    r_cluesStat: "ഉപയോഗിച്ച ക്ലൂകൾ",
    r_cleanStat: "ക്ലൂ ഇല്ലാത്ത വിജയങ്ങൾ",
    b_clean: "ക്ലൂ ഇല്ലാതെ ×{n}",
    r_clueLeft: "{n} ബാക്കി",
    r_clueNone: "ഈ ലെവലിൽ ക്ലൂ ഇല്ല",
    c_even: "ഇരട്ടസംഖ്യ",
    c_oddnum: "ഒറ്റസംഖ്യ",
    c_arith_h: "ഓരോ ഭാഗവും പ്രത്യേകം കണക്കാക്കി, പിന്നെ അവയെ ക്രമത്തിൽ കൂട്ടുകയോ കുറയ്ക്കുകയോ ചെയ്യൂ.",
    c_arith_m: "ആദ്യ ഭാഗത്തിന്റെ വില {a} ആണ്.",
    c_arith_e: "ഭാഗങ്ങൾ കൂട്ടിയാൽ ഉത്തരം {a}-നും {b}-നും ഇടയിലാണ്.",
    c_seq_h: "ഓരോ സംഖ്യയും മുമ്പത്തേതിൽ നിന്ന് എങ്ങനെ വരുന്നുവെന്ന് നോക്കൂ.",
    c_seq_e: "ആ നിയമം {a}-ന് പ്രയോഗിച്ച് നോക്കൂ.",
    c_seq_arith: "ഓരോ സംഖ്യയും {k} വീതം മാറുന്നു.",
    c_seq_geo: "ഓരോ സംഖ്യയും {k} കൊണ്ട് ഗുണിക്കുന്നു.",
    c_seq_half: "ഓരോ സംഖ്യയും മുമ്പത്തേതിന്റെ പകുതിയാണ്.",
    c_seq_second: "സംഖ്യകൾക്കിടയിലെ വ്യത്യാസം തന്നെ ക്രമമായി വലുതാകുന്നു.",
    c_seq_sq: "ഇവ വർഗസംഖ്യകളോട് അടുത്ത ശ്രേണിയാണ്.",
    c_seq_alt: "ഒറ്റസ്ഥാനവും ഇരട്ടസ്ഥാനവും വ്യത്യസ്ത നിയമം പിന്തുടരുന്നു.",
    c_seq_fib: "ഓരോ സംഖ്യയും മുമ്പത്തെ രണ്ടിന്റെയും തുകയാണ്.",
    c_seq_lin: "ഓരോ സംഖ്യയും മുമ്പത്തേത് ഗുണിച്ച് ഒരു സ്ഥിരസംഖ്യ കൂട്ടിയോ കുറച്ചോ ആണ്.",
    c_seq_cube: "ഇവ ഘനസംഖ്യകളോട് അടുത്ത ശ്രേണിയാണ്.",
    c_seq_fact: "ഒരു സംഖ്യയെ 2, പിന്നെ 3, പിന്നെ 4… കൊണ്ട് ഗുണിക്കുന്ന രീതി ആലോചിക്കൂ.",
    c_seq_prime: "ഇവ ക്രമത്തിലുള്ള അഭാജ്യസംഖ്യകളാണ്.",
    c_seq_generic: "ഒന്നിൽ നിന്ന് അടുത്തതിലേക്കുള്ള നിയമം കണ്ടെത്തൂ.",
    c_sym_h: "ആദ്യ സമവാക്യങ്ങളിൽ നിന്ന് ഓരോ ചിഹ്നത്തിന്റെയും വില കണ്ടെത്തൂ.",
    c_sym_m: "ആദ്യ സമവാക്യം: {a}.",
    c_sym_e: "ആ വിലകൾ അവസാന വരിയിൽ പ്രയോഗിക്കൂ. ഉത്തരം {a}-നും {b}-നും ഇടയിലാണ്.",
    c_bin_h: "ഇത് ബൈനറി (ആധാരം-2) സംഖ്യയാണ്. ഇടത്തോട്ട് ഓരോ ചുവടിലും സ്ഥാനവില ഇരട്ടിയാകും.",
    c_bin_m: "വലത്തുനിന്ന് ബിറ്റുകൾ എണ്ണുക. ഏറ്റവും ഇടത്തെ ബിറ്റിനാണ് ഏറ്റവും വലിയ സ്ഥാനവില.",
    c_bin_e: "ഈ സംഖ്യ {p} ആണ്, {a}-നും {b}-നും ഇടയിലാണ്.",
    c_roman_h: "അക്ഷരങ്ങളെ റോമൻ അക്കമായി വായിക്കൂ (I=1, V=5, X=10, L=50, C=100, D=500, M=1000).",
    c_roman_m: "വലിയ അക്കത്തിന് മുമ്പുള്ള ചെറിയ അക്കം കുറയ്ക്കണം; അല്ലെങ്കിൽ കൂട്ടണം.",
    c_roman_e: "വില {a}-നും {b}-നും ഇടയിലാണ്.",
    c_roman_add_e: "ഓരോ അക്കവും മാറ്റിയ ശേഷം കൂട്ടൂ. തുക {a}-നും {b}-നും ഇടയിലാണ്.",
    c_letters_h: "ഓരോ അക്ഷരവും അക്ഷരമാലയിലെ സ്ഥാനമാണ് (A=1, B=2, … Z=26).",
    c_letters_m: "“{a}” എന്നത് {n} ആണ്. എല്ലാ സ്ഥാനവിലകളും കൂട്ടൂ.",
    c_letters_e: "{n} അക്ഷരങ്ങളുണ്ട്, തുക {a} കവിയില്ല.",
    c_shift_h: "ഓരോ അക്കവും ഒരേ അളവ് മാറ്റിയിരിക്കുന്നു (9-ന് ശേഷം 0).",
    c_shift_m: "മാറ്റം +{k} ആണ്.",
    c_shift_e: "ആദ്യ അക്കം {a} {b} ആകുന്നു.",
    c_rule_h: "എല്ലാ ഉദാഹരണങ്ങൾക്കും ചേരുന്ന ഒരു നിയമം കണ്ടെത്തി അവസാന സംഖ്യയ്ക്ക് പ്രയോഗിക്കൂ.",
    c_rule_m: "{a} ശ്രദ്ധിച്ച് നോക്കൂ.",
    c_rule_mul: "ഓരോ സംഖ്യയും {k} കൊണ്ട് ഗുണിച്ച് {c} കൂട്ടുന്നു.",
    c_rule_sq: "ഓരോ ഫലവും സംഖ്യയുടെ വർഗ്ഗം കൂട്ടി {c} ആണ്.",
    c_rule_rev: "അക്കങ്ങൾ തിരിച്ചെഴുതിയിരിക്കുന്നു.",
    c_rule_dsum: "അക്കങ്ങൾ കൂട്ടി {k} കൊണ്ട് ഗുണിക്കുന്നു.",
    c_rule_e: "അതേ നിയമം {a}-ന് പ്രയോഗിക്കൂ.",
    c_clock_h: "ചെറിയ സൂചി മണിക്കൂർ; വലിയ സൂചി മിനിറ്റ്.",
    c_clock_m: "മണിക്കൂർസൂചി {h}-നടുത്താണ്.",
    c_clock_e: "മണിക്കൂർ {h} ആണ്. മിനിറ്റ് സൂചി {p} നേരെ ചൂണ്ടുന്നു.",
    c_clock_add_h: "ഘടികാരത്തിലെ സമയത്തോട് കൊടുത്ത മണിക്കൂറും മിനിറ്റും കൂട്ടൂ.",
    c_clock_add_m: "കാണുന്ന സമയത്തു നിന്ന് {h} മണിക്കൂറും {m} മിനിറ്റും കൂട്ടൂ.",
    c_clock_add_e: "മിനിറ്റ് കൂട്ടിയാൽ മിനിറ്റ് സൂചി {m}-ൽ നിൽക്കും.",
    c_odd_h: "രൂപം, നിറം, തിരിവ്, പ്രതിബിംബം — ഇവയെല്ലാം താരതമ്യം ചെയ്യൂ.",
    c_odd_m_shape: "ഒരു രൂപം മറ്റുള്ളവയിൽ നിന്ന് വ്യത്യസ്ത ആകൃതിയാണ്.",
    c_odd_m_color: "ഒരു രൂപം മറ്റുള്ളവയിൽ നിന്ന് വ്യത്യസ്ത നിറമാണ്.",
    c_odd_m_turn: "ഒരു രൂപം വ്യത്യസ്ത കോണിൽ തിരിച്ചിരിക്കുന്നു.",
    c_odd_m_flip: "ഒരു രൂപം പ്രതിബിംബമായി മറിച്ചിരിക്കുന്നു.",
    c_odd_e: "{a} സൂക്ഷിച്ച് നോക്കൂ.",
    c_tri_h: "ചെറിയ ത്രികോണങ്ങൾ കൂടി ചേർന്ന വലിയവയും ഉൾപ്പെടെ എല്ലാ ത്രികോണങ്ങളും എണ്ണൂ.",
    c_tri_m: "മുകൾ മൂലയിൽ നിന്ന് {n} വരകൾ ഇറങ്ങുന്നു (രണ്ട് വശങ്ങൾ കൂടാതെ).",
    c_tri_e: "പുറത്തെ വലിയ ത്രികോണവും കുറുകെയുള്ള വരകളും മറക്കരുത്.",
    c_sq_h: "ഏറ്റവും ചെറിയ കള്ളികൾ മാത്രമല്ല, 1×1, 2×2 തുടങ്ങി എല്ലാ സമചതുരങ്ങളും എണ്ണൂ.",
    c_sq_m: "ഗ്രിഡ് {a} വരി × {b} നിരയാണ്.",
    c_sq_e: "ഏറ്റവും ചെറിയ സമചതുരങ്ങൾ {n} എണ്ണമുണ്ട്; വലിയവയും കൂട്ടൂ.",
    c_dice_h: "എല്ലാ കുഴലുകളിലെയും പുള്ളികൾ കൂട്ടൂ.",
    c_dice_m: "{n} കുഴലുകളുണ്ട്.",
    c_dice_e: "ഒരു കുഴലിൽ {n} പുള്ളിയുണ്ട്. തുക {a}-നും {b}-നും ഇടയിലാണ്.",
    c_star_h: "നക്ഷത്രങ്ങൾ മാത്രം എണ്ണൂ; മറ്റ് രൂപങ്ങൾ ഒഴിവാക്കൂ.",
    c_star_m: "നക്ഷത്രത്തിന് അഞ്ച് മൂലകളുണ്ട്. വൃത്തവും ചതുരവും ത്രികോണവും എണ്ണേണ്ട.",
    c_star_e: "{a}-ൽ കൂടുതലും {b}-ൽ കുറവുമാണ് നക്ഷത്രങ്ങൾ.",
    c_mem_h: "ആദ്യ ഇനം മുതൽ അവസാനം വരെ മനസ്സിൽ വീണ്ടും കാണൂ.",
    c_mem_m: "എത്ര ഇനങ്ങൾ മിന്നി, അവ ഏത് ക്രമത്തിലായിരുന്നു എന്ന് ശ്രദ്ധിക്കുക.",
    c_mem_e: "ആദ്യ ഇനം {a} ആയിരുന്നു.",
    c_lock_h: "ഏറ്റവും കർശനമായ ഊഹം ആദ്യം നോക്കൂ. 🟢 = ശരിയായ അക്കം ശരിയായ സ്ഥാനത്ത്, 🟡 = ശരിയായ അക്കം തെറ്റായ സ്ഥാനത്ത്.",
    c_lock_m: "കോഡിൽ {n} വ്യത്യസ്ത അക്കങ്ങളുണ്ട്.",
    c_lock_e: "ആദ്യ അക്കം {a}, {b} അല്ലെങ്കിൽ {c} ആണ്.",
    c_matrix_h: "ഓരോ വരിയിലും ആദ്യ രണ്ട് സംഖ്യകളെ ഒരേ നിയമം മൂന്നാമത്തേതാക്കുന്നു.",
    c_matrix_e: "ആ നിയമം {a} എന്നും {b} എന്നും സംഖ്യകൾക്ക് പ്രയോഗിക്കൂ.",
    c_mat_add: "ഓരോ വരിയിലും ആദ്യ രണ്ട് സംഖ്യകൾ കൂട്ടുന്നു.",
    c_mat_sub: "ഓരോ വരിയിലും രണ്ടാമത്തേത് ഒന്നാമത്തേതിൽ നിന്ന് കുറയ്ക്കുന്നു.",
    c_mat_mul: "ഓരോ വരിയിലും ആദ്യ രണ്ട് സംഖ്യകൾ ഗുണിക്കുന്നു.",
    c_mat_ap: "ഓരോ വരിയിലെയും മൂന്ന് സംഖ്യകൾ ഒരു സമാന്തര ശ്രേണിയാണ്.",
    c_mat_addk: "ഓരോ വരിയിലും ആദ്യ രണ്ട് സംഖ്യകൾ കൂട്ടി {k} കൂടി ചേർക്കുന്നു.",
    c_mat_addmul: "ഓരോ വരിയിലും ആദ്യ രണ്ട് സംഖ്യകൾ കൂട്ടി {k} കൊണ്ട് ഗുണിക്കുന്നു.",
    c_mat_mulsub: "ഓരോ വരിയിലും ഒന്നാമത്തേത് × രണ്ടാമത്തേത്, പിന്നെ ഒന്നാമത്തേത് കുറയ്ക്കുന്നു.",
    c_mat_sqadd: "ഓരോ വരിയിലും ഒന്നാമത്തേതിന്റെ വർഗ്ഗം കൂട്ടി രണ്ടാമത്തേതാണ്.",
    c_mat_mulplus: "ഓരോ വരിയിലും രണ്ട് സംഖ്യകളുടെ ഗുണനഫലം കൂട്ടി രണ്ട് സംഖ്യകളും ചേർക്കുന്നു.",
    c_order_h: "ആളുകളെ ഒരു വരിയിലാക്കി, ക്ലൂ ഉറപ്പിക്കുന്നവരെ ആദ്യം നിർത്തൂ.",
    c_order_m: "{n}-ാം സ്ഥാനത്ത് ആരാണെന്നാണ് ചോദ്യം.",
    c_order_e: "ഉത്തരം {a} അല്ല.",
    c_liar_h: "കള്ളം പറയുന്നയാളാണെങ്കിൽ അയാളുടെ വാക്യത്തിന്റെ വിപരീതമാണ് ശരി.",
    c_liar_m: "ഓരോ ആളുടെയും തരം കണ്ടെത്തുക. ഉത്തരം കള്ളം പറയുന്നവരുടെ നമ്പറുകൾ ക്രമത്തിൽ; ആരും ഇല്ലെങ്കിൽ പൂജ്യം.",
    c_liar_e_t: "{n}-ാം ആൾ സത്യം പറയുന്നയാളാണ്.",
    c_liar_e_l: "{n}-ാം ആൾ കള്ളം പറയുന്നയാളാണ്.",
    c_syl_h: "ആദ്യ വാക്യങ്ങൾ അനുവദിക്കുന്ന എല്ലാ സാധ്യതകളിലും അവസാന വരി നിൽക്കുമെങ്കിൽ മാത്രമേ അത് ഉറപ്പുള്ളൂ.",
    c_syl_m: "ആദ്യ വാക്യങ്ങൾ ശരിയായ ഒരു ചിത്രം വരച്ച് നോക്കൂ. അവസാന വരി നിർബന്ധമായും വരുമോ?",
    c_syl_e: "മറുദാഹരണം കണ്ടെത്താനായാൽ ഉറപ്പില്ല; കണ്ടെത്താനായില്ലെങ്കിൽ ഉറപ്പാണ്.",
    c_grid_h: "ഓരോ ആളെയും ഒരു നിരയിലാക്കി, ക്ലൂ നിർബന്ധമാക്കുന്നത് മാത്രം നിറയ്ക്കൂ.",
    c_grid_m: "{a} ആരുടേതാണെന്ന് കണ്ടെത്തണം.",
    c_grid_e: "ഉത്തരം {a} അല്ല.",
    c_oddword_h: "ഇവയിൽ മൂന്ന് വാക്കുകൾ ഒരേ കൂട്ടത്തിൽ പെടുന്നു.",
    c_oddword_m: "പൊതു കൂട്ടം: {a}.",
    c_oddword_e: "വേറിട്ടത് ഒരു {a} അല്ല.",
    c_opp_h: "വിപരീത അർത്ഥമുള്ള വാക്കാണ് വേണ്ടത്.",
    c_opp_m: "“{a}” എന്നതിന്റെ സാധാരണ വിപരീതം ആലോചിക്കൂ.",
    c_opp_e: "അത് “{a}” എന്ന് തുടങ്ങുന്നു, {n} അക്ഷരമുണ്ട്.",
    c_scramble_h: "ടൈലുകൾ ശരിയായ ക്രമത്തിൽ വെച്ചാൽ ഒരു സാധാരണ വാക്കാകും.",
    c_scramble_m: "വാക്കിന് {n} ടൈലുകളുണ്ട്, “{a}” എന്ന് തുടങ്ങുന്നു.",
    c_scramble_e: "ആദ്യ രണ്ട് ടൈലുകൾ ക്രമത്തിൽ “{a}” പിന്നെ “{b}” ആണ്.",
    c_calc_h: "സാധാരണ ക്രമം: ആദ്യം കൈയ്യിലെ ജോഡികൾ, പിന്നെ × ÷, പിന്നെ + −.",
    c_calc_m: "ഏറ്റവും മുകളിലെ ക്രിയ ആദ്യം കണക്കാക്കൂ.",
    c_calc_e: "ഉത്തരം {a}-നും {b}-നും ഇടയിലാണ്.",
    c_code_h: "ഉദാഹരണങ്ങളിലെ നിയമം കണ്ടെത്തി ഒരിക്കൽ കൂടി പ്രയോഗിക്കൂ.",
    c_code_m: "ഇടത്തെ അക്കങ്ങളും വലത്തെ അക്കങ്ങളും താരതമ്യം ചെയ്യൂ.",
    c_code_e: "ഉത്തരം {a}-നും {b}-നും ഇടയിലാണ്.",
    g_fruit: "പഴങ്ങൾ",
    g_veg: "പച്ചക്കറി",
    g_land: "കരമൃഗങ്ങൾ",
    g_bird: "പക്ഷി",
    g_planet: "ഗ്രഹങ്ങൾ",
    g_moon: "ചന്ദ്രൻ (ഗ്രഹമല്ല)",
    g_string: "തന്ത്രിവാദ്യങ്ങൾ",
    g_drum: "തുകൽവാദ്യം",
    g_metal: "ലോഹങ്ങൾ",
    g_gem: "രത്നം",
    g_flat: "തലരൂപങ്ങൾ (2-D)",
    g_solid: "ഘനരൂപം (3-D)",
    g_month: "മാസങ്ങൾ",
    g_day: "ആഴ്ചയിലെ ദിവസം",
    g_colour: "നിറങ്ങൾ",
    g_notcol: "നിറം",
    g_road: "കരയിലെ വാഹനങ്ങൾ",
    g_water: "ജലവാഹനം",
    g_body: "ശരീരഭാഗങ്ങൾ",
    g_cloth: "വസ്ത്രം",
    g_sweet: "മധുരമുള്ളവ",
    g_spicy: "എരിവുള്ളത്",
    g_birds: "പക്ഷികൾ",
    g_mammal: "സസ്തനി"
  };
  CL.ta = {
    mpReact: "எதிர்வினை",
    r_clue: "குறிப்பு",
    r_cluePick: "ஒரு குறிப்பைத் தேர்ந்தெடுக்கவும்",
    r_clueEasy: "எளிய குறிப்பு",
    r_clueMed: "நடுத்தர குறிப்பு",
    r_clueHard: "கடின குறிப்பு",
    r_clueCost: "−{n} புள்ளிகள்",
    r_clueTaken: "பயன்படுத்தியது",
    r_clueLockEasy: "நிலை 11 முதல் எளிய குறிப்பு இல்லை",
    r_clueLockMed: "நிலை 26 முதல் நடுத்தர குறிப்பு இல்லை",
    r_clueLockAll: "நிலை 51 முதல் குறிப்புகள் இல்லை",
    r_clueUsed: "பயன்படுத்திய குறிப்புகள்: {n}",
    r_noClue: "குறிப்பு பயன்படுத்தவில்லை",
    r_newBestClean: "புதிய சிறந்த நேரம் · குறிப்பு இன்றி",
    r_cleanBest: "குறிப்பு இல்லாத சிறந்த நேரம்",
    r_cluesStat: "பயன்படுத்திய குறிப்புகள்",
    r_cleanStat: "குறிப்பு இல்லாத வெற்றிகள்",
    b_clean: "குறிப்பு இன்றி ×{n}",
    r_clueLeft: "{n} மீதம்",
    r_clueNone: "இந்த நிலையில் குறிப்பு இல்லை",
    c_even: "இரட்டை",
    c_oddnum: "ஒற்றை",
    c_arith_h: "ஒவ்வொரு பகுதியையும் தனியாகக் கணக்கிட்டு, பிறகு வரிசையில் கூட்டவும் அல்லது கழிக்கவும்.",
    c_arith_m: "முதல் பகுதியின் மதிப்பு {a}.",
    c_arith_e: "பகுதிகளை இணைத்தால் விடை {a} மற்றும் {b} இடையே உள்ளது.",
    c_seq_h: "ஒவ்வொரு எண்ணும் முந்தையதிலிருந்து எப்படி வருகிறது என்று பாருங்கள்.",
    c_seq_e: "அந்த விதியை {a}க்குப் பயன்படுத்துங்கள்.",
    c_seq_arith: "ஒவ்வொரு எண்ணும் {k} அளவு மாறுகிறது.",
    c_seq_geo: "ஒவ்வொரு எண்ணும் {k} ஆல் பெருக்கப்படுகிறது.",
    c_seq_half: "ஒவ்வொரு எண்ணும் முந்தையதின் பாதி.",
    c_seq_second: "எண்களுக்கு இடைப்பட்ட இடைவெளியே சீராக வளர்கிறது.",
    c_seq_sq: "இவை வர்க்க எண்களுக்கு அருகில் உள்ள தொடர்.",
    c_seq_alt: "ஒற்றை மற்றும் இரட்டை இடங்கள் வெவ்வேறு விதிகளைப் பின்பற்றுகின்றன.",
    c_seq_fib: "ஒவ்வொரு எண்ணும் முந்தைய இரண்டின் கூடுதல்.",
    c_seq_lin: "ஒவ்வொரு எண்ணும் முந்தையதைப் பெருக்கி ஒரு மாறிலியைச் சேர்த்தது.",
    c_seq_cube: "இவை கன எண்களுக்கு அருகில் உள்ள தொடர்.",
    c_seq_fact: "ஒரு எண்ணை 2, பிறகு 3, பிறகு 4… ஆல் பெருக்குவதை எண்ணுங்கள்.",
    c_seq_prime: "இவை வரிசையான பகா எண்கள்.",
    c_seq_generic: "ஒன்றிலிருந்து அடுத்ததற்குச் செல்லும் விதியைக் கண்டறியுங்கள்.",
    c_sym_h: "முதல் சமன்பாடுகளிலிருந்து ஒவ்வொரு குறியின் மதிப்பையும் கண்டறியுங்கள்.",
    c_sym_m: "முதல் சமன்பாடு: {a}.",
    c_sym_e: "அந்த மதிப்புகளை கடைசி வரியில் பயன்படுத்துங்கள். விடை {a} மற்றும் {b} இடையே.",
    c_bin_h: "இது இரும (base-2) எண். இடப்பக்கம் ஒவ்வொரு அடியிலும் இட மதிப்பு இரட்டிக்கும்.",
    c_bin_m: "வலமிருந்து பிட்டுகளை எண்ணுங்கள். இடது முனைப் பிட்டிற்கே உயர்ந்த இட மதிப்பு.",
    c_bin_e: "இந்த எண் {p}, {a} மற்றும் {b} இடையே உள்ளது.",
    c_roman_h: "எழுத்துகளை உரோம எண்களாகப் படியுங்கள் (I=1, V=5, X=10, L=50, C=100, D=500, M=1000).",
    c_roman_m: "பெரிய எண்ணுக்கு முன் சிறிய எண் வந்தால் கழிக்கவும்; இல்லையெனில் கூட்டவும்.",
    c_roman_e: "மதிப்பு {a} மற்றும் {b} இடையே.",
    c_roman_add_e: "ஒவ்வொரு எண்ணையும் மாற்றிக் கூட்டுங்கள். தொகை {a} மற்றும் {b} இடையே.",
    c_letters_h: "ஒவ்வொரு எழுத்தும் அகரவரிசை இடம் (A=1, B=2, … Z=26).",
    c_letters_m: "“{a}” என்பது {n}. அனைத்து இட மதிப்புகளையும் கூட்டுங்கள்.",
    c_letters_e: "{n} எழுத்துகள் உள்ளன, தொகை {a}க்கு மிகாது.",
    c_shift_h: "ஒவ்வொரு இலக்கமும் ஒரே அளவு நகர்த்தப்பட்டுள்ளது (9க்குப் பின் 0).",
    c_shift_m: "நகர்த்தம் +{k}.",
    c_shift_e: "முதல் இலக்கம் {a} ஆனது {b}.",
    c_rule_h: "எல்லா எடுத்துக்காட்டுகளுக்கும் பொருந்தும் ஒரு விதியைக் கண்டு கடைசி எண்ணுக்குப் பயன்படுத்துங்கள்.",
    c_rule_m: "{a}ஐக் கவனியுங்கள்.",
    c_rule_mul: "ஒவ்வொரு எண்ணும் {k} ஆல் பெருக்கி {c} கூட்டப்படுகிறது.",
    c_rule_sq: "ஒவ்வொரு விடையும் எண்ணின் வர்க்கம் கூட்டல் {c}.",
    c_rule_rev: "இலக்கங்கள் தலைகீழாக எழுதப்பட்டுள்ளன.",
    c_rule_dsum: "இலக்கங்கள் கூட்டி {k} ஆல் பெருக்கப்படுகின்றன.",
    c_rule_e: "அதே விதியை {a}க்குப் பயன்படுத்துங்கள்.",
    c_clock_h: "குட்டை முள் மணி; நீண்ட முள் நிமிடம்.",
    c_clock_m: "மணிமுள் {h} அருகில் உள்ளது.",
    c_clock_e: "மணி {h}. நிமிட முள் {p}வை நோக்குகிறது.",
    c_clock_add_h: "கடிகார நேரத்துடன் கொடுக்கப்பட்ட மணி, நிமிடத்தைக் கூட்டுங்கள்.",
    c_clock_add_m: "காட்டும் நேரத்திலிருந்து {h} மணி {m} நிமிடம் கூட்டுங்கள்.",
    c_clock_add_e: "நிமிடத்தைக் கூட்டினால் நிமிட முள் {m}இல் நிற்கும்.",
    c_odd_h: "வடிவம், நிறம், சுழற்சி, பிரதிபலிப்பு ஆகியவற்றை ஒப்பிடுங்கள்.",
    c_odd_m_shape: "ஒரு உருவம் மற்றவற்றிலிருந்து வேறு வடிவம்.",
    c_odd_m_color: "ஒரு உருவம் மற்றவற்றிலிருந்து வேறு நிறம்.",
    c_odd_m_turn: "ஒரு உருவம் வேறு கோணத்தில் சுழற்றப்பட்டுள்ளது.",
    c_odd_m_flip: "ஒரு உருவம் பிரதிபலிப்பாகப் புரட்டப்பட்டுள்ளது.",
    c_odd_e: "{a}வைக் கூர்ந்து பாருங்கள்.",
    c_tri_h: "சிறிய முக்கோணங்கள் சேர்ந்து உருவாகும் பெரியவை உட்பட அனைத்து முக்கோணங்களையும் எண்ணுங்கள்.",
    c_tri_m: "மேல் முனையிலிருந்து {n} கோடுகள் இறங்குகின்றன (இரண்டு பக்கங்கள் தவிர).",
    c_tri_e: "வெளிப்புறப் பெரிய முக்கோணத்தையும் குறுக்குப் பட்டைகளையும் மறக்காதீர்கள்.",
    c_sq_h: "சிறிய கட்டங்கள் மட்டும் அல்ல; 1×1, 2×2 என அனைத்து சதுரங்களையும் எண்ணுங்கள்.",
    c_sq_m: "கட்டம் {a} வரிசை × {b} நெடுவரிசை.",
    c_sq_e: "மிகச் சிறிய சதுரங்கள் {n}; பெரியவையும் சேருங்கள்.",
    c_dice_h: "எல்லாப் புள்ளிகளையும் கூட்டுங்கள்.",
    c_dice_m: "{n} பகடைகள் உள்ளன.",
    c_dice_e: "ஒரு பகடையில் {n} புள்ளிகள். தொகை {a} மற்றும் {b} இடையே.",
    c_star_h: "நட்சத்திரங்களை மட்டும் எண்ணுங்கள்; மற்ற வடிவங்களைத் தவிருங்கள்.",
    c_star_m: "நட்சத்திரத்திற்கு ஐந்து முனைகள். வட்டம், சதுரம், முக்கோணம் எண்ண வேண்டாம்.",
    c_star_e: "{a}க்கு மேல், {b}க்குக் கீழ் நட்சத்திரங்கள் உள்ளன.",
    c_mem_h: "முதல் உருப்படி முதல் கடைசி வரை மனதில் மீண்டும் காணுங்கள்.",
    c_mem_m: "எத்தனை உருப்படிகள் தோன்றின, எந்த வரிசையில் என்பதைக் கவனியுங்கள்.",
    c_mem_e: "முதல் உருப்படி {a} ஆக இருந்தது.",
    c_lock_h: "மிகக் கண்டிப்பான ஊகத்திலிருந்து தொடங்குங்கள். 🟢 = சரியான இலக்கம் சரியான இடத்தில், 🟡 = சரியான இலக்கம் தவறான இடத்தில்.",
    c_lock_m: "குறியீட்டில் {n} வெவ்வேறு இலக்கங்கள் உள்ளன.",
    c_lock_e: "முதல் இலக்கம் {a}, {b} அல்லது {c}.",
    c_matrix_h: "ஒவ்வொரு வரிசையிலும் முதல் இரண்டு எண்களை ஒரே விதி மூன்றாவதாக்குகிறது.",
    c_matrix_e: "அந்த விதியை {a} மற்றும் {b}க்குப் பயன்படுத்துங்கள்.",
    c_mat_add: "ஒவ்வொரு வரிசையும் முதல் இரண்டு எண்களைக் கூட்டுகிறது.",
    c_mat_sub: "ஒவ்வொரு வரிசையும் இரண்டாவதை முதலிலிருந்து கழிக்கிறது.",
    c_mat_mul: "ஒவ்வொரு வரிசையும் முதல் இரண்டு எண்களைப் பெருக்குகிறது.",
    c_mat_ap: "ஒவ்வொரு வரிசையிலும் மூன்று எண்கள் ஒரு கூட்டுத் தொடர்.",
    c_mat_addk: "ஒவ்வொரு வரிசையும் முதல் இரண்டைக் கூட்டி {k}ஐயும் சேர்க்கிறது.",
    c_mat_addmul: "ஒவ்வொரு வரிசையும் முதல் இரண்டைக் கூட்டி {k} ஆல் பெருக்குகிறது.",
    c_mat_mulsub: "ஒவ்வொரு வரிசையும் முதல் × இரண்டாம், பிறகு முதலைக் கழிக்கிறது.",
    c_mat_sqadd: "ஒவ்வொரு வரிசையும் முதல் எண்ணின் வர்க்கம் கூட்டல் இரண்டாம் எண்.",
    c_mat_mulplus: "ஒவ்வொரு வரிசையும் இரு எண்களின் பெருக்கல் கூட்டல் இரண்டு எண்களும்.",
    c_order_h: "ஆட்களை ஒரு வரிசையில் நிறுத்தி, குறிப்பு உறுதிப்படுத்தும்வரை முதலில் வையுங்கள்.",
    c_order_m: "{n}ஆம் இடத்தில் யார் என்பதே கேள்வி.",
    c_order_e: "விடை {a} அல்ல.",
    c_liar_h: "பொய்யர் என்றால் அவரது வாக்கியத்தின் எதிரே உண்மை.",
    c_liar_m: "ஒவ்வொரு பேச்சாளரின் வகையையும் கண்டுபிடிக்கவும். பதில் பொய்யர் எண்கள் வரிசையில்; யாரும் இல்லை என்றால் பூஜ்ஜியம்.",
    c_liar_e_t: "{n}ஆம் நபர் உண்மை பேசுபவர்.",
    c_liar_e_l: "{n}ஆம் நபர் பொய்யர்.",
    c_syl_h: "முன் வரிகள் அனுமதிக்கும் எல்லா நிலைகளிலும் கடைசி வரி நிற்கும்போது மட்டுமே அது உறுதி.",
    c_syl_m: "முன் வரிகள் உண்மையாகும் ஒரு படத்தை வரைந்து பாருங்கள். கடைசி வரி கட்டாயமா?",
    c_syl_e: "எதிர் எடுத்துக்காட்டு கிடைத்தால் உறுதியில்லை; இல்லையெனில் உறுதி.",
    c_grid_h: "ஒவ்வொரு ஆளையும் ஒரு நெடுவரிசையில் வைத்து, குறிப்பு கட்டாயப்படுத்தும்வற்றை மட்டும் நிரப்புங்கள்.",
    c_grid_m: "{a} யாருடையது என்று கண்டறிய வேண்டும்.",
    c_grid_e: "விடை {a} அல்ல.",
    c_oddword_h: "இவற்றில் மூன்று சொற்கள் ஒரே குழுவைச் சேர்ந்தவை.",
    c_oddword_m: "பொதுக் குழு: {a}.",
    c_oddword_e: "வேறுபட்டது ஒரு {a} அல்ல.",
    c_opp_h: "எதிர் பொருள் கொண்ட சொல் வேண்டும்.",
    c_opp_m: "“{a}” என்பதன் பொதுவான எதிர்ச்சொல்லை எண்ணுங்கள்.",
    c_opp_e: "அது “{a}” என்று தொடங்கி {n} எழுத்துகள் கொண்டது.",
    c_scramble_h: "ஓடுகளைச் சரியான வரிசையில் வைத்தால் ஒரு பொதுவான சொல் ஆகும்.",
    c_scramble_m: "சொல்லுக்கு {n} ஓடுகள்; “{a}” என்று தொடங்கும்.",
    c_scramble_e: "முதல் இரண்டு ஓடுகள் வரிசையில் “{a}” பிறகு “{b}”.",
    c_calc_h: "வழக்கமான வரிசை: முதலில் அடைப்புக்குறி, பிறகு × ÷, பிறகு + −.",
    c_calc_m: "முதன்மைச் செயலை முதலில் கணக்கிடுங்கள்.",
    c_calc_e: "விடை {a} மற்றும் {b} இடையே.",
    c_code_h: "எடுத்துக்காட்டுகளின் விதியைக் கண்டு மீண்டும் ஒருமுறை பயன்படுத்துங்கள்.",
    c_code_m: "இடது இலக்கங்களையும் வலது இலக்கங்களையும் ஒப்பிடுங்கள்.",
    c_code_e: "விடை {a} மற்றும் {b} இடையே.",
    g_fruit: "பழங்கள்",
    g_veg: "காய்கறி",
    g_land: "நில விலங்குகள்",
    g_bird: "பறவை",
    g_planet: "கிரகங்கள்",
    g_moon: "நிலா (கிரகம் அல்ல)",
    g_string: "நரம்புக் கருவிகள்",
    g_drum: "முரசு",
    g_metal: "உலோகங்கள்",
    g_gem: "ரத்னம்",
    g_flat: "தட்டையான (2-D) வடிவங்கள்",
    g_solid: "திண்ம (3-D) வடிவம்",
    g_month: "மாதங்கள்",
    g_day: "வாரத்தின் நாள்",
    g_colour: "நிறங்கள்",
    g_notcol: "நிறம்",
    g_road: "சாலை வாகனங்கள்",
    g_water: "நீர் வாகனம்",
    g_body: "உடல் பாகங்கள்",
    g_cloth: "ஆடை",
    g_sweet: "இனிப்புகள்",
    g_spicy: "காரம்",
    g_birds: "பறவைகள்",
    g_mammal: "பாலூட்டி"
  };
  CL.te = {
    mpReact: "ప్రతిస్పందన",
    r_clue: "క్లూ",
    r_cluePick: "ఒక క్లూ ఎంచుకోండి",
    r_clueEasy: "సులభ క్లూ",
    r_clueMed: "మధ్యస్థ క్లూ",
    r_clueHard: "కఠిన క్లూ",
    r_clueCost: "−{n} పాయింట్లు",
    r_clueTaken: "వాడారు",
    r_clueLockEasy: "లెవల్ 11 నుంచి సులభ క్లూ ఉండదు",
    r_clueLockMed: "లెవల్ 26 నుంచి మధ్యస్థ క్లూ ఉండదు",
    r_clueLockAll: "లెవల్ 51 నుంచి క్లూలు ఉండవు",
    r_clueUsed: "వాడిన క్లూలు: {n}",
    r_noClue: "క్లూ వాడలేదు",
    r_newBestClean: "కొత్త ఉత్తమ సమయం · క్లూ లేకుండా",
    r_cleanBest: "క్లూ లేని ఉత్తమ సమయం",
    r_cluesStat: "వాడిన క్లూలు",
    r_cleanStat: "క్లూ లేని విజయాలు",
    b_clean: "క్లూ లేకుండా ×{n}",
    r_clueLeft: "{n} మిగిలాయి",
    r_clueNone: "ఈ లెవల్‌లో క్లూ లేదు",
    c_even: "సరి",
    c_oddnum: "బేసి",
    c_arith_h: "ప్రతి భాగాన్ని వేరుగా లెక్కించి, తరువాత వరుసగా కలపండి లేదా తీసేయండి.",
    c_arith_m: "మొదటి భాగం విలువ {a}.",
    c_arith_e: "భాగాలు కలిపితే సమాధానం {a} మరియు {b} మధ్య ఉంటుంది.",
    c_seq_h: "ప్రతి సంఖ్య మునుపటి దాని నుంచి ఎలా వస్తుందో చూడండి.",
    c_seq_e: "ఆ నియమాన్ని {a}కి వర్తింపజేయండి.",
    c_seq_arith: "ప్రతి సంఖ్య {k} మారుతుంది.",
    c_seq_geo: "ప్రతి సంఖ్యను {k}తో గుణిస్తారు.",
    c_seq_half: "ప్రతి సంఖ్య మునుపటి దాని సగం.",
    c_seq_second: "సంఖ్యల మధ్య తేడా క్రమంగా పెరుగుతుంది.",
    c_seq_sq: "ఇవి వర్గ సంఖ్యలకు దగ్గరగా ఉన్న శ్రేణి.",
    c_seq_alt: "బేసి, సరి స్థానాలు వేర్వేరు నియమాలు అనుసరిస్తాయి.",
    c_seq_fib: "ప్రతి సంఖ్య మునుపటి రెండింటి మొత్తం.",
    c_seq_lin: "ప్రతి సంఖ్య మునుపటిదాన్ని గుణించి ఒక స్థిరాంకం జోడించినది.",
    c_seq_cube: "ఇవి ఘన సంఖ్యలకు దగ్గరగా ఉన్న శ్రేణి.",
    c_seq_fact: "ఒక సంఖ్యను 2, తర్వాత 3, తర్వాత 4…తో గుణించడం ఆలోచించండి.",
    c_seq_prime: "ఇవి వరుస ప్రధాన సంఖ్యలు.",
    c_seq_generic: "ఒకదాని నుంచి తదుపరికి వెళ్లే నియమం కనుక్కోండి.",
    c_sym_h: "మొదటి సమీకరణాల నుంచి ప్రతి చిహ్నం విలువను కనుక్కోండి.",
    c_sym_m: "మొదటి సమీకరణం: {a}.",
    c_sym_e: "ఆ విలువలను చివరి వరుసలో వాడండి. ఫలితం {a} మరియు {b} మధ్య.",
    c_bin_h: "ఇది బైనరీ (ఆధారం-2) సంఖ్య. ఎడమవైపు ప్రతి అడుగునా స్థాన విలువ రెట్టింపు అవుతుంది.",
    c_bin_m: "కుడి నుంచి బిట్‌లను లెక్కించండి. ఎడమ చివరి బిట్‌కే అత్యధిక స్థాన విలువ.",
    c_bin_e: "ఈ సంఖ్య {p}, {a} మరియు {b} మధ్య ఉంది.",
    c_roman_h: "అక్షరాలను రోమన్ అంకెలుగా చదవండి (I=1, V=5, X=10, L=50, C=100, D=500, M=1000).",
    c_roman_m: "పెద్ద అంకెకు ముందు చిన్నది వస్తే తీసేయండి; లేకపోతే కలపండి.",
    c_roman_e: "విలువ {a} మరియు {b} మధ్య.",
    c_roman_add_e: "ప్రతి అంకెను మార్చి కలపండి. మొత్తం {a} మరియు {b} మధ్య.",
    c_letters_h: "ప్రతి అక్షరం వర్ణమాల స్థానం (A=1, B=2, … Z=26).",
    c_letters_m: "“{a}” అంటే {n}. అన్ని స్థాన విలువలు కలపండి.",
    c_letters_e: "{n} అక్షరాలు ఉన్నాయి, మొత్తం {a} మించదు.",
    c_shift_h: "ప్రతి అంకె ఒకే మొత్తం జరిపారు (9 తర్వాత 0).",
    c_shift_m: "మార్పు +{k}.",
    c_shift_e: "మొదటి అంకె {a} {b} అవుతుంది.",
    c_rule_h: "అన్ని ఉదాహరణలకు సరిపోయే ఒక నియమం కనుక్కుని చివరి సంఖ్యకు వర్తింపజేయండి.",
    c_rule_m: "{a}ను జాగ్రత్తగా చూడండి.",
    c_rule_mul: "ప్రతి సంఖ్యను {k}తో గుణించి {c} కలుపుతారు.",
    c_rule_sq: "ప్రతి ఫలితం సంఖ్య వర్గం కలిపి {c}.",
    c_rule_rev: "అంకెలు వ్యతిరేకంగా రాశారు.",
    c_rule_dsum: "అంకెలు కలిపి {k}తో గుణిస్తారు.",
    c_rule_e: "అదే నియమాన్ని {a}కి వర్తింపజేయండి.",
    c_clock_h: "చిన్న ముల్లు గంట; పొడవు ముల్లు నిమిషం.",
    c_clock_m: "గంట ముల్లు {h} దగ్గర ఉంది.",
    c_clock_e: "గంట {h}. నిమిషం ముల్లు {p} వైపు చూపిస్తుంది.",
    c_clock_add_h: "గడియారంలోని సమయానికి ఇచ్చిన గంటలు, నిమిషాలు కలపండి.",
    c_clock_add_m: "కనిపించే సమయం నుంచి {h} గంటలు {m} నిమిషాలు కలపండి.",
    c_clock_add_e: "నిమిషాలు కలిపితే నిమిషం ముల్లు {m} వద్ద ఉంటుంది.",
    c_odd_h: "ఆకారం, రంగు, తిరుగుడు, ప్రతిబింబం — వీటిని పోల్చండి.",
    c_odd_m_shape: "ఒక ఆకృతి మిగతావాటి కంటే వేరు ఆకారం.",
    c_odd_m_color: "ఒక ఆకృతి మిగతావాటి కంటే వేరు రంగు.",
    c_odd_m_turn: "ఒక ఆకృతి వేరు కోణంలో తిప్పబడింది.",
    c_odd_m_flip: "ఒక ఆకృతి ప్రతిబింబంగా తిప్పబడింది.",
    c_odd_e: "{a}ను జాగ్రత్తగా చూడండి.",
    c_tri_h: "చిన్న త్రిభుజాలు కలిసి ఏర్పడే పెద్దవి సహా అన్ని త్రిభుజాలు లెక్కించండి.",
    c_tri_m: "పైనున్న మూల నుంచి {n} గీతలు దిగుతాయి (రెండు వైపులు కాకుండా).",
    c_tri_e: "బయటి పెద్ద త్రిభుజాన్ని, అడ్డు పట్టీలను మర్చిపోవద్దు.",
    c_sq_h: "చిన్న గళ్లు మాత్రమే కాదు; 1×1, 2×2 వంటి అన్ని చతురస్రాలు లెక్కించండి.",
    c_sq_m: "గ్రిడ్ {a} అడ్డు వరుసలు × {b} నిలువు వరుసలు.",
    c_sq_e: "అతి చిన్న చతురస్రాలు {n}; పెద్దవి కూడా కలపండి.",
    c_dice_h: "అన్ని పాచికల మచ్చలు కలపండి.",
    c_dice_m: "{n} పాచికలు ఉన్నాయి.",
    c_dice_e: "ఒక పాచికపై {n} మచ్చలు. మొత్తం {a} మరియు {b} మధ్య.",
    c_star_h: "నక్షత్రాలు మాత్రమే లెక్కించండి; ఇతర ఆకారాలు వదిలేయండి.",
    c_star_m: "నక్షత్రానికి ఐదు మూలలు. వృత్తం, చతురస్రం, త్రిభుజం లెక్కించవద్దు.",
    c_star_e: "{a} కంటే ఎక్కువ, {b} కంటే తక్కువ నక్షత్రాలు ఉన్నాయి.",
    c_mem_h: "మొదటి అంశం నుంచి చివరి వరకు మనసులో మళ్లీ చూడండి.",
    c_mem_m: "ఎన్ని అంశాలు మెరిశాయి, ఏ క్రమంలో వచ్చాయి అనేది గమనించండి.",
    c_mem_e: "మొదటి అంశం {a}.",
    c_lock_h: "అత్యంత కఠినమైన ఊహతో మొదలుపెట్టండి. 🟢 = సరైన అంకె సరైన స్థానంలో, 🟡 = సరైన అంకె తప్పు స్థానంలో.",
    c_lock_m: "కోడ్‌లో {n} వేర్వేరు అంకెలు ఉన్నాయి.",
    c_lock_e: "మొదటి అంకె {a}, {b} లేదా {c}.",
    c_matrix_h: "ప్రతి వరుసలో మొదటి రెండు సంఖ్యలను ఒకే నియమం మూడవదిగా మారుస్తుంది.",
    c_matrix_e: "ఆ నియమాన్ని {a} మరియు {b}కి వర్తింపజేయండి.",
    c_mat_add: "ప్రతి వరుస మొదటి రెండు సంఖ్యలను కలుపుతుంది.",
    c_mat_sub: "ప్రతి వరుస రెండవదాన్ని మొదటి నుంచి తీసేస్తుంది.",
    c_mat_mul: "ప్రతి వరుస మొదటి రెండు సంఖ్యలను గుణిస్తుంది.",
    c_mat_ap: "ప్రతి వరుసలోని మూడు సంఖ్యలు ఒక అంకశ్రేణి.",
    c_mat_addk: "ప్రతి వరుస మొదటి రెండింటిని కలిపి {k} కూడా చేరుస్తుంది.",
    c_mat_addmul: "ప్రతి వరుస మొదటి రెండింటిని కలిపి {k}తో గుణిస్తుంది.",
    c_mat_mulsub: "ప్రతి వరుస మొదటిది × రెండవది, తర్వాత మొదటిది తీసివేత.",
    c_mat_sqadd: "ప్రతి వరుస మొదటి సంఖ్య వర్గం కలిపి రెండవ సంఖ్య.",
    c_mat_mulplus: "ప్రతి వరుస రెండు సంఖ్యల గుణకారం కలిపి రెండు సంఖ్యలు.",
    c_order_h: "వ్యక్తులను ఒక వరుసలో ఉంచి, క్లూ నిర్ధారించేవారిని ముందు నిలపండి.",
    c_order_m: "{n}వ స్థానంలో ఎవరు అనేది ప్రశ్న.",
    c_order_e: "సమాధానం {a} కాదు.",
    c_liar_h: "అబద్ధాలాడేవాడైతే అతని వాక్యానికి వ్యతిరేకం నిజం.",
    c_liar_m: "ప్రతి వ్యక్తి రకాన్ని కనుక్కోండి. సమాధానం అబద్ధాలాడేవారి సంఖ్యలు వరుసగా; ఎవరూ లేకపోతే సున్నా.",
    c_liar_e_t: "{n}వ వ్యక్తి నిజం చెప్పేవాడు.",
    c_liar_e_l: "{n}వ వ్యక్తి అబద్ధాలాడేవాడు.",
    c_syl_h: "ముందు వాక్యాలు అనుమతించే ప్రతి సందర్భంలో చివరి వాక్యం నిలిస్తేనే అది నిశ్చయం.",
    c_syl_m: "ముందు వాక్యాలు నిజమయ్యే ఒక చిత్రం గీసి చూడండి. చివరి వాక్యం తప్పనిసరా?",
    c_syl_e: "వ్యతిరేక ఉదాహరణ దొరికితే నిశ్చయం కాదు; లేకపోతే నిశ్చయం.",
    c_grid_h: "ప్రతి వ్యక్తిని ఒక నిలువు వరుసలో ఉంచి, క్లూ బలవంతం చేసేది మాత్రమే నింపండి.",
    c_grid_m: "{a} ఎవరిది అనేది కనుక్కోవాలి.",
    c_grid_e: "సమాధానం {a} కాదు.",
    c_oddword_h: "వీటిలో మూడు పదాలు ఒకే గుంపుకు చెందినవి.",
    c_oddword_m: "ఉమ్మడి గుంపు: {a}.",
    c_oddword_e: "వేరుగా ఉన్నది ఒక {a} కాదు.",
    c_opp_h: "వ్యతిరేక అర్థం ఉన్న పదం కావాలి.",
    c_opp_m: "“{a}”కి సాధారణ వ్యతిరేక పదం ఆలోచించండి.",
    c_opp_e: "అది “{a}”తో మొదలై {n} అక్షరాలు ఉంటాయి.",
    c_scramble_h: "టైళ్లను సరైన క్రమంలో ఉంచితే ఒక సాధారణ పదం అవుతుంది.",
    c_scramble_m: "పదానికి {n} టైళ్లు; “{a}”తో మొదలవుతుంది.",
    c_scramble_e: "మొదటి రెండు టైళ్లు క్రమంలో “{a}” తర్వాత “{b}”.",
    c_calc_h: "సాధారణ క్రమం: ముందు బ్రాకెట్లు, తర్వాత × ÷, తర్వాత + −.",
    c_calc_m: "అత్యధిక ప్రాధాన్యత గల చర్యను ముందు లెక్కించండి.",
    c_calc_e: "సమాధానం {a} మరియు {b} మధ్య.",
    c_code_h: "ఉదాహరణల్లోని నియమం కనుక్కుని మరోసారి వర్తింపజేయండి.",
    c_code_m: "ఎడమ అంకెలను కుడి అంకెలతో పోల్చండి.",
    c_code_e: "సమాధానం {a} మరియు {b} మధ్య.",
    g_fruit: "పండ్లు",
    g_veg: "కూరగాయ",
    g_land: "నేల జంతువులు",
    g_bird: "పక్షి",
    g_planet: "గ్రహాలు",
    g_moon: "చంద్రుడు (గ్రహం కాదు)",
    g_string: "తంత్ర వాయిద్యాలు",
    g_drum: "డప్పు",
    g_metal: "లోహాలు",
    g_gem: "రత్నం",
    g_flat: "చదునైన (2-D) ఆకారాలు",
    g_solid: "ఘన (3-D) ఆకారం",
    g_month: "నెలలు",
    g_day: "వారంలోని రోజు",
    g_colour: "రంగులు",
    g_notcol: "రంగు",
    g_road: "రోడ్డు వాహనాలు",
    g_water: "నీటి వాహనం",
    g_body: "శరీర భాగాలు",
    g_cloth: "వస్త్రం",
    g_sweet: "తీపి వస్తువులు",
    g_spicy: "కారం",
    g_birds: "పక్షులు",
    g_mammal: "క్షీరదం"
  };
  CL.kn = {
    mpReact: "ಪ್ರತಿಕ್ರಿಯೆ",
    r_clue: "ಸುಳಿವು",
    r_cluePick: "ಒಂದು ಸುಳಿವು ಆರಿಸಿ",
    r_clueEasy: "ಸುಲಭ ಸುಳಿವು",
    r_clueMed: "ಮಧ್ಯಮ ಸುಳಿವು",
    r_clueHard: "ಕಠಿಣ ಸುಳಿವು",
    r_clueCost: "−{n} ಅಂಕಗಳು",
    r_clueTaken: "ಬಳಸಿದೆ",
    r_clueLockEasy: "ಲೆವೆಲ್ 11ರಿಂದ ಸುಲಭ ಸುಳಿವು ಇಲ್ಲ",
    r_clueLockMed: "ಲೆವೆಲ್ 26ರಿಂದ ಮಧ್ಯಮ ಸುಳಿವು ಇಲ್ಲ",
    r_clueLockAll: "ಲೆವೆಲ್ 51ರಿಂದ ಸುಳಿವುಗಳಿಲ್ಲ",
    r_clueUsed: "ಬಳಸಿದ ಸುಳಿವುಗಳು: {n}",
    r_noClue: "ಸುಳಿವು ಬಳಸಿಲ್ಲ",
    r_newBestClean: "ಹೊಸ ಅತ್ಯುತ್ತಮ ಸಮಯ · ಸುಳಿವಿಲ್ಲದೆ",
    r_cleanBest: "ಸುಳಿವಿಲ್ಲದ ಅತ್ಯುತ್ತಮ ಸಮಯ",
    r_cluesStat: "ಬಳಸಿದ ಸುಳಿವುಗಳು",
    r_cleanStat: "ಸುಳಿವಿಲ್ಲದ ಗೆಲುವುಗಳು",
    b_clean: "ಸುಳಿವಿಲ್ಲದೆ ×{n}",
    r_clueLeft: "{n} ಉಳಿದಿದೆ",
    r_clueNone: "ಈ ಲೆವೆಲ್‌ನಲ್ಲಿ ಸುಳಿವಿಲ್ಲ",
    c_even: "ಸಮ",
    c_oddnum: "ಬೆಸ",
    c_arith_h: "ಪ್ರತಿ ಭಾಗವನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಲೆಕ್ಕಹಾಕಿ, ನಂತರ ಕ್ರಮದಲ್ಲಿ ಕೂಡಿಸಿ ಅಥವಾ ಕಳೆಯಿರಿ.",
    c_arith_m: "ಮೊದಲ ಭಾಗದ ಬೆಲೆ {a}.",
    c_arith_e: "ಭಾಗಗಳನ್ನು ಕೂಡಿಸಿದರೆ ಉತ್ತರ {a} ಮತ್ತು {b} ನಡುವೆ ಇದೆ.",
    c_seq_h: "ಪ್ರತಿ ಸಂಖ್ಯೆ ಹಿಂದಿನದರಿಂದ ಹೇಗೆ ಬರುತ್ತದೆ ಎಂದು ನೋಡಿ.",
    c_seq_e: "ಆ ನಿಯಮವನ್ನು {a}ಗೆ ಅನ್ವಯಿಸಿ.",
    c_seq_arith: "ಪ್ರತಿ ಸಂಖ್ಯೆ {k}ರಷ್ಟು ಬದಲಾಗುತ್ತದೆ.",
    c_seq_geo: "ಪ್ರತಿ ಸಂಖ್ಯೆಯನ್ನು {k}ರಿಂದ ಗುಣಿಸಲಾಗುತ್ತದೆ.",
    c_seq_half: "ಪ್ರತಿ ಸಂಖ್ಯೆ ಹಿಂದಿನದರ ಅರ್ಧ.",
    c_seq_second: "ಸಂಖ್ಯೆಗಳ ನಡುವಿನ ಅಂತರವೇ ಕ್ರಮವಾಗಿ ಬೆಳೆಯುತ್ತದೆ.",
    c_seq_sq: "ಇವು ವರ್ಗ ಸಂಖ್ಯೆಗಳಿಗೆ ಹತ್ತಿರವಾದ ಸರಣಿ.",
    c_seq_alt: "ಬೆಸ ಮತ್ತು ಸಮ ಸ್ಥಾನಗಳು ಬೇರೆ ಬೇರೆ ನಿಯಮ ಅನುಸರಿಸುತ್ತವೆ.",
    c_seq_fib: "ಪ್ರತಿ ಸಂಖ್ಯೆ ಹಿಂದಿನ ಎರಡರ ಮೊತ್ತ.",
    c_seq_lin: "ಪ್ರತಿ ಸಂಖ್ಯೆ ಹಿಂದಿನದನ್ನು ಗುಣಿಸಿ ಒಂದು ಸ್ಥಿರಾಂಕ ಸೇರಿಸಿದ್ದು.",
    c_seq_cube: "ಇವು ಘನ ಸಂಖ್ಯೆಗಳಿಗೆ ಹತ್ತಿರವಾದ ಸರಣಿ.",
    c_seq_fact: "ಒಂದು ಸಂಖ್ಯೆಯನ್ನು 2, ನಂತರ 3, ನಂತರ 4… ರಿಂದ ಗುಣಿಸುವುದನ್ನು ಯೋಚಿಸಿ.",
    c_seq_prime: "ಇವು ಕ್ರಮದ ಅವಿಭಾಜ್ಯ ಸಂಖ್ಯೆಗಳು.",
    c_seq_generic: "ಒಂದರಿಂದ ಮುಂದಿನದಕ್ಕೆ ಹೋಗುವ ನಿಯಮವನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ.",
    c_sym_h: "ಮೊದಲ ಸಮೀಕರಣಗಳಿಂದ ಪ್ರತಿ ಚಿಹ್ನೆಯ ಬೆಲೆಯನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ.",
    c_sym_m: "ಮೊದಲ ಸಮೀಕರಣ: {a}.",
    c_sym_e: "ಆ ಬೆಲೆಗಳನ್ನು ಕೊನೆಯ ಸಾಲಿನಲ್ಲಿ ಬಳಸಿ. ಫಲಿತಾಂಶ {a} ಮತ್ತು {b} ನಡುವೆ.",
    c_bin_h: "ಇದು ಬೈನರಿ (ಆಧಾರ-2) ಸಂಖ್ಯೆ. ಎಡಕ್ಕೆ ಪ್ರತಿ ಹೆಜ್ಜೆಯಲ್ಲೂ ಸ್ಥಾನ ಮೌಲ್ಯ ಎರಡುಪಟ್ಟಾಗುತ್ತದೆ.",
    c_bin_m: "ಬಲದಿಂದ ಬಿಟ್‌ಗಳನ್ನು ಎಣಿಸಿ. ಎಡಗಡೆಯ ಬಿಟ್‌ಗೇ ಅತ್ಯಧಿಕ ಸ್ಥಾನ ಮೌಲ್ಯ.",
    c_bin_e: "ಈ ಸಂಖ್ಯೆ {p}, {a} ಮತ್ತು {b} ನಡುವೆ ಇದೆ.",
    c_roman_h: "ಅಕ್ಷರಗಳನ್ನು ರೋಮನ್ ಅಂಕಿಗಳಾಗಿ ಓದಿ (I=1, V=5, X=10, L=50, C=100, D=500, M=1000).",
    c_roman_m: "ದೊಡ್ಡ ಅಂಕಿಯ ಮುಂದೆ ಸಣ್ಣದು ಬಂದರೆ ಕಳೆಯಿರಿ; ಇಲ್ಲದಿದ್ದರೆ ಕೂಡಿಸಿ.",
    c_roman_e: "ಬೆಲೆ {a} ಮತ್ತು {b} ನಡುವೆ.",
    c_roman_add_e: "ಪ್ರತಿ ಅಂಕಿಯನ್ನು ಪರಿವರ್ತಿಸಿ ಕೂಡಿಸಿ. ಮೊತ್ತ {a} ಮತ್ತು {b} ನಡುವೆ.",
    c_letters_h: "ಪ್ರತಿ ಅಕ್ಷರವು ವರ್ಣಮಾಲೆಯ ಸ್ಥಾನ (A=1, B=2, … Z=26).",
    c_letters_m: "“{a}” ಎಂದರೆ {n}. ಎಲ್ಲ ಸ್ಥಾನ ಮೌಲ್ಯಗಳನ್ನು ಕೂಡಿಸಿ.",
    c_letters_e: "{n} ಅಕ್ಷರಗಳಿವೆ, ಮೊತ್ತ {a} ಮೀರುವುದಿಲ್ಲ.",
    c_shift_h: "ಪ್ರತಿ ಅಂಕಿಯನ್ನು ಒಂದೇ ಪ್ರಮಾಣದಲ್ಲಿ ಸರಿಸಲಾಗಿದೆ (9 ನಂತರ 0).",
    c_shift_m: "ಸರಿಸುವಿಕೆ +{k}.",
    c_shift_e: "ಮೊದಲ ಅಂಕಿ {a} ಆಗುತ್ತದೆ {b}.",
    c_rule_h: "ಎಲ್ಲ ಉದಾಹರಣೆಗಳಿಗೆ ಹೊಂದುವ ಒಂದು ನಿಯಮವನ್ನು ಕಂಡು ಕೊನೆಯ ಸಂಖ್ಯೆಗೆ ಅನ್ವಯಿಸಿ.",
    c_rule_m: "{a}ನ್ನು ಗಮನಿಸಿ.",
    c_rule_mul: "ಪ್ರತಿ ಸಂಖ್ಯೆಯನ್ನು {k}ರಿಂದ ಗುಣಿಸಿ {c} ಸೇರಿಸಲಾಗುತ್ತದೆ.",
    c_rule_sq: "ಪ್ರತಿ ಫಲಿತಾಂಶ ಸಂಖ್ಯೆಯ ವರ್ಗಕ್ಕೆ {c} ಸೇರಿಸಿದ್ದು.",
    c_rule_rev: "ಅಂಕಿಗಳನ್ನು ಹಿಮ್ಮುಖವಾಗಿ ಬರೆಯಲಾಗಿದೆ.",
    c_rule_dsum: "ಅಂಕಿಗಳನ್ನು ಕೂಡಿಸಿ {k}ರಿಂದ ಗುಣಿಸಲಾಗುತ್ತದೆ.",
    c_rule_e: "ಅದೇ ನಿಯಮವನ್ನು {a}ಗೆ ಅನ್ವಯಿಸಿ.",
    c_clock_h: "ಚಿಕ್ಕ ಮುಳ್ಳು ಗಂಟೆ; ಉದ್ದ ಮುಳ್ಳು ನಿಮಿಷ.",
    c_clock_m: "ಗಂಟೆ ಮುಳ್ಳು {h} ಹತ್ತಿರದಲ್ಲಿದೆ.",
    c_clock_e: "ಗಂಟೆ {h}. ನಿಮಿಷ ಮುಳ್ಳು {p} ಕಡೆ ತೋರಿಸುತ್ತದೆ.",
    c_clock_add_h: "ಗಡಿಯಾರದ ಸಮಯಕ್ಕೆ ಕೊಟ್ಟ ಗಂಟೆ, ನಿಮಿಷಗಳನ್ನು ಕೂಡಿಸಿ.",
    c_clock_add_m: "ಕಾಣುವ ಸಮಯದಿಂದ {h} ಗಂಟೆ {m} ನಿಮಿಷ ಕೂಡಿಸಿ.",
    c_clock_add_e: "ನಿಮಿಷ ಕೂಡಿಸಿದರೆ ನಿಮಿಷ ಮುಳ್ಳು {m}ರಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ.",
    c_odd_h: "ಆಕಾರ, ಬಣ್ಣ, ತಿರುಗುವಿಕೆ, ಪ್ರತಿಬಿಂಬ — ಇವನ್ನು ಹೋಲಿಸಿ.",
    c_odd_m_shape: "ಒಂದು ಆಕೃತಿ ಇತರವುಗಳಿಗಿಂತ ಬೇರೆ ಆಕಾರ.",
    c_odd_m_color: "ಒಂದು ಆಕೃತಿ ಇತರವುಗಳಿಗಿಂತ ಬೇರೆ ಬಣ್ಣ.",
    c_odd_m_turn: "ಒಂದು ಆಕೃತಿಯನ್ನು ಬೇರೆ ಕೋನದಲ್ಲಿ ತಿರುಗಿಸಲಾಗಿದೆ.",
    c_odd_m_flip: "ಒಂದು ಆಕೃತಿಯನ್ನು ಪ್ರತಿಬಿಂಬವಾಗಿ ತಿರುಗಿಸಲಾಗಿದೆ.",
    c_odd_e: "{a}ನ್ನು ಗಮನವಿಟ್ಟು ನೋಡಿ.",
    c_tri_h: "ಚಿಕ್ಕ ತ್ರಿಕೋನಗಳು ಸೇರಿ ಆಗುವ ದೊಡ್ಡವು ಸಹಿತ ಎಲ್ಲ ತ್ರಿಕೋನಗಳನ್ನು ಎಣಿಸಿ.",
    c_tri_m: "ಮೇಲಿನ ಮೂಲೆಯಿಂದ {n} ರೇಖೆಗಳು ಇಳಿಯುತ್ತವೆ (ಎರಡು ಬದಿಗಳನ್ನು ಬಿಟ್ಟು).",
    c_tri_e: "ಹೊರಗಿನ ದೊಡ್ಡ ತ್ರಿಕೋನ ಮತ್ತು ಅಡ್ಡ ಪಟ್ಟಿಗಳನ್ನು ಮರೆಯಬೇಡಿ.",
    c_sq_h: "ಚಿಕ್ಕ ಕೋಶಗಳು ಮಾತ್ರವಲ್ಲ; 1×1, 2×2 ಮುಂತಾದ ಎಲ್ಲ ಚೌಕಗಳನ್ನು ಎಣಿಸಿ.",
    c_sq_m: "ಜಾಲ {a} ಸಾಲು × {b} ಕಾಲಮ್.",
    c_sq_e: "ಅತಿ ಚಿಕ್ಕ ಚೌಕಗಳು {n}; ದೊಡ್ಡವನ್ನೂ ಸೇರಿಸಿ.",
    c_dice_h: "ಎಲ್ಲ ದಾಳಗಳ ಬಿಂದುಗಳನ್ನು ಕೂಡಿಸಿ.",
    c_dice_m: "{n} ದಾಳಗಳಿವೆ.",
    c_dice_e: "ಒಂದು ದಾಳದಲ್ಲಿ {n} ಬಿಂದುಗಳು. ಮೊತ್ತ {a} ಮತ್ತು {b} ನಡುವೆ.",
    c_star_h: "ನಕ್ಷತ್ರಗಳನ್ನು ಮಾತ್ರ ಎಣಿಸಿ; ಇತರ ಆಕಾರಗಳನ್ನು ಬಿಡಿ.",
    c_star_m: "ನಕ್ಷತ್ರಕ್ಕೆ ಐದು ಮೂಲೆಗಳು. ವೃತ್ತ, ಚೌಕ, ತ್ರಿಕೋನ ಎಣಿಸಬೇಡಿ.",
    c_star_e: "{a}ಕ್ಕಿಂತ ಹೆಚ್ಚು, {b}ಕ್ಕಿಂತ ಕಡಿಮೆ ನಕ್ಷತ್ರಗಳಿವೆ.",
    c_mem_h: "ಮೊದಲ ಅಂಶದಿಂದ ಕೊನೆಯವರೆಗೆ ಮನಸ್ಸಿನಲ್ಲಿ ಮತ್ತೆ ನೋಡಿ.",
    c_mem_m: "ಎಷ್ಟು ಅಂಶಗಳು ಮಿನುಗಿದವು, ಯಾವ ಕ್ರಮದಲ್ಲಿ ಬಂದವು ಎಂಬುದನ್ನು ಗಮನಿಸಿ.",
    c_mem_e: "ಮೊದಲ ಅಂಶ {a} ಆಗಿತ್ತು.",
    c_lock_h: "ಅತ್ಯಂತ ಕಠಿಣ ಊಹೆಯಿಂದ ಪ್ರಾರಂಭಿಸಿ. 🟢 = ಸರಿಯಾದ ಅಂಕಿ ಸರಿಯಾದ ಸ್ಥಳದಲ್ಲಿ, 🟡 = ಸರಿಯಾದ ಅಂಕಿ ತಪ್ಪು ಸ್ಥಳದಲ್ಲಿ.",
    c_lock_m: "ಕೋಡ್‌ನಲ್ಲಿ {n} ವಿಭಿನ್ನ ಅಂಕಿಗಳಿವೆ.",
    c_lock_e: "ಮೊದಲ ಅಂಕಿ {a}, {b} ಅಥವಾ {c}.",
    c_matrix_h: "ಪ್ರತಿ ಸಾಲಿನ ಮೊದಲ ಎರಡು ಸಂಖ್ಯೆಗಳನ್ನು ಒಂದೇ ನಿಯಮ ಮೂರನೆಯದಾಗಿ ಮಾಡುತ್ತದೆ.",
    c_matrix_e: "ಆ ನಿಯಮವನ್ನು {a} ಮತ್ತು {b}ಗೆ ಅನ್ವಯಿಸಿ.",
    c_mat_add: "ಪ್ರತಿ ಸಾಲು ಮೊದಲ ಎರಡು ಸಂಖ್ಯೆಗಳನ್ನು ಕೂಡಿಸುತ್ತದೆ.",
    c_mat_sub: "ಪ್ರತಿ ಸಾಲು ಎರಡನೆಯದನ್ನು ಮೊದಲನೆಯದರಿಂದ ಕಳೆಯುತ್ತದೆ.",
    c_mat_mul: "ಪ್ರತಿ ಸಾಲು ಮೊದಲ ಎರಡು ಸಂಖ್ಯೆಗಳನ್ನು ಗುಣಿಸುತ್ತದೆ.",
    c_mat_ap: "ಪ್ರತಿ ಸಾಲಿನ ಮೂರು ಸಂಖ್ಯೆಗಳು ಸಮಾಂತರ ಶ್ರೇಣಿ.",
    c_mat_addk: "ಪ್ರತಿ ಸಾಲು ಮೊದಲ ಎರಡನ್ನು ಕೂಡಿಸಿ {k}ನನ್ನೂ ಸೇರಿಸುತ್ತದೆ.",
    c_mat_addmul: "ಪ್ರತಿ ಸಾಲು ಮೊದಲ ಎರಡನ್ನು ಕೂಡಿಸಿ {k}ರಿಂದ ಗುಣಿಸುತ್ತದೆ.",
    c_mat_mulsub: "ಪ್ರತಿ ಸಾಲು ಮೊದಲನೆಯದು × ಎರಡನೆಯದು, ನಂತರ ಮೊದಲನೆಯದನ್ನು ಕಳೆಯುವುದು.",
    c_mat_sqadd: "ಪ್ರತಿ ಸಾಲು ಮೊದಲ ಸಂಖ್ಯೆಯ ವರ್ಗಕ್ಕೆ ಎರಡನೆಯ ಸಂಖ್ಯೆ.",
    c_mat_mulplus: "ಪ್ರತಿ ಸಾಲು ಎರಡು ಸಂಖ್ಯೆಗಳ ಗುಣಲಬ್ಧಕ್ಕೆ ಎರಡೂ ಸಂಖ್ಯೆಗಳು.",
    c_order_h: "ಜನರನ್ನು ಒಂದು ಸಾಲಿನಲ್ಲಿ ನಿಲ್ಲಿಸಿ, ಸುಳಿವು ಖಚಿತಪಡಿಸುವವರನ್ನು ಮೊದಲು ಇರಿಸಿ.",
    c_order_m: "{n}ನೇ ಸ್ಥಾನದಲ್ಲಿ ಯಾರು ಎಂಬುದು ಪ್ರಶ್ನೆ.",
    c_order_e: "ಉತ್ತರ {a} ಅಲ್ಲ.",
    c_liar_h: "ಸುಳ್ಳುಗಾರನಾದರೆ ಅವನ ವಾಕ್ಯದ ವಿರುದ್ಧವೇ ಸತ್ಯ.",
    c_liar_m: "ಪ್ರತಿ ವ್ಯಕ್ತಿಯ ಬಗೆಯನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ. ಉತ್ತರ ಸುಳ್ಳುಗಾರರ ಸಂಖ್ಯೆಗಳು ಅನುಕ್ರಮದಲ್ಲಿ; ಯಾರೂ ಇಲ್ಲದಿದ್ದರೆ ಸೊನ್ನೆ.",
    c_liar_e_t: "{n}ನೇ ವ್ಯಕ್ತಿ ಸತ್ಯ ಹೇಳುವವ.",
    c_liar_e_l: "{n}ನೇ ವ್ಯಕ್ತಿ ಸುಳ್ಳುಗಾರ.",
    c_syl_h: "ಮೊದಲ ವಾಕ್ಯಗಳು ಅನುಮತಿಸುವ ಪ್ರತಿ ಸಂದರ್ಭದಲ್ಲೂ ಕೊನೆಯ ಸಾಲು ನಿಂತರೆ ಮಾತ್ರ ಅದು ನಿಶ್ಚಿತ.",
    c_syl_m: "ಮೊದಲ ವಾಕ್ಯಗಳು ನಿಜವಾಗುವ ಒಂದು ಚಿತ್ರ ಬಿಡಿಸಿ ನೋಡಿ. ಕೊನೆಯ ಸಾಲು ಕಡ್ಡಾಯವೇ?",
    c_syl_e: "ವಿರುದ್ಧ ಉದಾಹರಣೆ ಸಿಕ್ಕರೆ ನಿಶ್ಚಿತವಲ್ಲ; ಸಿಗದಿದ್ದರೆ ನಿಶ್ಚಿತ.",
    c_grid_h: "ಪ್ರತಿ ವ್ಯಕ್ತಿಯನ್ನು ಒಂದು ಕಾಲಮ್‌ನಲ್ಲಿ ಇಟ್ಟು, ಸುಳಿವು ಒತ್ತಾಯಿಸುವುದನ್ನು ಮಾತ್ರ ತುಂಬಿಸಿ.",
    c_grid_m: "{a} ಯಾರದು ಎಂದು ಕಂಡುಹಿಡಿಯಬೇಕು.",
    c_grid_e: "ಉತ್ತರ {a} ಅಲ್ಲ.",
    c_oddword_h: "ಇವುಗಳಲ್ಲಿ ಮೂರು ಪದಗಳು ಒಂದೇ ಗುಂಪಿಗೆ ಸೇರಿವೆ.",
    c_oddword_m: "ಸಾಮಾನ್ಯ ಗುಂಪು: {a}.",
    c_oddword_e: "ಬೇರೆಯದು ಒಂದು {a} ಅಲ್ಲ.",
    c_opp_h: "ವಿರುದ್ಧ ಅರ್ಥದ ಪದ ಬೇಕು.",
    c_opp_m: "“{a}”ದ ಸಾಮಾನ್ಯ ವಿರುದ್ಧ ಪದವನ್ನು ಯೋಚಿಸಿ.",
    c_opp_e: "ಅದು “{a}”ದಿಂದ ಆರಂಭವಾಗಿ {n} ಅಕ್ಷರಗಳಿವೆ.",
    c_scramble_h: "ಟೈಲ್‌ಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಇട്ടರೆ ಒಂದು ಸಾಮಾನ್ಯ ಪದವಾಗುತ್ತದೆ.",
    c_scramble_m: "ಪದಕ್ಕೆ {n} ಟೈಲ್‌ಗಳು; “{a}”ದಿಂದ ಆರಂಭ.",
    c_scramble_e: "ಮೊದಲ ಎರಡು ಟೈಲ್‌ಗಳು ಕ್ರಮದಲ್ಲಿ “{a}” ನಂತರ “{b}”.",
    c_calc_h: "ಸಾಮಾನ್ಯ ಕ್ರಮ: ಮೊದಲು ಆವರಣ, ನಂತರ × ÷, ನಂತರ + −.",
    c_calc_m: "ಅತ್ಯುನ್ನತ ಆದ್ಯತೆಯ ಕ್ರಿಯೆಯನ್ನು ಮೊದಲು ಲೆಕ್ಕಹಾಕಿ.",
    c_calc_e: "ಉತ್ತರ {a} ಮತ್ತು {b} ನಡುವೆ.",
    c_code_h: "ಉದಾಹರಣೆಗಳ ನಿಯಮವನ್ನು ಕಂಡು ಮತ್ತೊಮ್ಮೆ ಅನ್ವಯಿಸಿ.",
    c_code_m: "ಎಡ ಅಂಕಿಗಳನ್ನು ಬಲ ಅಂಕಿಗಳೊಂದಿಗೆ ಹೋಲಿಸಿ.",
    c_code_e: "ಉತ್ತರ {a} ಮತ್ತು {b} ನಡುವೆ.",
    g_fruit: "ಹಣ್ಣುಗಳು",
    g_veg: "ತರಕಾರಿ",
    g_land: "ನೆಲದ ಪ್ರಾಣಿಗಳು",
    g_bird: "ಹಕ್ಕಿ",
    g_planet: "ಗ್ರಹಗಳು",
    g_moon: "ಚಂದ್ರ (ಗ್ರಹವಲ್ಲ)",
    g_string: "ತಂತಿ ವಾದ್ಯಗಳು",
    g_drum: "ಚರ್ಮವಾದ್ಯ",
    g_metal: "ಲೋಹಗಳು",
    g_gem: "ರತ್ನ",
    g_flat: "ಚಪ್ಪಟೆ (2-D) ಆಕಾರಗಳು",
    g_solid: "ಘನ (3-D) ಆಕಾರ",
    g_month: "ತಿಂಗಳುಗಳು",
    g_day: "ವಾರದ ದಿನ",
    g_colour: "ಬಣ್ಣಗಳು",
    g_notcol: "ಬಣ್ಣ",
    g_road: "ರಸ್ತೆ ವಾಹನಗಳು",
    g_water: "ನೀರಿನ ವಾಹನ",
    g_body: "ದೇಹದ ಭಾಗಗಳು",
    g_cloth: "ಬಟ್ಟೆ",
    g_sweet: "ಸಿಹಿ ವಸ್ತುಗಳು",
    g_spicy: "ಖಾರ",
    g_birds: "ಹಕ್ಕಿಗಳು",
    g_mammal: "ಸಸ್ತನಿ"
  };
  Object.keys(CL).forEach(function (l) { Object.keys(CL[l]).forEach(function (k) { S[l][k] = CL[l][k]; }); });

  var FUNL = {
  "en": {
    "cat_kadam": "Kadamkatha",
    "cat_funny": "Funny riddle",
    "cat_trick": "Trick question",
    "cat_lateral": "Lateral thinking",
    "cat_emoji": "Emoji puzzle",
    "cat_rebus": "Picture-word",
    "cat_odd": "Odd one out",
    "cat_trivia": "Did you know?",
    "cat_mystery": "Mini mystery",
    "modeReason": "Infinite Puzzles",
    "r_title": "Infinite Puzzles",
    "modeReasonSub": "Riddles, kadamkathas, emoji & trick puzzles plus logic. Endless levels, timers, crowns"
  },
  "ml": {
    "cat_kadam": "കടംകഥ",
    "cat_funny": "തമാശ കടങ്കഥ",
    "cat_trick": "കുസൃതി ചോദ്യം",
    "cat_lateral": "വേറിട്ട ചിന്ത",
    "cat_emoji": "ഇമോജി പസിൽ",
    "cat_rebus": "ചിത്രവാക്ക്",
    "cat_odd": "കൂട്ടം തെറ്റിയത്",
    "cat_trivia": "അറിയാമോ?",
    "cat_mystery": "കുഞ്ഞു രഹസ്യം",
    "modeReason": "അനന്ത പസിലുകൾ",
    "r_title": "അനന്ത പസിലുകൾ",
    "modeReasonSub": "കടംകഥ, കുസൃതിച്ചോദ്യം, ഇമോജി, ലോജിക്. അവസാനമില്ലാത്ത ലെവലുകൾ, ടൈമർ, കിരീടങ്ങൾ"
  },
  "ta": {
    "cat_kadam": "விடுகதை",
    "cat_funny": "நகைச்சுவை புதிர்",
    "cat_trick": "குறும்புக் கேள்வி",
    "cat_lateral": "மாற்றுச் சிந்தனை",
    "cat_emoji": "எமோஜி புதிர்",
    "cat_rebus": "படம்-சொல்",
    "cat_odd": "வேறுபட்டது",
    "cat_trivia": "தெரியுமா?",
    "cat_mystery": "சிறு மர்மம்",
    "modeReason": "முடிவில்லா புதிர்கள்",
    "r_title": "முடிவில்லா புதிர்கள்",
    "modeReasonSub": "விடுகதை, குறும்புக் கேள்வி, எமோஜி, தர்க்கம். முடிவில்லா நிலைகள், டைமர், கிரீடங்கள்"
  },
  "te": {
    "cat_kadam": "చిక్కు ప్రశ్న",
    "cat_funny": "సరదా పొడుపు",
    "cat_trick": "చిలిపి ప్రశ్న",
    "cat_lateral": "విభిన్న ఆలోచన",
    "cat_emoji": "ఎమోజీ పజిల్",
    "cat_rebus": "బొమ్మ-పదం",
    "cat_odd": "భిన్నమైనది",
    "cat_trivia": "తెలుసా?",
    "cat_mystery": "చిన్న రహస్యం",
    "modeReason": "అంతులేని పజిల్స్",
    "r_title": "అంతులేని పజిల్స్",
    "modeReasonSub": "పొడుపు కథలు, చిలిపి ప్రశ్నలు, ఎమోజీ, తర్కం. అంతులేని స్థాయిలు, టైమర్, కిరీటాలు"
  },
  "kn": {
    "cat_kadam": "ಒಗಟು",
    "cat_funny": "ತಮಾಷೆ ಒಗಟು",
    "cat_trick": "ತರ್ಲೆ ಪ್ರಶ್ನೆ",
    "cat_lateral": "ಬೇರೆ ರೀತಿಯ ಯೋಚನೆ",
    "cat_emoji": "ಎಮೋಜಿ ಒಗಟು",
    "cat_rebus": "ಚಿತ್ರ-ಪದ",
    "cat_odd": "ಬೇರೆಯದು",
    "cat_trivia": "ಗೊತ್ತೇ?",
    "cat_mystery": "ಪುಟ್ಟ ರಹಸ್ಯ",
    "modeReason": "ಅಂತ್ಯವಿಲ್ಲದ ಒಗಟುಗಳು",
    "r_title": "ಅಂತ್ಯವಿಲ್ಲದ ಒಗಟುಗಳು",
    "modeReasonSub": "ಒಗಟು, ತರ್ಲೆ ಪ್ರಶ್ನೆ, ಎಮೋಜಿ, ತರ್ಕ. ಕೊನೆಯಿಲ್ಲದ ಹಂತಗಳು, ಟೈಮರ್, ಕಿರೀಟಗಳು"
  }
};
  Object.keys(FUNL).forEach(function (l) { Object.keys(FUNL[l]).forEach(function (k) { S[l][k] = FUNL[l][k]; }); });

  var LANGS = [
    { code: "en", name: "English", native: "English", font: "'Noto Sans', system-ui, sans-serif" },
    { code: "ml", name: "Malayalam", native: "മലയാളം", font: "'Noto Sans Malayalam', 'Noto Sans', sans-serif" },
    { code: "ta", name: "Tamil", native: "தமிழ்", font: "'Noto Sans Tamil', 'Noto Sans', sans-serif" },
    { code: "te", name: "Telugu", native: "తెలుగు", font: "'Noto Sans Telugu', 'Noto Sans', sans-serif" },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", font: "'Noto Sans Kannada', 'Noto Sans', sans-serif" }
  ];

  var NAMES = {
    en: ["Arya", "Arjun", "Meera", "Rahul", "Divya", "Nishad", "Lakshmi", "Vivek"],
    ml: ["ആര്യ", "അർജുൻ", "മീര", "രാഹുൽ", "ദിവ്യ", "നിഷാദ്", "ലക്ഷ്മി", "വിവേക്"],
    ta: ["ஆர்யா", "அர்ஜுன்", "மீரா", "ராகுல்", "திவ்யா", "நிஷாத்", "லட்சுமி", "விவேக்"],
    te: ["ఆర్య", "అర్జున్", "మీరా", "రాహుల్", "దివ్య", "నిషాద్", "లక్ష్మి", "వివేక్"],
    kn: ["ಆರ್ಯ", "ಅರ್ಜುನ್", "ಮೀರಾ", "ರಾಹುಲ್", "ದಿವ್ಯಾ", "ನಿಷಾದ್", "ಲಕ್ಷ್ಮಿ", "ವಿವೇಕ್"]
  };

  function has(lang) { return !!S[lang]; }
  function t(lang, key, vars) {
    var tbl = S[lang] || S.en;
    var s = tbl[key];
    if (s == null) s = S.en[key];
    if (s == null) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? String(vars[k]) : m; });
    return s;
  }
  function botName(lang, idx) { var l = NAMES[lang] || NAMES.en; return l[idx % l.length]; }

  return { S: S, LANGS: LANGS, NAMES: NAMES, t: t, has: has, botName: botName };
});
