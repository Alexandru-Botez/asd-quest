/* ASD Quest — Contratti JSDoc zero-build per IDE e agenti AI.
   Questo file contiene solo @typedef: non viene caricato a runtime in index.html.
   Usa jsconfig.json (checkJs opzionale) o leggilo come riferimento compatto dei tipi. */

/**
 * @typedef {'m'|'f'|'n'} Gender
 * @typedef {'full'|'lite'|'off'} MotionMode
 * @typedef {'system'|'light'|'dark'} ThemeMode
 * @typedef {'dolce'|'intensa'} IntensityMode
 * @typedef {'c'|'t'} Tone
 * @typedef {'normal'|'happy'|'proud'|'calm'|'surprised'|'worried'|'focus'|'wink'|'sleepy'|'love'|'pout'|'shy'|'teary'|'heated'} HanaExpr
 * @typedef {'divisa'|'felpa'|'cardigan'|'winter'|'date'|'kimono'|'toga'|'night'} HanaOutfit
 * @typedef {'aula'|'biblio'|'camera'|'tempio'|'sakura'|'bar'|'fuochi'|'inverno'} SceneId
 * @typedef {'ansia'|'troppo'|'noia'|'stanco'|'dubbio'|'bene'} MoodId
 * @typedef {'focus'|'five'|'exam'|'break'} SessionMode
 */

/**
 * @typedef {Object} DayLog
 * @property {number} min
 * @property {number} sessions
 * @property {Record<string, number>} q
 * @property {string[]|null} qs
 * @property {boolean} chest
 * @property {boolean} [chestReady]
 * @property {boolean} rest
 * @property {MoodId|null} mood
 * @property {boolean} [moodle]
 * @property {string|null} [boss]
 */

/**
 * @typedef {Object} HanaPromise
 * @property {string} id
 * @property {string} what
 * @property {{ at: 'open'|'after'|'any', afterDay: string }} when
 * @property {'pending'|'kept'|'changed'|'postponed'} status
 * @property {string} outcome
 * @property {string} topic
 * @property {string} created
 * @property {string} updated
 * @property {number} postpones
 */

/**
 * @typedef {Object} TodayTone
 * @property {Tone} tone
 * @property {string} day
 * @property {boolean} serious
 * @property {number} weight
 */

/**
 * @typedef {Object} RelState
 * @property {number} c - Contatore risposte complici
 * @property {number} t - Contatore risposte tenere
 * @property {TodayTone|null} todayTone - Tono della giornata corrente (override temporaneo)
 * @property {number} stage - Indice tappa 0..4 (da AQ.BOND)
 * @property {Record<string, string>} seen - Scene/iniziative viste { id: 'YYYY-MM-DD' }
 * @property {Record<string, any>} flags - Scelte persistenti (gift, help, answer, exam, herNick, ...)
 * @property {Record<string, string>} answers - Risposte alle domande del giorno
 * @property {Record<string, string>} ev - Ultima data di ciascun evento casuale
 * @property {HanaPromise[]} promises - Impegni condivisi con Hana
 * @property {string} nick
 * @property {string|null} lastOpen
 * @property {string|null} qDay
 * @property {string|null} dateDay
 * @property {string|null} lastDate
 * @property {string|null} examDone
 * @property {'couple'|'friend'|null} ended
 * @property {string|null} pout
 */

/**
 * @typedef {Object} RelCtx
 * @property {AQState} s
 * @property {RelState} r
 * @property {number} stage
 * @property {string} today
 * @property {number} hour
 * @property {Tone} tone - Tono effettivo: seriousToday -> 't', poi sceneTone, todayTone, historyTone
 * @property {Tone} historyTone - Tono cumulativo della relazione (r.c > r.t)
 * @property {Tone|null} todayTone
 * @property {Tone|null} sceneTone
 * @property {boolean} seriousToday
 * @property {boolean} couple
 * @property {'couple'|'friend'|null} ended
 * @property {Record<string, any>} flags
 * @property {Record<string, string>} ans
 * @property {MoodId|null} mood
 * @property {HanaPromise[]} promises
 * @property {(id: string) => HanaPromise|null} promiseOf
 * @property {boolean} intense
 * @property {boolean} spicy
 * @property {boolean} spicyRaw
 * @property {string} exam
 * @property {boolean} passed
 * @property {{ min?: number, mode?: SessionMode }} last
 */

/**
 * @typedef {string | ((c: RelCtx) => string | string[])} DialogLine
 *
 * @typedef {Object} StoryChoice
 * @property {string} l
 * @property {Tone} [tone]
 * @property {boolean} [serious]
 * @property {Record<string, any> | ((c: RelCtx) => Record<string, any>)} [set]
 * @property {Object | ((c: RelCtx) => Object)} [promise]
 * @property {Object | ((c: RelCtx) => Object)} [resolvePromise]
 * @property {number} [bond]
 * @property {string} [bondWhy]
 * @property {SceneId | ((c: RelCtx) => SceneId)} [bg]
 * @property {HanaOutfit | ((c: RelCtx) => HanaOutfit)} [outfit]
 * @property {'fade'|'warm'} [fx]
 * @property {(c: RelCtx) => boolean} [if]
 * @property {DialogLine[]} [lines]
 * @property {StoryChoice[]} [ch]
 * @property {StoryBeat[] | ((c: RelCtx) => StoryBeat[])} [next]
 *
 * @typedef {Object} StoryBeat
 * @property {(c: RelCtx) => boolean} [if]
 * @property {SceneId | ((c: RelCtx) => SceneId)} [bg]
 * @property {HanaOutfit | ((c: RelCtx) => HanaOutfit)} [outfit]
 * @property {'fade'|'warm'} [fx]
 * @property {DialogLine[]} [lines]
 * @property {StoryChoice[]} [ch]
 *
 * @typedef {Object} StoryScene
 * @property {string} id
 * @property {string} t
 * @property {Array<'open'|'after'>} [at]
 * @property {SceneId | ((c: RelCtx) => SceneId)} [bg]
 * @property {HanaOutfit | ((c: RelCtx) => HanaOutfit)} [outfit]
 * @property {number} [bond]
 * @property {(c: RelCtx) => boolean} [ok]
 * @property {StoryBeat[] | ((c: RelCtx) => StoryBeat[])} beats
 * @property {(c: RelCtx) => void} [end]
 * @property {(c: RelCtx) => string|null} [chain]
 * @property {boolean} [initiative]
 * @property {boolean} [promise]
 * @property {boolean} [date]
 * @property {boolean} [noSeen]
 */

/**
 * @typedef {Object} LetterReply
 * @property {string} id
 * @property {Tone} tone
 * @property {string} l
 * @property {string} text
 * @property {string} react
 *
 * @typedef {Object} LetterSpec
 * @property {string} id
 * @property {'letter'|'card'|'note'} fmt
 * @property {'story'|'study'|'care'|'secret'} cat
 * @property {SceneId} [scene]
 * @property {boolean} [secret]
 * @property {boolean} [spicy]
 * @property {number} [minStage]
 * @property {string} t
 * @property {string} [lockedTitle]
 * @property {string} [hint]
 * @property {string | ((c: RelCtx) => string)} meta
 * @property {string | ((c: RelCtx) => string)} sign
 * @property {(c: RelCtx) => string} [sealedUntil]
 * @property {(c: RelCtx) => boolean} [ok]
 * @property {string[] | ((c: RelCtx) => string[])} body
 * @property {LetterReply[]} [replies]
 */

/**
 * @typedef {Object} AQEvent
 * @property {'toast'|'level'|'title'|'emblem'|'ach'|'allquests'|'bond'|'letter'|'freeze'} type
 * @property {number} [xp]
 * @property {number} [p]
 * @property {number} [bond]
 * @property {string} [why]
 * @property {number} [level]
 * @property {Object} [tierUp]
 * @property {Object} [need]
 * @property {Object} [t]
 * @property {string} [group]
 * @property {string[]} [parts]
 * @property {Object} [a]
 * @property {number} [tier]
 * @property {LetterSpec} [letter]
 */

/**
 * @typedef {Object} AQState
 * @property {number} v
 * @property {string} created
 * @property {string} name
 * @property {Gender} gender
 * @property {boolean} onboarded
 * @property {number} xp
 * @property {number} petals
 * @property {number} bond
 * @property {number[]} titles
 * @property {number} lvPaid
 * @property {Record<string, DayLog>} days
 * @property {{ count: number, best: number, last: string|null, freezes: number }} streak
 * @property {Record<string, { n: number, box: number, due: string }>} cards
 * @property {Record<string, { box: number, due: string, last: string|null, grade: number|null }>} review
 * @property {Record<string, number>} starMax
 * @property {Record<string, string>} transferred
 * @property {string} legacyRaw
 * @property {Array<{ day: string, min: number, topicId: string, result: number|null, mode: SessionMode, partial?: boolean }>} sessions
 * @property {Array<{ day: string, min: number, score: string, errors: Array<{ topicId: string, cause: string, task: string, due: string, tries: number, last: string|null, solved: boolean }> }>} exams
 * @property {number} pity
 * @property {Record<string, number>} topics
 * @property {Array<{ id: string, g: string, n: string }>} custom
 * @property {Record<string, string>} ach
 * @property {Record<string, string>} achClaimed
 * @property {{ bg: SceneId[] }} owned
 * @property {SceneId} bg
 * @property {HanaOutfit} outfit
 * @property {Array<{ d: string, t: string, auto?: boolean }>} wins
 * @property {Array<{ if: string, then: string, d: string }>} plans
 * @property {Array<{ w: string, o: string, ob: string, pl: string, d: string }>} woops
 * @property {Array<{ d: string, sit: string, th: string, ev: string, alt: string }>} thoughts
 * @property {{ task: string, list: Array<{ t: string, done: boolean, rewarded?: boolean }> }} steps
 * @property {Record<string, boolean>} tools
 * @property {Record<string, string>} seen
 * @property {Record<string, string>} claimed
 * @property {{ unlocked: Record<string,string>, read: Record<string,string>, replies: Record<string,any>, fav: Record<string,boolean>, surprises: string[], sealedSeen: Record<string,string>, unsealed?: Record<string,string> }} letters
 * @property {{ start: string, end: string, exam: string, weekdays: number[] }|null} plan
 * @property {{ day: string, result: string }|null} oral
 * @property {{ compact: boolean, sound: boolean, focus: number, brk: number, bundle: string, exam: string, quiet: boolean, intensity: IntensityMode, spicy: boolean, theme: ThemeMode, motion: MotionMode }} settings
 * @property {RelState} rel
 * @property {{ mode: SessionMode, dur: number, start: number, paused: number, pausedAt: number|null, topic?: string, topicId?: string, early?: boolean, mid?: number }|null} session
 * @property {{ min: number, sessions: number, quiz: number, worry: number, moodle: number, night: number, breaks: number, returns: number, gifts: number, firstBoss: string }} stats
 */
