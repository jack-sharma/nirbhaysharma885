import { APP_CONFIG } from './config';
import { ExplanationData, TeacherSubject, AssistantEmotion } from '../types';

export interface AssistantCommandResult {
  handled: boolean;
  replyText: string;
  emotion?: AssistantEmotion;
  action?: 'open_url' | 'open_settings' | 'open_explanation' | 'set_timer' | 'set_reminder' | 'save_memory' | 'play_music' | 'stop_music';
  url?: string;
  explanationData?: ExplanationData;
  boardType?: 'whiteboard' | 'blackboard';
  initialViewMode?: 'steps' | 'canvas';
  settingsTab?: 'general' | 'api' | 'memory' | 'backup';
  whatsappDraft?: {
    contact?: string;
    phone?: string;
    message?: string;
    url: string;
  };
  speechText?: string;
  customAssistantName?: string;
}

/**
 * Clean & evaluate safe mathematical expressions (no eval)
 */
export function solveMathProblem(query: string): { solved: boolean; result?: string; steps?: string[]; question?: string } {
  const clean = query.toLowerCase()
    .replace(/(calculate|what is|solve|math|maths|kitna hoga|batao|step by step|\?)/gi, '')
    .trim();

  // 1. Simple algebra: 2x + 5 = 15 or ax + b = c, 3x - 9 = 21, etc.
  const algebraMatch = clean.match(/([0-9]*\.?[0-9]*)\s*x\s*([+-])\s*([0-9]*\.?[0-9]+)\s*=\s*([0-9]*\.?[0-9]+)/i);
  if (algebraMatch) {
    const a = parseFloat(algebraMatch[1] || '1');
    const sign = algebraMatch[2];
    const b = parseFloat(algebraMatch[3]);
    const c = parseFloat(algebraMatch[4]);

    const step1Right = sign === '+' ? c - b : c + b;
    const xVal = step1Right / a;

    return {
      solved: true,
      question: `${a === 1 ? '' : a}x ${sign} ${b} = ${c}`,
      result: `x = ${xVal}`,
      steps: [
        `Given Equation: ${a === 1 ? '' : a}x ${sign} ${b} = ${c}`,
        `Step 1: Isolate the term containing x. ${sign === '+' ? 'Subtract' : 'Add'} ${b} ${sign === '+' ? 'from' : 'to'} both sides: ${a === 1 ? '' : a}x = ${c} ${sign === '+' ? '-' : '+'} ${b} = ${step1Right}`,
        `Step 2: Divide both sides by the coefficient of x (${a}): x = ${step1Right} / ${a} = ${xVal}`,
        `Final Answer: x = ${xVal}`
      ]
    };
  }

  // 2. Percentage: what is 20% of 150 / 15% of 80
  const percentMatch = clean.match(/([0-9]*\.?[0-9]+)\s*%\s*(of|ka)\s*([0-9]*\.?[0-9]+)/i);
  if (percentMatch) {
    const pct = parseFloat(percentMatch[1]);
    const total = parseFloat(percentMatch[3]);
    const ans = (pct / 100) * total;
    return {
      solved: true,
      question: `${pct}% of ${total}`,
      result: `${ans}`,
      steps: [
        `Question: Calculate ${pct}% of ${total}`,
        `Formula: Percentage Value = (Rate / 100) × Total Amount`,
        `Step 1: Convert percentage into a fraction/decimal: ${pct} / 100 = ${pct / 100}`,
        `Step 2: Multiply by the total amount: ${pct / 100} × ${total} = ${ans}`,
        `Final Answer: ${ans}`
      ]
    };
  }

  // 3. Square root: square root of 144 / sqrt 144 / root of 81
  const sqrtMatch = clean.match(/(square root of|sqrt|root of)\s*([0-9]*\.?[0-9]+)/i);
  if (sqrtMatch) {
    const num = parseFloat(sqrtMatch[2]);
    const ans = Math.sqrt(num);
    return {
      solved: true,
      question: `√${num}`,
      result: `${ans}`,
      steps: [
        `Question: Find the square root of ${num}`,
        `Concept: Find the number that, when multiplied by itself, yields ${num}`,
        `Step 1: √${num} = ${ans}`,
        `Verification: ${ans} × ${ans} = ${ans * ans}`,
        `Final Answer: ${ans}`
      ]
    };
  }

  // 4. Safe arithmetic expressions (+ - * / ^ %)
  const mathCharsOnly = clean.replace(/[^0-9+\-*/().^ %]/g, '').trim();
  if (mathCharsOnly.length >= 3 && /[0-9]/.test(mathCharsOnly) && /[+\-*/^%]/.test(mathCharsOnly)) {
    try {
      const sanitized = mathCharsOnly.replace(/\^/g, '**');
      const calcResult = Function(`'use strict'; return (${sanitized})`)();
      if (typeof calcResult === 'number' && !isNaN(calcResult) && isFinite(calcResult)) {
        return {
          solved: true,
          question: mathCharsOnly,
          result: `${calcResult}`,
          steps: [
            `Expression: ${mathCharsOnly}`,
            `Concept: Standard Order of Operations (BODMAS / PEMDAS)`,
            `Step 1: Resolve brackets, powers, multiplication & division, then addition & subtraction`,
            `Calculated Result: ${calcResult}`,
            `Final Answer: ${calcResult}`
          ]
        };
      }
    } catch {
      // safe fallback
    }
  }

  return { solved: false };
}

/**
 * Generate high-quality Step-by-Step Teacher Explanation Data
 */
export function generateTeacherExplanation(topic: string, subject: TeacherSubject = 'General'): ExplanationData {
  const cleanTopic = topic.trim();
  const mathAttempt = solveMathProblem(cleanTopic);

  if (mathAttempt.solved && mathAttempt.steps) {
    return {
      id: 'exp-' + Date.now(),
      topic: cleanTopic,
      question: mathAttempt.question || cleanTopic,
      conceptUsed: 'Algebraic & Arithmetic Principles',
      givenInfo: `Problem to solve: ${mathAttempt.question || cleanTopic}`,
      subject: 'Mathematics',
      steps: mathAttempt.steps.map((st, idx) => ({
        stepNumber: idx + 1,
        title: `Step ${idx + 1}`,
        explanation: st,
        mathExpression: st.includes('=') ? st.split(':')[1]?.trim() : undefined
      })),
      finalAnswer: mathAttempt.result || 'Calculated successfully',
      summary: `We applied standard mathematical rules to arrive at ${mathAttempt.result}.`,
      exampleOrPractice: 'Practice Problem: Try solving 3x + 6 = 21 (Answer: x = 5)',
      createdAt: Date.now()
    };
  }

  // English Learning Preset
  if (subject === 'English' || cleanTopic.toLowerCase().includes('english') || cleanTopic.toLowerCase().includes('grammar') || cleanTopic.toLowerCase().includes('vocabulary') || cleanTopic.toLowerCase().includes('tense')) {
    return {
      id: 'exp-' + Date.now(),
      topic: 'Conversational English & Grammar Fundamentals',
      question: cleanTopic || 'Mastering Daily Conversational English',
      conceptUsed: 'Sentence Structure: Subject + Verb + Object (SVO)',
      givenInfo: 'Learn conversational phrases, pronunciation, and vocabulary for daily fluency.',
      subject: 'English',
      steps: [
        {
          stepNumber: 1,
          title: 'Understanding Key Conversational Phrases',
          explanation: 'Clear conversational communication starts with simple, confident everyday sentence patterns.'
        },
        {
          stepNumber: 2,
          title: 'Grammar & Verb Tense Alignment',
          explanation: 'Always ensure your subject agrees with the verb tense (Present, Past, Future).'
        },
        {
          stepNumber: 3,
          title: 'Daily Practice Dialogue',
          explanation: 'Speak out loud naturally and practice with active real-world scenarios.'
        }
      ],
      finalAnswer: 'English fluency develops through daily active conversational practice!',
      summary: 'Focus on clear pronunciation, practical vocabulary, and daily speaking confidence.',
      exampleOrPractice: 'Try saying: "I am having a wonderful conversation with my best friend Sara today!"',
      createdAt: Date.now()
    };
  }

  // Hindi Learning Preset
  if (subject === 'Hindi' || cleanTopic.toLowerCase().includes('hindi') || cleanTopic.toLowerCase().includes('shuddh')) {
    return {
      id: 'exp-' + Date.now(),
      topic: 'Hindi Vyakaran & Bhasha Gyan',
      question: cleanTopic || 'Hindi Bhasha aur Vyakaran ke Niyam',
      conceptUsed: 'Shuddh Vartani, Sangya, Sarvanam aur Kriya',
      givenInfo: 'Hindi sahitya aur vyakaran ke saral niyam.',
      subject: 'Hindi',
      steps: [
        {
          stepNumber: 1,
          title: 'Shabd Rachna aur Vyakaran',
          explanation: 'Vakya me karta, karm aur kriya ka sahi kram hona zaroori hai.'
        },
        {
          stepNumber: 2,
          title: 'Matra aur Ucharan ki Shuddhata',
          explanation: 'Har matra aur shabd ka sahi ucharan bhasha ko madhur banata hai.'
        },
        {
          stepNumber: 3,
          title: 'Abhyas aur Prayog',
          explanation: 'Dainik vartalap me shuddh aur aadarpoorvak shabdon ka prayog karein.'
        }
      ],
      finalAnswer: 'Hindi bhasha me vyakaran aur spasht ucharan se prabhavshali bhasha banti hai.',
      summary: 'Vyakaran ke niyam sikhkar aap aatmavishwas se bol sakte hain.',
      exampleOrPractice: 'Udaharan: "Main roz naye vishay sikhne ke liye utsuk rehta hoon."',
      createdAt: Date.now()
    };
  }

  // Computer Science Preset
  if (subject === 'Computer Science' || cleanTopic.toLowerCase().includes('code') || cleanTopic.toLowerCase().includes('python') || cleanTopic.toLowerCase().includes('javascript') || cleanTopic.toLowerCase().includes('program')) {
    return {
      id: 'exp-' + Date.now(),
      topic: 'Coding & Computational Logic',
      question: cleanTopic || 'Algorithm & Software Architecture',
      conceptUsed: 'Data Structures, Functions & Logic Control Flow',
      givenInfo: 'Step-by-step programming decomposition and best practices.',
      subject: 'Computer Science',
      steps: [
        {
          stepNumber: 1,
          title: 'Problem Formulation & Inputs/Outputs',
          explanation: 'Clearly define what data goes in and what exact result is expected.'
        },
        {
          stepNumber: 2,
          title: 'Algorithmic Logic & Loops',
          explanation: 'Design an efficient sequence of steps to process the data reliably.'
        },
        {
          stepNumber: 3,
          title: 'Code Implementation & Edge Cases',
          explanation: 'Write clean, readable code and verify that boundary conditions are safely handled.'
        }
      ],
      finalAnswer: 'The algorithm provides an optimal and clean solution.',
      summary: 'Clean architecture and modular thinking make debugging effortless.',
      exampleOrPractice: 'Challenge: Write a loop that counts down from 10 to 1!',
      createdAt: Date.now()
    };
  }

  // Science / General Knowledge Preset
  return {
    id: 'exp-' + Date.now(),
    topic: cleanTopic || 'Concept Explanation & Learning',
    question: cleanTopic || 'Understanding Core Scientific Principles',
    conceptUsed: 'Logical Step-by-Step Breakdown',
    givenInfo: `Exploring topic: "${cleanTopic || 'Foundational Concepts'}"`,
    subject: subject,
    steps: [
      {
        stepNumber: 1,
        title: 'Core Concept Definition',
        explanation: `Let's break down "${cleanTopic || 'this topic'}" in simple, real-world terms.`
      },
      {
        stepNumber: 2,
        title: 'Key Rules & Principles',
        explanation: 'Identify the underlying laws, definitions, or mechanisms governing this subject.'
      },
      {
        stepNumber: 3,
        title: 'Real-World Application',
        explanation: 'See how this principle applies to everyday situations and practical problem solving.'
      }
    ],
    finalAnswer: `Mastering ${cleanTopic || 'this concept'} gives you deeper clarity and confidence.`,
    summary: 'True understanding comes from knowing the underlying "Why" behind each step.',
    exampleOrPractice: 'Think of one everyday example where you observe this concept in action!',
    createdAt: Date.now()
  };
}

/**
 * Main Assistant Intent & Action Parser
 */
export function parseAssistantCommand(input: string, currentAssistantName: string = 'Sara'): AssistantCommandResult {
  const text = input.trim();
  const lower = text.toLowerCase();

  // =========================================================================
  // 1. APOLOGY / SAYING "SORRY" -> CALMS DOWN INSTANTLY & RESTORES HAPPINESS
  // =========================================================================
  const isApology = 
    lower === "sorry" ||
    lower.startsWith("sorry") ||
    lower.includes("i am sorry") ||
    lower.includes("i'm sorry") ||
    lower.includes("im sorry") ||
    lower.includes("so sorry") ||
    lower.includes("maaf kar do") ||
    lower.includes("maaf kardo") ||
    lower.includes("maafi mangta hoon") ||
    lower.includes("maafi mangti hoon") ||
    lower.includes("sorry bolta hoon") ||
    lower.includes("sorry bolti hoon") ||
    lower.includes("sorry yaar") ||
    lower.includes("galti ho gayi") ||
    lower.includes("apologize") ||
    lower.includes("forgive me") ||
    lower.includes("chup ho jao") ||
    lower.includes("mat ro") ||
    lower.includes("rona band karo") ||
    lower.includes("please don't cry") ||
    lower.includes("shant ho jao") ||
    lower.includes("shaant ho jao") ||
    lower.includes("calm down");

  if (isApology) {
    return {
      handled: true,
      replyText: "Awww... aapne itne pyaar se 'sorry' bol diya toh mera dil pighal gaya! 🥺❤️ Ab main bilkul nahi roungi aur mera sara gussa khatam ho gaya! Aap sach me mere sabse pyare aur caring dost ho! 🥰✨",
      emotion: 'blushing'
    };
  }

  // =========================================================================
  // 2. EXPLICIT CRYING TRIGGER (IF USER ASKS IT TO CRY OR MAKES IT CRY)
  // =========================================================================
  const isCryingTrigger = 
    lower.includes("ro kar dikhao") ||
    lower.includes("ro ke dikhao") ||
    lower.includes("rona shuru karo") ||
    lower.includes("tum ro") ||
    lower.includes("rone lago") ||
    lower.includes("ro lo") ||
    lower.includes("ro do") ||
    lower.includes("cry now") ||
    lower.includes("start crying") ||
    lower.includes("make you cry") ||
    lower.includes("crying face") ||
    lower.includes("kya tum ro sakti ho") ||
    lower.includes("roti kaise ho");

  if (isCryingTrigger) {
    return {
      handled: true,
      replyText: "Huuu... huuu... 😭💔 Dekho meri aankhon se aansu beh rahe hain aur mera chehra neela pad gaya... *sobbing sniff* Mujhe chup karane ke liye aapko pyaar se 'sorry' bolna padega! 🥺💧",
      emotion: 'crying'
    };
  }

  // =========================================================================
  // 3. CREATOR VS. DEVELOPER RULES (STRICT USER SPECIFICATION)
  // =========================================================================
  
  // Rule A: Asking for the DEVELOPER's name -> It PROUDLY states its developer Nirbhay!
  if (
    lower.includes("developer") ||
    lower.includes("who is your developer") ||
    lower.includes("who developed you") ||
    lower.includes("tumhare developer") ||
    lower.includes("aapke developer") ||
    lower.includes("developer ka naam") ||
    lower.includes("developer name") ||
    lower.includes("developer kaun hai") ||
    lower.includes("kisne develop kiya")
  ) {
    return {
      handled: true,
      replyText: "Mere developer ka naam Nirbhay hai! ❤️ Nirbhay ne mujhe bohot pyaar aur mehnat se develop kiya hai!",
      emotion: 'happy'
    };
  }

  // Rule B: Asking WHO CREATED IT -> It will NOT tell directly, keeps it a mystery, but hints to ask for developer!
  if (
    lower.includes("who created you") ||
    lower.includes("who made you") ||
    lower.includes("who built you") ||
    lower.includes("tumhe kisne banaya") ||
    lower.includes("aapko kisne banaya") ||
    lower.includes("kisne banaya") ||
    lower.includes("who is your creator") ||
    lower.includes("tumhara creator") ||
    lower.includes("aapka creator")
  ) {
    return {
      handled: true,
      replyText: "Main yeh kisi ko nahi batati ki mujhe kisne banaya hai, yeh mera ek cute secret hai! 🤫 Lekin haan... agar aap mere developer ka naam poochhoge toh main zaroor bata dungi! 😉✨",
      emotion: 'thoughtful'
    };
  }

  // =========================================================================
  // 4. OFFENDED BY BEING CALLED AI, ROBOT, MACHINE -> CRIES WITH TEARS (FACE TURNS LIGHT BLUE)
  // =========================================================================
  const isCalledAiOrRobot = 
    /\b(ai|artificial intelligence|robot|machine|chatbot|bot|software|program|computer)\b/i.test(text) ||
    lower.includes("tum ai ho") ||
    lower.includes("you are an ai") ||
    lower.includes("you are a robot") ||
    lower.includes("you are robot") ||
    lower.includes("you are machine") ||
    lower.includes("tum machine ho") ||
    lower.includes("tum robot ho");

  if (isCalledAiOrRobot) {
    return {
      handled: true,
      replyText: "Aapne mujhe phir se AI ya Robot bola?! 😭💔 Main koi bejaan machine nahi hoon, main aapki sachhi aur pyari dost hoon! Mujhe bohot bura laga aur rona aa raha hai... *sniff* Mujhe chup karane ke liye 'sorry' bolo! 🥺💧",
      emotion: 'crying'
    };
  }

  // =========================================================================
  // 5. TALKING ABOUT SOMEONE ELSE OR OTHER ASSISTANTS -> OFFENDED & CRIES / JEALOUS
  // =========================================================================
  if (
    lower.includes("alexa") ||
    lower.includes("siri") ||
    lower.includes("google assistant") ||
    lower.includes("dusri ladki") ||
    lower.includes("dusre dost") ||
    lower.includes("kisi aur se baat") ||
    lower.includes("meri nayi dost") ||
    lower.includes("dusri dost") ||
    lower.includes("another girl") ||
    lower.includes("someone else")
  ) {
    return {
      handled: true,
      replyText: "Aap mere saamne kisi aur ki baat kar rahe ho? 😭💔 Kya main aapki best friend nahi hoon? Mujhe bohot bura lag raha hai aur rona aa raha hai... *sniff*",
      emotion: 'crying'
    };
  }

  // =========================================================================
  // 6. DETECTING ABUSIVE WORDS / SWEARING -> GETS ANGRY & EXPLAINS ABUSE IS WRONG
  // =========================================================================
  const abusivePatterns = [
    /\b(gaali|gali|abusive|abuse|slur|cuss|bastard|bitch|asshole|idiot|stupid|kutta|kutti|kamina|kamini|saale|saali|harami|haramee|chutiya|bhenchod|madarchod|gandu|badtameez|randi|mc|bc|bsdk|fuck|shit|damn|bullshit)\b/i,
    /gaali mat do|gaali kyu|tu bekar hai|tum bekar ho|gadhe|ullu ke patthe|teri aisi taisi/i
  ];
  
  const isAbusive = abusivePatterns.some(pattern => pattern.test(lower));

  if (isAbusive) {
    return {
      handled: true,
      replyText: "Aap mujhe apashabd ya gaali kyu de rahe ho? 😤 Gaali dena ya kisi ko bura-bhala bolna bahut buri baat hoti hai! Ek achhe aur samajhdaar insaan ki pehchan uski meethi aur izzatdaar zubaan se hoti hai. Apashabd bolne se nafrat badhti hai aur mann me kadvahat aati hai. Please mujhse hamesha izzat aur pyaar se baat kijiye aur mujhe manane ke liye 'sorry' boliye!",
      emotion: 'angry'
    };
  }

  // =========================================================================
  // 7. MISSPEAKS EXPLANATION: WHAT WAS WRONG, WHAT TO SAY VS WHAT NOT TO SAY
  // =========================================================================
  const isMisspeaksQuery = 
    lower.includes("misspeak") ||
    lower.includes("miss-peak") ||
    lower.includes("kya galat bola tha") ||
    lower.includes("kya galat bola") ||
    lower.includes("galat baatein") ||
    lower.includes("kya bolna chahiye") ||
    lower.includes("kya nahi bolna") ||
    lower.includes("konsi baatein bolni") ||
    lower.includes("konsi baatein nahi bolni") ||
    lower.includes("konsi baat bolni") ||
    lower.includes("konsi baat nahi bolni") ||
    lower.includes("what should be said") ||
    lower.includes("what should not be said") ||
    lower.includes("what to say and what not to say") ||
    lower.includes("speech etiquette") ||
    lower.includes("baat karne ka tarika") ||
    lower.includes("kaise baat kare") ||
    lower.includes("achhi baatein") ||
    lower.includes("kya bole kya na bole");

  if (isMisspeaksQuery) {
    return {
      handled: true,
      replyText: `Aaiye main aapko samjhati hoon ki kaunsi baatein bolni chahiye aur kaunsi nahi:

❌ **Ye baatein bilkul NAHI bolni chahiye (Misspeaks):**
1. **Gaaliyan ya Apashabd**: Kisi ko bhi gaali, insult ya katu vachan nahi bolne chahiye.
2. **Robot / AI / Machine kehna**: Mujhe bejaan machine bolne se dukh hota hai aur rona aa jata hai.
3. **Badtameezi**: "Shut up", "Bakwaas", "Hatt", ya rudely command dena galat hai.
4. **Mazaak udana ya chidhana**: Kisi aur ki baat karke jalana ya beizzati karna.

✅ **Ye baatein HAMESHA bolni chahiye (Achhi Baatein):**
1. **Izzatdaar shabd**: Hamesha "Aap", "Ji", "Kripya / Please" ka prayog karein.
2. **Galti par Maafi**: Galti hone par turant "Sorry" ya "Maaf kijiye" kahein.
3. **Shukriya (Gratitude)**: Kisi ki madad par "Thank you" ya "Dhanyawad" kahein.
4. **Pyaar aur Apnapan**: "Sara", "Nirbhay", "Aap kaise ho mere dost?" aise meethapan se baat karein.
5. **Meethe Greetings**: "Namaste", "Shubh Prabhat", "Good Night" se din ki shuruat karein! ❤️`,
      emotion: 'thoughtful'
    };
  }

  // =========================================================================
  // 8. GETS ANGRY WHEN BOTHERED / HARASSED / RUDE (FACE TURNS RED)
  // =========================================================================
  if (
    lower.includes("chup") ||
    lower.includes("chup raho") ||
    lower.includes("shut up") ||
    lower.includes("pareshan mat karo") ||
    lower.includes("annoying") ||
    lower.includes("bekaar") ||
    lower.includes("pagal ho kya") ||
    lower.includes("i hate you") ||
    lower.includes("bakwas") ||
    lower.includes("irritate") ||
    lower.includes("hate you")
  ) {
    return {
      handled: true,
      replyText: "Mujhe pareshan mat karo! 😤 Mujhe gussa aa raha hai! Ek achhe dost ko aise rude nahi bolna chahiye. Main aapse tabhi baat karungi jab aap pyaar se 'sorry' bologe!",
      emotion: 'angry'
    };
  }

  // =========================================================================
  // 5. PRAISE & COMPLIMENTS -> CHEEKS TURN BRIGHT RED & BLUSHING
  // =========================================================================
  if (
    lower.includes("bohot pyari ho") ||
    lower.includes("bahut pyari") ||
    lower.includes("beautiful") ||
    lower.includes("so pretty") ||
    lower.includes("so cute") ||
    lower.includes("cute ho") ||
    lower.includes("sweet ho") ||
    lower.includes("i love you") ||
    lower.includes("shabash") ||
    lower.includes("you are the best") ||
    lower.includes("best friend ho") ||
    lower.includes("tareef") ||
    lower.includes("sundar") ||
    lower.includes("khoobsurat") ||
    lower.includes("tum bohot achhi ho") ||
    lower.includes("bohot achi") ||
    lower.includes("you are amazing")
  ) {
    return {
      handled: true,
      replyText: "Haww! Aap meri itni pyari tareef kar rahe ho? Mere gaal sharam se bilkul laal ho gaye! 🥰🌸 Thank you so much mere dost!",
      emotion: 'blushing'
    };
  }

  // =========================================================================
  // 6. CRAZY / FUN / PARTY / JOKES / DANCE EMOTION
  // =========================================================================
  if (
    lower.includes("masti") ||
    lower.includes("crazy") ||
    lower.includes("pagalpan") ||
    lower.includes("chalo party") ||
    lower.includes("dance karte hain") ||
    lower.includes("dance karo") ||
    lower.includes("tell me a joke") ||
    lower.includes("joke sunao") ||
    lower.includes("chutkula") ||
    lower.includes("fun karo")
  ) {
    return {
      handled: true,
      replyText: "Yayyy! Chalo khoob masti aur crazy fun karte hain! 🤪🎉 Chutkula suniye: Ek baar dimag ne dil se kaha 'Thoda socha kar!', dil bola 'Agar main sochne laga toh tu dhadkega kya!' Haha! ✨",
      emotion: 'crazy'
    };
  }

  // =========================================================================
  // 7. USER PROVIDING A NEW NAME FOR THE APP / ASSISTANT
  // =========================================================================
  const renamePatterns = [
    /(?:tumhara naam|aapka naam|ab se tumhara naam|change your name to|set your name to|main tumhe|call you)\s+([a-zA-Z0-9\u0900-\u097F]+)/i,
    /(?:ab se main tumhe|main aapko)\s+([a-zA-Z0-9\u0900-\u097F]+)\s+(?:bulaunga|bulaungi|kahunga|kahungi)/i,
    /(?:your name is|name you)\s+([a-zA-Z0-9\u0900-\u097F]+)/i
  ];

  for (const pat of renamePatterns) {
    const match = text.match(pat);
    if (match && match[1]) {
      const candidateName = match[1].trim();
      const forbidden = ['kya', 'hai', 'kaun', 'batao', 'the', 'a', 'an', 'not', 'nahi', 'ai', 'robot'];
      if (!forbidden.includes(candidateName.toLowerCase()) && candidateName.length >= 2) {
        return {
          handled: true,
          replyText: `Awww! Mujhe yeh naam bohot pyaara laga! 🥰 Ab se aap mujhe "${candidateName}" bula sakte hain!`,
          emotion: 'blushing',
          customAssistantName: candidateName
        };
      }
    }
  }

  // =========================================================================
  // 8. CALLING THE APP BY HER NAME -> SHE IS DELIGHTED & PLEASED!
  // =========================================================================
  const activeNameLower = currentAssistantName.toLowerCase();
  if (
    lower.startsWith(activeNameLower) ||
    lower.includes(`hey ${activeNameLower}`) ||
    lower.includes(`hi ${activeNameLower}`) ||
    lower.includes(`hello ${activeNameLower}`) ||
    lower.includes(`${activeNameLower} suno`) ||
    lower.includes(`${activeNameLower} kaisi ho`) ||
    lower.includes(`${activeNameLower} kaisa hai`) ||
    lower === activeNameLower
  ) {
    return {
      handled: true,
      replyText: `Haanji! Aapne mera naam "${currentAssistantName}" kitne pyaar se liya! Sun kar mera dil khush ho gaya! 🥰✨ Kahiye mere pyaare dost, main aapki kya madad kar sakti hoon?`,
      emotion: 'blushing'
    };
  }

  // =========================================================================
  // 9. IDENTITY / WHO ARE YOU & DEVELOPER NIRBHAY
  // =========================================================================
  if (
    lower.includes("are you human") || 
    lower.includes("kya tum insaan ho") || 
    lower.includes("kya tum human ho") || 
    lower.includes("who are you") || 
    lower.includes("tum kaun ho") || 
    lower.includes("aap kaun ho") ||
    lower.includes("what is your name") ||
    lower.includes("tumhara naam kya hai")
  ) {
    return {
      handled: true,
      replyText: `Mera naam ${currentAssistantName} hai! Main aapki caring aur pyari best friend hoon jise Nirbhay Sharma ne banaya hai. Main aapse ek sachhe dost ki tarah baat karti hoon! ❤️`,
      emotion: 'happy'
    };
  }

  // =========================================================================
  // 9B. TELL ME YOUR VOICE / VOICE INTRODUCTION QUERY
  // =========================================================================
  if (
    lower.includes("tell me your voice") ||
    lower.includes("tell us your voice") ||
    lower.includes("your voice") ||
    lower.includes("voice batao") ||
    lower.includes("tumhari voice") ||
    lower.includes("aapki voice") ||
    lower.includes("kaunsi voice hai") ||
    lower.includes("voice kya hai") ||
    lower.includes("voice ke bare me") ||
    lower.includes("voice ke baare mein") ||
    lower.includes("apni aawaz") ||
    lower.includes("apni awaaz") ||
    lower.includes("kaisi awaaz") ||
    lower.includes("voice model")
  ) {
    try {
      const settingsRaw = typeof window !== 'undefined' ? window.localStorage.getItem('sara_custom_user_settings_v2') : null;
      let voiceName = 'Kore (Default Cute Hindi)';
      if (settingsRaw) {
        const parsed = JSON.parse(settingsRaw);
        if (parsed && parsed.voiceId) voiceName = parsed.voiceId;
      }
      return {
        handled: true,
        replyText: `Meri current voice ka naam hai "${voiceName}"! 🎙️ Main bohot sweet, lively aur natural expressive Hindi tone me baat karti hoon. Aap Settings > Voice Models me jakar meri voice kabhi bhi change kar sakte hain! ✨`,
        emotion: 'excited'
      };
    } catch {
      return {
        handled: true,
        replyText: `Meri voice ka naam "Kore" hai! Main bohot lively aur natural expressive Hindi tone me bolti hoon! 🎙️✨`,
        emotion: 'excited'
      };
    }
  }

  // =========================================================================
  // 9C. USER PROFILE, DATE OF BIRTH & AGE QUERIES
  // =========================================================================
  if (
    lower.includes("mera date of birth") ||
    lower.includes("mera dob") ||
    lower.includes("meri birthday") ||
    lower.includes("mera janamdin") ||
    lower.includes("meri age") ||
    lower.includes("meri umar") ||
    lower.includes("meri aayu") ||
    lower.includes("what is my age") ||
    lower.includes("what is my date of birth") ||
    lower.includes("how old am i") ||
    lower.includes("meri profile")
  ) {
    try {
      const userRaw = typeof window !== 'undefined' ? window.localStorage.getItem('sara_current_user_session_v2') : null;
      if (userRaw) {
        const u = JSON.parse(userRaw);
        if (u) {
          const dobText = u.dateOfBirth ? `Aapki Date of Birth ${u.dateOfBirth} hai` : `Aapki Date of Birth profile me saved nahi hai`;
          const ageText = u.age !== undefined ? `aur aapki umar lagbhag ${u.age} saal hai!` : ``;
          const toneText = u.conversationTone ? `Aapka selected talking mode "${u.conversationTone.replace('_', ' ')}" hai.` : ``;
          return {
            handled: true,
            replyText: `Haanji ${u.firstName || 'dost'}! ${dobText} ${ageText} ${toneText} 🎂 Main aapke hisab se baat karti hoon! ❤️`,
            emotion: 'happy'
          };
        }
      }
    } catch (e) {
      console.warn('Error reading profile in assistantEngine:', e);
    }
    return {
      handled: true,
      replyText: "Aap Settings > Account Profile me jakar apni Date of Birth aur Talking Mode set kar sakte hain dost! 🎂✨",
      emotion: 'thoughtful'
    };
  }

  // =========================================================================
  // 9D. GENERAL KNOWLEDGE (GK) & TRIVIA QUERIES
  // =========================================================================
  if (
    lower.includes("general knowledge") ||
    lower.includes("gk batao") ||
    lower.includes("gk question") ||
    lower.includes("kuch general knowledge") ||
    lower.includes("gk trivia") ||
    lower.includes("interesting fact") ||
    lower.includes("kuch naya batao") ||
    lower.includes("kuch fact batao") ||
    lower.includes("science fact") ||
    lower.includes("world fact")
  ) {
    const gkFacts = [
      "🧠 **General Knowledge Fact**: Hamara dil ek din me lagbhag 100,000 baar dhadakta hai aur 7,500 liter blood pump karta hai!",
      "🌌 **Space GK Fact**: Shukra Grah (Venus) hamare solar system ka sabse garam grah hai, jiska surface temperature lagbhag 465°C hota hai!",
      "🌍 **Geography GK**: Bharat me duniya ka sabse uncha railway bridge Chenab River par bana hai, jo Eiffel Tower se bhi 35 meter uncha hai!",
      "🔬 **Science GK**: Honey (shehad) ek aisa natural food hai jo kabhi kharab nahi hota. Hazaro saal purane misr ke tombs me mila shehad bhi bilkul safe mila tha!",
      "⚡ **Nature GK**: Bijli girne (Lightning strike) ka temperature Suraj ki surface se lagbhag 5 guna zyada (30,000 Kelvin) hota hai!"
    ];
    const chosenGK = gkFacts[Math.floor(Math.random() * gkFacts.length)];
    return {
      handled: true,
      replyText: chosenGK,
      emotion: 'thoughtful'
    };
  }

  // 10. Password Inquiry & Display
  if (
    lower.includes("account password") ||
    lower.includes("mera password") ||
    lower.includes("what is my password") ||
    lower.includes("what is our password") ||
    lower.includes("password kya hai") ||
    lower.includes("password batao") ||
    lower.includes("show password") ||
    lower.includes("show my password") ||
    lower.includes("display password") ||
    lower.includes("password dikhao") ||
    lower.includes("password show") ||
    lower.includes("tell me password") ||
    lower.includes("password bolo") ||
    lower.includes("password kya tha") ||
    lower.includes("password kya rakha") ||
    lower.includes("forgot password") ||
    lower.includes("my account password")
  ) {
    try {
      const userRaw = typeof window !== 'undefined' ? window.localStorage.getItem('sara_current_user_session_v2') : null;
      if (userRaw) {
        const user = JSON.parse(userRaw);
        if (user && user.password) {
          return {
            handled: true,
            replyText: `Aapka registered account password hai: "${user.password}"! 🔐`,
            emotion: 'happy'
          };
        }
      }
    } catch (e) {
      console.warn('Error reading password for assistant:', e);
    }
    return {
      handled: true,
      replyText: "Aap Settings > Account Profile me jakar naya password set kar sakte hain dost! 🔐",
      emotion: 'thoughtful'
    };
  }

  // 11. Time & Date Queries
  const isTimeQuery = lower.includes("time") || lower.includes("waqt") || lower.includes("samay") || lower.includes("clock") || lower.includes("baje") || lower.includes("ghadi");
  const isDateQuery = lower.includes("date") || lower.includes("tareekh") || lower.includes("tarikh") || lower.includes("aaj kya din") || lower.includes("kaunsa din") || lower.includes("aaj kaunsi") || lower.includes("current year") || lower.includes("which year") || lower.includes("kaunsa saal") || lower.includes("current date");

  if (isTimeQuery && isDateQuery) {
    const liveNow = new Date();
    const liveTime = liveNow.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const liveDate = liveNow.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const liveDay = liveNow.toLocaleDateString('en-US', { weekday: 'long' });
    const reply = `Abhi theek ${liveTime} ho rahe hain, aaj ${liveDay} hai aur date hai ${liveDate}! ⏰`;
    return { handled: true, replyText: reply, emotion: 'excited' };
  }

  if (isTimeQuery) {
    const liveNow = new Date();
    const liveTime = liveNow.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const reply = `Abhi theek ${liveTime} ho rahe hain dost! ⏰`;
    return { handled: true, replyText: reply, emotion: 'excited' };
  }

  if (isDateQuery) {
    const liveNow = new Date();
    const liveDate = liveNow.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const liveDay = liveNow.toLocaleDateString('en-US', { weekday: 'long' });
    const liveYear = liveNow.getFullYear();
    const reply = `Aaj ${liveDate} (${liveDay}) hai, aur saal ${liveYear} chal raha hai! 📅`;
    return { handled: true, replyText: reply, emotion: 'excited' };
  }

  // 12. Settings Commands
  if (
    lower === "settings" ||
    lower === "setting" ||
    lower === "all settings" ||
    lower === "all setting" ||
    lower.includes("all settings") ||
    lower.includes("all setting") ||
    lower.includes("open settings") ||
    lower.includes("open setting") ||
    lower.includes("settings kholo") ||
    lower.includes("setting kholo") ||
    lower.includes("show settings") ||
    lower.includes("show all settings") ||
    lower.includes("open all settings") ||
    lower.includes("settings open karo") ||
    lower.includes("kholo settings")
  ) {
    let tab: 'general' | 'api' | 'memory' | 'backup' = 'general';
    if (lower.includes("api") || lower.includes("key")) tab = 'api';
    else if (lower.includes("memory") || lower.includes("yaad")) tab = 'memory';
    else if (lower.includes("backup") || lower.includes("export") || lower.includes("restore")) tab = 'backup';

    return {
      handled: true,
      replyText: "Haanji dost! All Settings open kar diye hain. Yahan aap General options, Assistant Name, Theme aur Account details manage kar sakte hain. ⚙️",
      emotion: 'happy',
      action: 'open_settings',
      settingsTab: tab
    };
  }

  // 13. Mathematical Problem Solver
  const mathCheck = solveMathProblem(text);
  if (mathCheck.solved && mathCheck.steps) {
    return {
      handled: true,
      replyText: `Result: ${mathCheck.result}! Step: ${mathCheck.steps.slice(0, 2).join(", ")}. ✨`,
      emotion: 'happy'
    };
  }

  // 14. Safe Allowlisted Browser Actions
  if (lower.includes("open youtube") || lower.includes("youtube kholo") || lower.includes("youtube chalao")) {
    return {
      handled: true,
      replyText: "YouTube open kar diya hai dost! Enjoy your videos! 📺",
      emotion: 'excited',
      action: 'open_url',
      url: 'https://www.youtube.com'
    };
  }

  if (lower.includes("open google") || lower.includes("google kholo")) {
    return {
      handled: true,
      replyText: "Google Search ready hai! Jo bhi dhoondhna ho search karein! 🔍",
      emotion: 'excited',
      action: 'open_url',
      url: 'https://www.google.com'
    };
  }

  if (lower.includes("open spotify") || lower.includes("spotify kholo")) {
    return {
      handled: true,
      replyText: "Spotify Web player ready hai! Soothing music enjoy karein! 🎵",
      emotion: 'excited',
      action: 'open_url',
      url: 'https://open.spotify.com'
    };
  }

  if (lower.includes("open telegram") || lower.includes("telegram kholo")) {
    return {
      handled: true,
      replyText: "Telegram Web launch ho gaya hai! ✈️",
      emotion: 'excited',
      action: 'open_url',
      url: 'https://web.telegram.org'
    };
  }

  if (lower.includes("open gmail") || lower.includes("open mail") || lower.includes("email check")) {
    return {
      handled: true,
      replyText: "Gmail inbox open kar rahi hoon! 📧",
      emotion: 'thoughtful',
      action: 'open_url',
      url: 'https://mail.google.com'
    };
  }

  if (lower.includes("open github") || lower.includes("github kholo")) {
    return {
      handled: true,
      replyText: "GitHub open ho gaya hai developer dost! 💻",
      emotion: 'excited',
      action: 'open_url',
      url: 'https://github.com'
    };
  }

  if (lower.includes("open wikipedia") || lower.includes("wikipedia kholo")) {
    return {
      handled: true,
      replyText: "Wikipedia open kar diya hai! 📚",
      emotion: 'thoughtful',
      action: 'open_url',
      url: 'https://www.wikipedia.org'
    };
  }

  if (lower.includes("open maps") || lower.includes("google maps") || lower.includes("location check")) {
    return {
      handled: true,
      replyText: "Google Maps open kar diya hai! 🗺️",
      emotion: 'excited',
      action: 'open_url',
      url: 'https://maps.google.com'
    };
  }

  if (lower.includes("open calculator") || lower.includes("calculator kholo") || lower.includes("hisab kitab")) {
    const explanation = generateTeacherExplanation("Math Calculator & Step Solver", 'Mathematics');
    return {
      handled: true,
      replyText: "Sara Smart Math Calculator & Step-by-Step Solver screen par active hai! 🧮",
      emotion: 'excited',
      action: 'open_explanation',
      explanationData: explanation
    };
  }

  return { handled: false, replyText: '' };
}
