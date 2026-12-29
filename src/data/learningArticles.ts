export type LearningCategory =
  | 'Vocabulary Building'
  | 'English Spelling'
  | 'Word Formation'
  | 'Commonly Confused Words'
  | 'English Grammar'
  | 'Word Puzzles'
  | 'Brain Training'
  | 'Language Learning Tips';

export const LEARNING_CATEGORIES: LearningCategory[] = [
  'Vocabulary Building',
  'English Spelling',
  'Word Formation',
  'Commonly Confused Words',
  'English Grammar',
  'Word Puzzles',
  'Brain Training',
  'Language Learning Tips',
];

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  examples?: { label: string; detail: string }[];
}

export interface LearningArticle {
  id: string;
  slug: string;
  title: string;
  category: LearningCategory;
  readTime: string;
  publishedDate: string;
  summary: string;
  intro: string;
  sections: ArticleSection[];
  tips: string[];
  conclusion: string;
  relatedIds: string[];
}

export const LEARNING_ARTICLES: LearningArticle[] = [
  {
    id: 'word-families-vocab',
    slug: 'building-vocabulary-with-word-families',
    title: 'How One-Letter Word Families Multiply Your Vocabulary',
    category: 'Vocabulary Building',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    summary: 'Learn how grouping words that differ by a single letter helps you recall dozens of English nouns, verbs, and adjectives naturally.',
    intro: 'Memorizing unrelated words from a long list is slow and easy to forget. In contrast, word families connect familiar spellings so every new word anchors directly to one you already know. That is the exact mental pattern behind every round of Word Switch.',
    sections: [
      {
        heading: 'Why Connected Words Stick Longer',
        paragraphs: [
          'When you change a single letter inside a word, your brain reuses the sound pattern, rhythm, and length of the original word. Instead of memorizing four isolated spellings, you store one frame and swap one slot at a time.',
          'Consider the four-letter frame _ATE. Once you know GATE, you can rapidly recall LATE, MATE, RATE, FATE, DATE, and HATE—each with its own meaning and part of speech.',
        ],
        examples: [
          { label: 'Initial swap', detail: 'COLD → GOLD → BOLD → FOLD → HOLD → TOLD' },
          { label: 'Vowel swap', detail: 'SHIP → SHOP (noun to noun/verb shift)' },
          { label: 'Final swap', detail: 'MAKE → MATE → MARE → MACE → MALE' },
        ],
      },
      {
        heading: 'Turning Spelling Chains Into Meaning Maps',
        paragraphs: [
          'To move beyond spelling recognition, pair each word in a chain with a quick mental image or sentence. Notice when a single letter turns a concrete object into an action word or an emotion.',
          'For example, switching P to S in SPINE creates SWINE? No—keep one letter change: SPINE → SHINE (noun to verb/noun) or SPINE → SPITE (physical structure to feeling). Linking meaning shifts sharpens both reading comprehension and speaking accuracy.',
        ],
      },
    ],
    tips: [
      'After finishing a match, pick three words from the history list and write one short sentence using each.',
      'Start with four-letter chains before jumping to five- and six-letter families.',
      'Keep a small notebook of surprising single-letter swaps you learned from opponents.',
    ],
    conclusion: 'Grouping words by one-letter distance turns spelling practice into an intuitive web of meaning. Every game you play reinforces hundreds of connected English words automatically.',
    relatedIds: ['vowel-swaps-spelling', 'word-ladder-strategy', 'daily-vocab-habits'],
  },
  {
    id: 'everyday-vs-literary',
    slug: 'everyday-words-vs-precise-synonyms',
    title: 'Everyday Words vs. Precise Alternatives for Clearer English',
    category: 'Vocabulary Building',
    readTime: '4 min read',
    publishedDate: 'December 2026',
    summary: 'Replace vague words like "good" and "make" with crisp, context-appropriate vocabulary without sounding unnatural.',
    intro: 'Strong vocabulary is not about memorizing obscure words nobody uses. It is about choosing the clearest word for the situation—whether you are writing an essay, messaging a friend, or spotting an open move in a timed word game.',
    sections: [
      {
        heading: 'Spot Overworked General Words',
        paragraphs: [
          'Words such as GOOD, FAST, BIG, and SAID do heavy work in everyday speech, but swapping them for a sharper synonym immediately improves clarity.',
          'Notice how compact four- and five-letter alternatives still sound natural in speech while expanding your active game vocabulary.',
        ],
        examples: [
          { label: 'Instead of VERY GOOD', detail: 'FINE, FAIR, NEAT, ABLE, KEEN, WARM' },
          { label: 'Instead of VERY FAST', detail: 'BRISK, SWIFT, RAPID, AGILE' },
          { label: 'Instead of VERY SMALL', detail: 'TINY, SLIM, PETTY, MINOR' },
        ],
      },
      {
        heading: 'Match Tone to Context',
        paragraphs: [
          'Precision works best when the tone matches your reader. Use brisk, direct words in instructions and reports, and warmer descriptive words in stories and essays.',
          'During Word Switch, knowing multiple synonyms gives you fresh mental starting points when common letters run dry.',
        ],
      },
    ],
    tips: [
      'When writing, highlight any sentence using "good", "bad", or "very" and test a single stronger word.',
      'Learn synonyms in pairs with their opposite (e.g., KEEN / DULL, MILD / WILD).',
      'Check pronunciation alongside spelling so new words move into spoken English too.',
    ],
    conclusion: 'Clear vocabulary grows steadily when you notice vague habits and trade them for concise, natural alternatives—one word at a time.',
    relatedIds: ['word-families-vocab', 'daily-vocab-habits', 'common-word-grammar'],
  },
  {
    id: 'vowel-swaps-spelling',
    slug: 'mastering-english-vowel-swaps',
    title: 'Mastering English Vowel Swaps and Tricky Sound Patterns',
    category: 'English Spelling',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    summary: 'Understand why changing a single English vowel can reshape both pronunciation and meaning—and how to spot valid swaps quickly.',
    intro: 'English has only five main vowel letters (A, E, I, O, U) plus Y, yet vowels carry more spelling surprises than consonants. Learning the most productive vowel swaps eliminates common typos and reveals hidden moves in Word Switch.',
    sections: [
      {
        heading: 'The Classic Five-Vowel Wheel',
        paragraphs: [
          'Try cycling A, E, I, O, U through the middle of a short consonant shell. You will be surprised how many positions form everyday English words.',
          'In timed matches, mentally sweeping the vowel wheel is often the fastest way to rescue a tight board position.',
        ],
        examples: [
          { label: 'B _ T (3 letters)', detail: 'BAT, BET, BIT, BOT, BUT' },
          { label: 'P _ N (3 letters)', detail: 'PAN, PEN, PIN, PUN' },
          { label: 'L _ ST (4 letters)', detail: 'LAST, LEST, LIST, LOST, LUST' },
          { label: 'B _ ND (4 letters)', detail: 'BAND, BEND, BIND, BOND' },
        ],
      },
      {
        heading: 'Watch Out for Silent E and Vowel Teams',
        paragraphs: [
          'Swapping one letter inside a vowel team (like EA, EE, OO, or OA) shifts sound dramatically. FOOD becomes GOOD (same spelling pattern, different sound), while HEAT becomes BEAT, MEAT, NEAT, or SEAT if you swap the consonant instead.',
          'Because English spelling blends historical roots from Old English, French, and Latin, trusting visual patterns alongside phonics prevents guesswork.',
        ],
      },
    ],
    tips: [
      'When stuck on a word, test all five vowels in each vowel position before scanning all 21 consonants.',
      'Pay attention to British and American spelling pairs such as COLOR/COLOUR or GRAY/GREY (note length changes!).',
      'Group tricky vowel-team words together when studying spelling (e.g., HEAD, BREAD, READ, DEAD).',
    ],
    conclusion: 'Treating vowels as a systematic five-step checklist turns English spelling irregularities into predictable opportunities during both writing and gameplay.',
    relatedIds: ['silent-letters-guide', 'word-families-vocab', 'word-ladder-strategy'],
  },
  {
    id: 'silent-letters-guide',
    slug: 'why-english-has-silent-letters',
    title: 'Silent Letters in English: Patterns That Actually Help You Spell',
    category: 'English Spelling',
    readTime: '4 min read',
    publishedDate: 'December 2026',
    summary: 'Decode why words like KNIFE, WRITE, CLIMB, and LIGHT keep silent letters and how recognizing those patterns reduces spelling mistakes.',
    intro: 'Silent letters frustrate learners, yet most are not random accidents. They are clues to how English words evolved—and once you recognize the five major pairs, they become easy to spell accurately.',
    sections: [
      {
        heading: 'The Most Common Silent Letter Pairs',
        paragraphs: [
          'Certain consonants travel together quietly at the start or end of words. Memorizing the pair itself is far easier than memorizing individual words.',
        ],
        examples: [
          { label: 'Silent K before N', detail: 'KNOW, KNEE, KNIT, KNOT, KNIFE' },
          { label: 'Silent W before R', detail: 'WRAP, WREN, WRIT, WRITE, WRONG' },
          { label: 'Silent B after M', detail: 'LAMB, COMB, LIMB, TOMB, CLIMB' },
          { label: 'Silent G before N', detail: 'GNAT, GNAW, SIGN, ALIGN' },
        ],
      },
      {
        heading: 'Why They Matter for Word Play',
        paragraphs: [
          'In one-letter word games, a silent letter still counts as a full letter position—and can be replaced directly. For instance, WRIT drops the W only if length shrinks (not allowed), whereas replacing W? Rare, or swapping T to N gives nothing; instead look at changing I to E or scanning the last letter in KNIT → KNOT.',
          'Spotting silent-letter neighbors also helps you recognize when a word like LAMB is actually a dead-end trap or a clever pivot (LAMB → LAMP → CAMP).',
        ],
      },
    ],
    tips: [
      'Say the silent letter softly in your head when reviewing a tricky spelling ("k-not", "lam-b").',
      'Group silent-letter words by pair on flashcards instead of alphabetically.',
      'Check if a related word reveals the silent sound—for example, SIGN relates to SIGNAL.',
    ],
    conclusion: 'Silent letters stop looking arbitrary once you see them as recurring letter partnerships linked to English word history.',
    relatedIds: ['vowel-swaps-spelling', 'prefixes-suffixes-formation', 'affect-effect-confused'],
  },
  {
    id: 'prefixes-suffixes-formation',
    slug: 'understanding-prefixes-roots-and-suffixes',
    title: 'Prefixes, Roots, and Suffixes: How English Builds Long Words',
    category: 'Word Formation',
    readTime: '6 min read',
    publishedDate: 'December 2026',
    summary: 'Break unfamiliar five-, six-, and seven-letter words into building blocks so you can decode meanings and spell endings reliably.',
    intro: 'Long English words look intimidating until you realize most are assembled from repeatable parts: a prefix at the start, a core root in the middle, and a suffix at the end.',
    sections: [
      {
        heading: 'Three Building Blocks Every Learner Should Know',
        paragraphs: [
          'Prefixes adjust meaning (often direction or negation), roots carry the core idea, and suffixes shape the word into a noun, verb, adjective, or adverb.',
        ],
        examples: [
          { label: 'Common prefixes', detail: 'RE- (again), UN- (not), PRE- (before), MIS- (wrongly)' },
          { label: 'Useful roots', detail: 'PORT (carry), VIS (see), SCRIB (write), FORM (shape)' },
          { label: 'Productive suffixes', detail: '-ED (past), -ER (person/comparative), -ING (action), -LY (adverb)' },
        ],
      },
      {
        heading: 'Inflections That Work Inside Same-Length Games',
        paragraphs: [
          'Because Word Switch requires every word to keep the exact same length, changing a single final letter between valid forms—such as singular and plural or present and past tense—is a vital skill.',
          'Consider how ending swaps transform grammar while preserving word length: WORK → WORD, PLAY → PLAN, OR CARE → CARS (CARS changes R→S; watch carefully that only one position changes!).',
        ],
      },
    ],
    tips: [
      'When reading an unfamiliar word, cover the prefix and suffix first to locate the familiar root.',
      'Practice forming adjective-to-adverb and verb-to-noun sets out loud.',
      'Double-check spelling changes when adding suffixes (e.g., HOPE → HOPED vs. HOP → HOPPED).',
    ],
    conclusion: 'Recognizing word parts turns English from thousands of separate items into a modular toolkit you can read, write, and play with confidence.',
    relatedIds: ['compound-and-blends', 'common-word-grammar', 'word-families-vocab'],
  },
  {
    id: 'compound-and-blends',
    slug: 'compound-words-blends-and-conversions',
    title: 'How English Coins New Words: Compounds, Blends, and Shifts',
    category: 'Word Formation',
    readTime: '4 min read',
    publishedDate: 'December 2026',
    summary: 'Explore how everyday English expands through compound nouns, blended terms, and words that shift effortlessly from noun to verb.',
    intro: 'Language never sits still. Every decade, English creates fresh words by combining familiar parts, clipping long phrases, or simply using an existing noun as a verb.',
    sections: [
      {
        heading: 'Compounds and Blends',
        paragraphs: [
          'Compound words join two complete words into one meaning, like RAIN + BOW or BOOK + CASE. Blends fuse pieces of two words together, like BREAKFAST + LUNCH → BRUNCH or SMOKE + FOG → SMOG.',
        ],
        examples: [
          { label: 'Closed compounds', detail: 'SUNSET, RAINCOAT, KEYBOARD, FOOTBALL' },
          { label: 'Classic blends', detail: 'BRUNCH (breakfast + lunch), MOTEL (motor + hotel)' },
          { label: 'Functional shift', detail: 'EMAIL (noun/verb), TEXT (noun/verb), BOOK (noun/verb)' },
        ],
      },
      {
        heading: 'Why Short Words Are So Flexible',
        paragraphs: [
          'In English, short core words often play multiple grammatical roles. A word like PLAY can be a noun (a stage play) or a verb (to play a match). Understanding flexibility helps you stay sharp when validating legitimate words with friends.',
        ],
      },
    ],
    tips: [
      'Spot three compound words in whatever you read today and notice whether they carry literal or figurative meaning.',
      'When writing formally, prefer well-established compounds and check whether a space or hyphen is standard.',
      'Remember that proper nouns and brand names are excluded from standard dictionary validation.',
    ],
    conclusion: 'Seeing how English combines and recycles familiar roots makes learning modern vocabulary faster and far more enjoyable.',
    relatedIds: ['prefixes-suffixes-formation', 'everyday-vs-literary', 'daily-vocab-habits'],
  },
  {
    id: 'affect-effect-confused',
    slug: 'commonly-confused-english-words',
    title: '10 Commonly Confused Word Pairs (And How to Stop Mixing Them Up)',
    category: 'Commonly Confused Words',
    readTime: '6 min read',
    publishedDate: 'December 2026',
    summary: 'Master look-alike and sound-alike pairs such as loose/lose, quiet/quite, accept/except, and affect/effect with quick memory hooks.',
    intro: 'Many look-alike English words differ by just one letter—the exact kind of distinction Word Switch trains your eyes to catch. Fixing these high-frequency mix-ups immediately sharpens both academic and everyday writing.',
    sections: [
      {
        heading: 'High-Frequency Single-Letter Mix-Ups',
        paragraphs: [
          'Even fluent speakers double-check these pairs because they sound nearly identical when spoken quickly. Use meaning-based anchors rather than sound alone.',
        ],
        examples: [
          { label: 'AFFECT vs. EFFECT', detail: 'Affect is usually a verb (action). Effect is usually a noun (end result).' },
          { label: 'LOSE vs. LOOSE', detail: 'Lose means misplace or fail to win. Loose means not tight (extra O for room!).' },
          { label: 'QUIET vs. QUITE', detail: 'Quiet means silent. Quite means very or fairly.' },
          { label: 'THEN vs. THAN', detail: 'Then marks time or order. Than compares two things.' },
          { label: 'FORM vs. FROM', detail: 'Form means shape or document. From shows origin.' },
        ],
      },
      {
        heading: 'Homophones That Hide Typos',
        paragraphs: [
          'Spellcheck tools rarely catch valid words typed in the wrong context—like writing THEIR instead of THERE, or HEAR instead of HERE. Reading your sentence aloud slows your eyes down enough to spot the mismatch.',
        ],
      },
    ],
    tips: [
      'Use the "A for Action, E for End result" cue for Affect and Effect.',
      'Remember "here" is inside "there" and "where" (all point to a place).',
      'Watch out for single-letter swaps in emails: "form" vs. "from" is one of the easiest typos to miss.',
    ],
    conclusion: 'Most confused pairs stay confusing only until you tie each spelling to one simple cue. Notice the single changed letter and the meaning snaps into place.',
    relatedIds: ['silent-letters-guide', 'common-word-grammar', 'vowel-swaps-spelling'],
  },
  {
    id: 'common-word-grammar',
    slug: 'parts-of-speech-and-word-forms',
    title: 'Parts of Speech Made Simple: Nouns, Verbs, Adjectives, and Adverbs',
    category: 'English Grammar',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    summary: 'See how a single word fits into sentence structure and how changing one letter can flip a word from noun to verb or adjective.',
    intro: 'Grammar does not need to feel abstract. Knowing the four core word categories—nouns, verbs, adjectives, and adverbs—explains why a word is spelled the way it is and helps you build clear, balanced sentences.',
    sections: [
      {
        heading: 'The Four Everyday Jobs of Words',
        paragraphs: [
          'Nouns name people, places, things, or ideas (BOOK, CITY, HOPE). Verbs express actions or states (READ, MOVE, GROW). Adjectives describe nouns (WARM, CALM, BOLD). Adverbs describe how, when, or where an action happens (WELL, SOON, FAST).',
        ],
        examples: [
          { label: 'Noun → Verb shift', detail: 'GAME (noun) → CAME (past verb) · PLAN (noun/verb)' },
          { label: 'Adjective → Noun shift', detail: 'WARM (adj) → FARM (noun) · COLD (adj) → GOLD (noun)' },
          { label: 'Verb forms', detail: 'SING, SANG, SUNG — all three are valid 4-letter English words!' },
        ],
      },
      {
        heading: 'Subject-Verb Agreement and Plurals',
        paragraphs: [
          'Standard plural nouns (such as BOOKS, TREES, GAMES) and regular verb forms (such as WALKS, PLAYS, MOVED) are valid English words in Word Switch when they match the required length and one-letter rule.',
          'Remember that a single word like PLAYS can act as either a plural noun ("three plays") or a third-person singular verb ("she plays well") depending on the sentence.',
        ],
      },
    ],
    tips: [
      'If you can put "a" or "the" in front of a word, it is functioning as a noun.',
      'If you can put "to" in front of the base form, it can work as a verb.',
      'Watch irregular past forms (GO/WENT, SING/SANG/SUNG) because they often unlock high-value moves.',
    ],
    conclusion: 'Viewing words by their job in a sentence makes both grammar rules and word-game choices click together effortlessly.',
    relatedIds: ['prefixes-suffixes-formation', 'affect-effect-confused', 'everyday-vs-literary'],
  },
  {
    id: 'word-ladder-strategy',
    slug: 'word-ladder-strategy-guide',
    title: 'Winning Strategy for One-Letter Word Switch Matches',
    category: 'Word Puzzles',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    summary: 'Discover practical tactics for keeping safe exits open, avoiding repeated-word traps, and using the I’m Stuck challenge smartly.',
    intro: 'Every Word Switch match is a word ladder played under pressure. Knowing a wide vocabulary helps, but structured thinking—scanning letter positions systematically and planning ahead—wins far more matches than guessing randomly.',
    sections: [
      {
        heading: 'Scan Position by Position',
        paragraphs: [
          'Instead of staring at the whole word hoping an idea appears, sweep systematically from position 1 to the final letter. When you reach a vowel, cycle A–E–I–O–U. When you reach a consonant, test high-frequency replacements first: R, S, T, L, N, C, P, M, D.',
        ],
        examples: [
          { label: 'High-branching hub', detail: 'CORE → CARE → CASE → CAST → FAST → PAST' },
          { label: 'Narrowing move', detail: 'Moving into rare letters (J, Q, X, Z) shrinks options fast.' },
          { label: 'Avoiding repeats', detail: 'Glance at the Word History list before hitting Submit.' },
        ],
      },
      {
        heading: 'Mastering the I’m Stuck Challenge',
        paragraphs: [
          'Only declare I’M STUCK when you genuinely believe no unused valid word remains. If your opponent proves a valid word, they win the match on the spot! Conversely, if neither player can find a move before the challenge timer expires, the match ends in an honorable draw.',
          'In timed matches, keep an eye on the countdown: running out of time on your regular turn loses the match immediately—even if you are midway through typing.',
        ],
      },
    ],
    tips: [
      'Save obvious common swaps (like -ATE or -ING families) as safety exits on fast 15-second timers.',
      'Practice 4-letter and 5-letter ladders against the computer bot to sharpen pattern speed.',
      'Use the word history panel to mentally cross off spent vowels and consonant endings.',
    ],
    conclusion: 'Calm, systematic scanning beats frantic guessing every time—especially when the clock drops below ten seconds.',
    relatedIds: ['stuck-challenge-tactics', 'vowel-swaps-spelling', 'focus-under-timer'],
  },
  {
    id: 'stuck-challenge-tactics',
    slug: 'mastering-narrow-word-families',
    title: 'Reading the Board: Easy vs. Hard Starting Words and Dead Ends',
    category: 'Word Puzzles',
    readTime: '4 min read',
    publishedDate: 'December 2026',
    summary: 'Learn why some starting words stay wide open for 30 turns while others tighten after just four or five switches.',
    intro: 'Not all words have the same number of one-letter neighbors. Understanding "word neighborhood density" explains why a simple change in word length dramatically changes match pacing.',
    sections: [
      {
        heading: 'How Length Shapes Difficulty',
        paragraphs: [
          'Three-letter words like CAT, BAT, and HAT have huge neighborhoods—matches can continue for dozens of turns. By contrast, six- and seven-letter words have far fewer single-letter neighbors, making every move feel like a strategic puzzle.',
        ],
        examples: [
          { label: '3–4 letters (High density)', detail: 'Often 10–25 valid neighbors per word.' },
          { label: '5 letters (Balanced)', detail: 'Ideal mix of vocabulary breadth and tactical pressure.' },
          { label: '6–7 letters (Expert)', detail: 'Tight neighborhoods where plurals and verb forms shine.' },
        ],
      },
      {
        heading: 'Steering Away From Exhausted Families',
        paragraphs: [
          'When most words in a rhyming group have already been played (e.g., CAKE, LAKE, MAKE, TAKE, BAKE), pivot a vowel or final consonant to jump into a fresh neighborhood (TAKE → TALE → PALE → PALL).',
        ],
      },
    ],
    tips: [
      'Notice which consonant slot has changed least in the last three turns—it often holds untouched options.',
      'Start friends on 4-letter untimed games, then progress to 5-letter timed duels.',
      'Never assume a word is a dead end until you check plural -S and past-tense -D swaps.',
    ],
    conclusion: 'Thinking in word neighborhoods lets you stay two steps ahead instead of reacting purely to the current board.',
    relatedIds: ['word-ladder-strategy', 'focus-under-timer', 'word-families-vocab'],
  },
  {
    id: 'focus-under-timer',
    slug: 'mental-agility-and-calm-focus-under-time-pressure',
    title: 'Training Mental Agility: Staying Calm During Timed Word Games',
    category: 'Brain Training',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    summary: 'Practical breathing and cognitive reset habits that reduce blank-mind moments during fast 15-second and 30-second matches.',
    intro: 'Have you ever stared at a simple four-letter word and completely blanked, only to see five obvious answers the second the match ends? That is stress narrowing working memory—and short word-game habits can train it back open.',
    sections: [
      {
        heading: 'Why Time Pressure Causes "Blank Mind"',
        paragraphs: [
          'When your eyes jump rapidly between the ticking clock and the letter tiles, working memory splits in half. Your brain starts filtering too aggressively, hiding familiar words right in front of you.',
          'Giving yourself a calm two-step loop—glance once at the word, run one quick vowel sweep, then scan consonants—frees attention for recall instead of panic.',
        ],
      },
      {
        heading: 'Escalating Timers for Brain Training',
        paragraphs: [
          'Use untimed mode when learning new vocabulary or playing longer 6–7 letter words. Once moves feel smooth, drop to 2 minutes or 60 seconds, then test 30-second and 15-second sprint matches to train retrieval speed.',
        ],
        examples: [
          { label: 'Warm-up', detail: 'Untimed or 5-minute match for relaxed thinking.' },
          { label: 'Standard focus', detail: '45-second or 60-second matches for steady pacing.' },
          { label: 'Speed sprint', detail: '15-second or 30-second duels for rapid recall.' },
        ],
      },
    ],
    tips: [
      'Take one slow breath before the opening move so your shoulders stay relaxed.',
      'Resist typing half-guessed typos—clean accuracy saves more seconds than backspacing.',
      'Mix short play sessions with real breaks; fresh focus outperforms marathon grinding.',
    ],
    conclusion: 'Timed word puzzles are a simple, enjoyable workout for verbal recall, pattern scanning, and calm decision-making—without feeling like homework.',
    relatedIds: ['word-ladder-strategy', 'daily-vocab-habits', 'stuck-challenge-tactics'],
  },
  {
    id: 'daily-vocab-habits',
    slug: 'ten-minute-daily-language-learning-routine',
    title: 'A 10-Minute Daily Routine to Improve Any Language You Play',
    category: 'Language Learning Tips',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    summary: 'Combine spaced repetition, active recall, and short daily word-chain challenges to build steady fluency in English or another supported language.',
    intro: 'Consistency beats cramming in language learning. Spending ten focused minutes every day reading, testing recall, and playing with word structures yields far stronger progress than a single two-hour session once a week.',
    sections: [
      {
        heading: 'The Simple 3-Step Daily Loop',
        paragraphs: [
          'Active recall—pulling a word out of memory yourself—builds stronger pathways than passively re-reading definitions. Word games naturally force active recall on every single turn.',
        ],
        examples: [
          { label: 'Minutes 1–3: Warm-Up', detail: 'Complete the Daily Challenge to wake up pattern recognition.' },
          { label: 'Minutes 4–7: Play & Notice', detail: 'Play one practice or friend match; note unfamiliar valid words.' },
          { label: 'Minutes 8–10: Save & Use', detail: 'Look up 2–3 new words in the Dictionary hub and say them in a sentence.' },
        ],
      },
      {
        heading: 'Playing Across Multiple Languages',
        paragraphs: [
          'Word Switch supports 10 languages including English, Luganda, Swahili, French, Spanish, German, Portuguese, Arabic, Italian, and Dutch. Starting with short 3- or 4-letter chains in a second language lowers intimidation and makes spelling patterns visible right away.',
        ],
      },
    ],
    tips: [
      'Attach your daily match to an existing habit such as morning tea or a short evening break.',
      'Read definitions aloud when saving new words—connecting eye, ear, and mouth speeds retention.',
      'Celebrate steady streaks rather than perfection; missing one day simply means restarting tomorrow.',
    ],
    conclusion: 'Ten minutes of curious, playful practice each day quietly transforms vocabulary, spelling confidence, and reading fluency over months.',
    relatedIds: ['word-families-vocab', 'everyday-vs-literary', 'focus-under-timer'],
  },
];

export function getArticleById(id: string): LearningArticle | undefined {
  return LEARNING_ARTICLES.find((a) => a.id === id || a.slug === id);
}
