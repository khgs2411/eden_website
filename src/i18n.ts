import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

export const languages = [
  { code: 'he', label: 'עברית', dir: 'rtl' },
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ru', label: 'Русский', dir: 'ltr' },
] as const

export type LanguageCode = (typeof languages)[number]['code']

const resources = {
	he: {
		translation: {
			cards: {"empty":"אין כרגע כרטיסייה פעילה","failed":"לא הצלחנו לטעון את הכרטיסייה.","remaining":"כניסות נותרו","unlimited":"כניסות ללא הגבלה","allClasses":"לכל השיעורים","selectedClasses":"לשיעורים נבחרים","validUntil":"בתוקף עד {{date}}","noExpiry":"ללא הגבלת תוקף","used":"{{used}} מתוך {{total}} נוצלו","prices":"למחירון"},
			pricing: {
				title: "מחירון",
				payment: "התשלום ישירות לעדן, לא דרך האתר.",
				price: "{{amount}} ₪",
				cardsTitle: "כרטיסיות",
				entries: "כניסות",
				perClass: "לשיעור",
				total: "מחיר",
				cardName_one: "כניסה אחת",
				cardName_two: "{{count}} כניסות",
				cardName_many: "{{count}} כניסות",
				cardName_other: "{{count}} כניסות",
				cardAsk_one: "שיעור בודד",
				cardAsk_two: "כרטיסייה של {{count}} כניסות",
				cardAsk_many: "כרטיסייה של {{count}} כניסות",
				cardAsk_other: "כרטיסייה של {{count}} כניסות",
				singleClass: "לשיעור בודד",
				validMonths_one: "בתוקף חודש",
				validMonths_two: "בתוקף חודשיים",
				validMonths_many: "בתוקף {{count}} חודשים",
				validMonths_other: "בתוקף {{count}} חודשים",
				yourCard: "הכרטיסייה שלך",
				left_one: "נותרה כניסה אחת",
				left_two: "נותרו 2 כניסות",
				left_many: "נותרו {{count}} כניסות",
				left_other: "נותרו {{count}} כניסות",
				buy: "לרכישה",
				buyLabel: "לרכישה בוואטסאפ: {{card}}, {{price}}",
				buyMessage: "היי עדן, אשמח לרכוש {{card}} ב-{{price}}",
				cardsFoot: "הכרטיסיות לשיעורי \u2068Hip\u2011Hop\u2069 בשנקין 17, כניסה אחת לכל שיעור. הכפתור פותח הודעת וואטסאפ מוכנה לעדן.",
				singleTitle: "שיעורים וסדנאות",
				class: "שיעור",
				who: "למי",
				register: "הרשמה",
				message: "הודעה לעדן",
				arranged: "בתיאום",
				privateMessage: "היי עדן, אשמח לתאם שיעור פרטי או קבוצה סגורה",
				single: {
					vogueBeStreet: "סדנת Vogue New Way",
					vogueRamatGan: "סדנת Vogue New Way",
					openHipHop: "Hip\u2011Hop, שיעור פתוח",
					privateClass: "שיעור פרטי או קבוצה סגורה"
				},
				audience: {
					advance: "בהרשמה מראש",
					residents: "תושבי רמת גן",
					visitors: "תושבי חוץ",
					clubMembers: "חברות \u2068Hip\u2011Hop Club\u2069",
					others: "חיצוניים",
					byFormat: "לפי הפורמט"
				}
			},
			booking: {"entriesLeft":"נותרו {{left}} כניסות מתוך {{total}}","title":"שיעורים","all":"הכל","empty":"אין שיעורים קרובים כרגע.","more":"עוד שיעורים","updates":"עדכונים על שיעורים בקבוצת","whatsapp":"WhatsApp","mine":"ההרשמות שלי","noRegistrations":"אין הרשמות קרובות.","loadFailed":"לא הצלחנו לטעון את השיעורים.","external":"לרכישת כרטיס","approved":"ההרשמה אושרה","pending":"ממתין לאישור","declined":"הבקשה לא אושרה","full":"השיעור מלא","closed":"ההרשמה סגורה","register":"הרשמה","signIn":"התחברות להרשמה","withdraw":"ביטול הבקשה","cancel":"ביטול הרשמה","confirmCancel":"לבטל את ההרשמה?","cancelClosed":"האפשרות לבטל את ההרשמה נסגרה.","cancelled":"ההרשמה בוטלה","classCancelled":"השיעור בוטל","already":"כבר נרשמת לשיעור","inactive":"החשבון אינו פעיל","failed":"הפעולה נכשלה. אפשר לנסות שוב.","places":"נותרו {{count}} מקומות","details":"פרטים","autoApproval":"ההרשמה מאושרת מיד","manualApproval":"ההרשמה מחכה לאישור","cutoff":"אפשר לבטל עד {{hours}} שעות לפני השיעור","next":"השיעור הקרוב","yourNext":"השיעור הבא שלך","manage":"לאזור האישי","timetable":"מערכת שיעורים","thisWeek":"השבוע","nextWeek":"שבוע הבא","previousWeek":"לשבוע הקודם","followingWeek":"לשבוע הבא","nearest":"המועד הקרוב","emptyTitle":"עוד אין שיעורים פתוחים להרשמה","emptyBody":"מועדים חדשים מתפרסמים קודם בקבוצת הוואטסאפ.","emptyCta":"להצטרפות לקבוצה","ask":"שאלה בוואטסאפ","club":"לאתר Hip‑Hop Club","places_one":"נותר מקום אחד","places_two":"נותרו 2 מקומות","places_many":"נותרו {{count}} מקומות","places_other":"נותרו {{count}} מקומות","time":"שעה","location":"מיקום","placesLabel":"מקומות","approvalLabel":"הרשמה","cancelLabel":"ביטול","reserved":"המקום שלך שמור","emptyWeek":"אין שיעורים בשבוע הזה."},
			manage: {
				entry: "ניהול",
				noAccess: "לחשבון הזה אין גישה לניהול האתר.",
				home: "לדף הבית",
			},
			feedback: {
				"button": "בקשה לשינוי",
				"newRequest": "בקשה חדשה",
				"edit": "עריכה",
				"description": "מה תרצי לשנות?",
				"typeLabel": "סוג הבקשה",
				"types": {
					"feature_request": "הייתי רוצה משהו חדש",
					"issue": "משהו לא עובד"
				},
				"files": "צירוף קבצים",
				"chooseFiles": "בחירת קבצים",
				"filesHelp": "אפשר לבחור או להדביק תמונות ו-PDF, עד 10 MB לקובץ.",
				"fileType": "אפשר לצרף רק PNG, JPEG, WebP או PDF.",
				"fileSize": "הקובץ גדול מ-10 MB.",
				"remove": "הסרה",
				"removeSpot": "הסרת המיקום שנבחר",
				"saving": "שומר…",
				"submit": "שליחת בקשה",
				"saveError": "הבקשה לא נשמרה. הטיוטה כאן, אפשר לנסות שוב.",
				"success": "הבקשה נשלחה. תודה!",
				"savedWithFiles": "הבקשה נשמרה. מצב הקבצים מופיע למטה.",
				"upload": {
					"waiting": "ממתין",
					"uploading": "מעלה…",
					"uploaded": "הועלה",
					"failed": "ההעלאה נכשלה"
				},
				"pickHint": "לחצי על החלק באתר שאליו את מתכוונת",
				"noSpot": "לא קשור למקום מסוים",
				"cancel": "ביטול",
				"footer": "תחתית האתר",
				"close": "סגירה",
				"retry": "ניסיון נוסף"
			},
			account: { loading: "טוען…", retry: "לנסות שוב", kicker: "החשבון שלי", button: "חשבון", signInUp: "התחברות / הרשמה", area: "האזור האישי", signOut: "התנתקות", signInTitle: "התחברות" },
			reset: { sentTitle: "כדאי לבדוק את המייל", sent: "אם יש חשבון עם המייל הזה, שלחנו אליו קישור. הקישור תקף לשעה אחת.", back: "לחזור להתחברות", forgotIntro: "מזינים את המייל של החשבון, ואשלח קישור לבחירת סיסמה חדשה.", send: "לשלוח קישור", rateLimited: "נשלחו יותר מדי בקשות. כדאי לנסות שוב בעוד כמה דקות.", botCheckFailed: "בדיקת האבטחה לא עברה. כדאי לנסות שוב.", botCheckUnavailable: "בדיקת האבטחה לא זמינה כרגע. כדאי לרענן את הדף ולנסות שוב.", emailUnavailable: "שליחת המייל לא זמינה כרגע. כדאי לנסות מאוחר יותר.", failed: "משהו השתבש. כדאי לנסות שוב.", doneTitle: "הסיסמה נשמרה", done: "אפשר להיכנס עם הסיסמה החדשה.", signIn: "להתחברות", linkUnusable: "תוקף הקישור פג, או שכבר נעשה בו שימוש.", noLink: "כדי לבחור סיסמה חדשה צריך לפתוח את הקישור מהמייל.", newLink: "לבקש קישור חדש", resetIntro: "היא מחליפה את הקודמת, וכל החיבורים הקיימים לחשבון מתנתקים.", newPassword: "סיסמה חדשה", hint: "8 עד 72 תווים. כל אות עברית נספרת כשתיים.", repeatPassword: "הסיסמה החדשה, שוב", save: "לשמור את הסיסמה", tooShort: "הסיסמה קצרה מדי, צריך לפחות 8 תווים.", tooLong: "הסיסמה ארוכה מדי.", mismatch: "שתי הסיסמאות אינן תואמות.", kicker: "איפוס סיסמה", forgotTitle: "שכחת את הסיסמה?", resetTitle: "בחירת סיסמה חדשה" },
			documents: {
				kicker: "מסמכים", version: "מסמכים · גרסה {{version}}", terms: "תנאי שימוש", health: "הצהרת בריאות",
				title: { terms: "תנאי שימוש", health_declaration: "הצהרת בריאות" },
				unpublished: { terms: "תנאי השימוש עדיין לא פורסמו.", health_declaration: "הצהרת הבריאות עדיין לא פורסמה." },
				consent: "קראתי ואני מאשר/ת את", failed: "לא הצלחנו לטעון כרגע. כדאי לנסות שוב.", changed: "הנוסח התעדכן בינתיים. כדאי לקרוא ולאשר שוב.",
			},
			health: {
				optional: "אפשר לחתום כאן על הצהרת הבריאות. החתימה לבחירתך.", sign: "חתימה על ההצהרה", stamp: "נחתם",
				current: "חתמת על הצהרת הבריאות העדכנית (גרסה {{version}}).", outdated: "חתמת על גרסה {{version}}. פורסמה גרסה חדשה, ואפשר לחתום שוב.",
			},
			auth: {
				signUpTitle: "יצירת חשבון", signUpTab: "הרשמה", signInIntro: "להרשמה לשיעורים ולאזור האישי.", signUpIntro: "חשבון אחד להרשמה לשיעורים ולמעקב אחרי המינוי.",
				email: "אימייל", password: "סיסמה", forgot: "שכחתי סיסמה", orEmail: "או עם אימייל", googleSignIn: "המשך עם Google", googleSignUp: "הרשמה עם Google",
				termsBefore: "קראתי ואני מאשר/ת את", termsAfter: ". מאשרים פעם אחת, לכל השיעורים.", termsRequired: "צריך לאשר את התנאים לפני יצירת החשבון.",
				emailTaken: "כבר קיים חשבון עם האימייל הזה. אפשר להתחבר איתו.", wrongCredentials: "האימייל או הסיסמה אינם נכונים.", failed: "משהו השתבש. כדאי לנסות שוב.",
				sessionEnded: "החיבור לחשבון הסתיים. צריך להתחבר שוב.", signUpClosed: "ההרשמה סגורה כרגע: תנאי השימוש עדיין לא פורסמו, ואין מה לאשר.",
			},
			profile: { completeKicker: "השלמת פרטים", termsTitle: "אישור התנאים", nameTitle: "איך לקרוא לך?", nameIntro: "שני פרטים קצרים, ואפשר להתחיל.", finish: "סיום", greeting: "היי, {{name}}", details: "הפרטים שלי", name: "שם", phone: "טלפון", phoneOptional: "טלפון (לא חובה)", birthDate: "תאריך לידה", save: "שמירת שינויים", saved: "הפרופיל נשמר", nameRequired: "צריך למלא שם.", futureBirthDate: "תאריך לידה לא יכול להיות בעתיד.", saveFailed: "השמירה לא הצליחה. מה שהקלדת נשאר כאן.", acceptTerms: "לפני שממשיכים, צריך לאשר את תנאי השימוש.", continue: "אישור והמשך", signedOut: "עוד לא התחברת" },
			brand: "",
			language: { label: "בחירת שפה" },
			theme: { toggle: "החלפת מצב תצוגה", current: "מצב תצוגה: {{mode}}", light: "בהיר", dark: "כהה" },
			menu: {
				toggle: "פתיחת תפריט",
				close: "סגירת תפריט",
				mobileLabel: "ניווט מובייל",
			},
			nav: {
				pricing: "מחירון",
				home: "בית",
				lessons: "שיעורים",
				privateLesson: "תכירו אותי",
				signup: "הרשמה",
			},
			hero: {
				eyebrow: "סטודיו לתנועה",
				noLimits: "עדן דפנה",
				just: "גורן",
				movement: "שיעורי ריקוד לבוגרים",
				body: "משמעת היום. חופש מחר.",
				bookClass: "להזמין שיעור",
				privateLesson: "שיעור פרטי",
			},
			lessons: {
				eyebrow: "השבוע",
				groups: {
					vogueWorkshops: "סדנאות Vogue New Way",
					hipHop: "שיעורי Hip-Hop",
					tailored: "בהתאמה אישית",
				},
				// Short group names for the hero jump chips, sized to fit one line at 375px.
				groupsShort: {
					vogueWorkshops: "סדנאות Vogue New Way",
					hipHop: "שיעורי Hip-Hop",
					tailored: "בהתאמה אישית",
				},
				videosCta: "להתרשמות מ{{title}}",
				// Per-group replacements for videosCta, where the generic "<cta> <group title>" reads badly.
				videosCtaOverrides: {
					tailored: "להתרשמות",
				},
				signupCta: "הרשמה",
				notices: {
					workshopUpdates: {
						body: "לא מסתדר לכם להגיע לאחת הסדנאות?\nיש לי קבוצת וואטסאפ עם מידע על הסדנאות הבאות.",
						cta: "להצטרפות לקבוצה",
					},
				},
				contactCards: {
					privateGroup: {
						title: "שיעור פרטי או קבוצתי סגור",
						body: "רוצות לתאם שיעור אישי, הכנה לאירוע או סדנה לקבוצה סגורה? כתבו לי ונמצא את הפורמט שמתאים לכן.",
						cta: "לתאום",
					},
					guestTeacher: {
						title: "מורה אורחת בסטודיו שלכם",
						body: "סדנאות בסטודיו שלכם לאורך השנה: לסדנה חד פעמית או למס מפגשים כמורה אורחת לגילאי חטיבה ומעלה\nהסגנון משלב טכניקת ידיים, פיתוח פרפורמנס וביטחון אישי, קורדינציה, מוסיקאליות ועוד מגוון איכויות שיתנו בוסט לכל רקדן!",
						cta: "לתאום",
					},
				},
				fitCta: "למי זה מתאים?",
				fit: {
					hipHop: {
						title: "Hip-Hop",
						body: "שיעורי היפ הופ פתוחים מתאימים לכל מי שרוצה לרקוד, להשתחרר ולהנות במרחב פתוח ומאפשר.\nאין צורך בנסיון קודם. בואי כמו שאת.",
					},
					vogue: {
						title: "Vogue",
						body: "שעורי Vogue New Way היחידים בישראל!\nבשעור נתנסה ונלמד את ארבעת האלמנטים שמרכיבים את הסגנון, נתרגל טכניקת ידיים ייחודית, נפתח פרפורמנס וביטחון אישי ונכנס לתרבות הבולרום הצבעונית.\nאין צורך בניסיון קודם.\nהשעור מתאים לכולם! בין אם אתם רקדנים מקצועיים שרוצים להוסיף טכניקה ולהתמקצע ובין אם אתם רוצים להתנסות בסגנון ייחודי וחדש.",
					},
				},
			},
			about: {
				title: "תכירו אותי",
				body: "היי, אני עדן - רקדנית מקצועית ומורה לריקוד\nבעלת נסיון של מעל 14 שנים בהוראת מחול\n\nבוגרת קורס מדריכי היפ-הופ בוינגייט ומסלול הכשרת רקדנים באקדמיה למחול\nמופיעה במחזות זמר והצגות בתיאטראות ברחבי הארץ,\nממקימי סצנת הבולרום בישראל, מתמחה בסגנון Vogue New Way ושופטת בתחרויות ריקוד בארץ.\nבעלת ניסיון בסגנונות מגוונים כמו ג'אז, היפהופ, בלט, מחזות זמר, ווג ואמפרוביזציה.\n\nאת השעורים שלי אני מלמדת באווירה מקצועית, פתוחה ומעצימה, עם דגש על ביטחון עצמי, ביטוי אישי והנאה.\n\nאני מאמינה שכל עוד יש בך את הרצון, יש בך גם את היכולת\nכל מה שנדרש הוא לתרגל\nזה מה שנעשה יחד, צעד צעד, בשעורי ריקוד לבוגרים\n\nאין צורך בנסיון קודם, השיעורים מתאימים לכל הרמות\nמחכה לכן.ם בסטודיו 🤍",
				registrationCard: {
					title: "רוצות להצטרף?",
					body: "חזרו למערכת השיעורים ובחרו את השיעור שמתאים לכן.ם.",
					cta: "להרשמה",
				},
			},
			locations: {
				beerYaakov: "באר יעקב",
				shenkin17TelAviv: "שנקין 17 תל אביב",
				bialik25StudioNaim: "ביאליק 25 - סטודיו נעים, רמת גן",
				ginzburg3BeStreet: "\u2068BeStreet\u2069 גינצבורג 3, ראשל\"צ",
			},
			// Card copy writes "Hip\u2011Hop" (non-breaking hyphen) so narrow cards never split the brand name.
			lessonStyles: {
				techniqueWorkshop: "סדנת טכניקה",
				vogueDanceWorkshop: "סדנת ריקוד Vogue",
				openHipHopClasses: "שיעורי Hip\u2011Hop פתוחים",
			},
			lessonStyleSubtitles: {
				earlyBirdPrice: "80 ש״ח בהרשמה מראש",
				// \u2068…\u2069 isolates the Latin brand name so "/ 150" keeps its place in RTL.
				hipHopClubPrice: "75 ש״ח לחברות \u2068Hip\u2011Hop Club\u2069 / 150 ש״ח לחיצוניים",
				ramatGanResidentPrice: "20 ש״ח לתושבי רמת גן | 40 ש״ח לתושבי חוץ",
				beStreetAppPayment: "תשלום באפליקציית ביסטריט",
				hipHopClubTrial: "בתאום שיעור נסיון ב Hip\u2011Hop Club",
			},
			lessonDays: {
				wednesdays: "ימי רביעי",
			},
			lessonPeriods: {
				morning: "בוקר",
				evening: "ערב",
			},
			privateLesson: {
				quote: "הריקוד הוא השפה הנסתרת של הנשמה.",
				body: "שיעור פרטי ממוקד בקצב, טכניקה וביטוי אישי. מתאים להכנה לאירוע, שיפור ביטחון או בניית בסיס חזק יותר.",
				cta: "להזמין שיעור פרטי",
			},
			signup: {
				eyebrow: "מתחילים לזוז",
				title: "הרשמה",
				body: "השאירו פרטים ונחזור אליכם כדי לתאם שיעור קבוצתי או שיעור פרטי.",
				name: "שם",
				namePlaceholder: "השם שלך",
				email: "אימייל",
				emailPlaceholder: "you@example.com",
				notes: "מה מעניין אותך?",
				notesPlaceholder: "שיעור פרטי, היפ הופ, ווג, הכנה לאירוע...",
				submit: "שליחת בקשה",
			},
			footer: {
				socialPrompt: "עקבו אחריי ברשתות",
				creditPrefix: "נבנה על ידי",
				instagram: "אינסטגרם",
				tiktok: "טיקטוק",
				facebook: "פייסבוק",
			},
		},
	},
	en: {
		translation: {
			cards: {"empty":"No active card right now","failed":"Could not load your card.","remaining":"Entries left","unlimited":"Unlimited entries","allClasses":"All classes","selectedClasses":"Selected classes","validUntil":"Valid until {{date}}","noExpiry":"No expiry","used":"{{used}} of {{total}} used","prices":"See prices"},
			pricing: {
				title: "Prices",
				payment: "You pay Eden directly, not through this site.",
				price: "₪{{amount}}",
				cardsTitle: "Class cards",
				entries: "Entries",
				perClass: "Per class",
				total: "Price",
				cardName_one: "One entry",
				cardName_other: "{{count}} entries",
				cardAsk_one: "a single class",
				cardAsk_other: "a card of {{count}} entries",
				singleClass: "For a single class",
				validMonths_one: "Valid for one month",
				validMonths_other: "Valid for {{count}} months",
				yourCard: "Your card",
				left_one: "1 entry left",
				left_other: "{{count}} entries left",
				buy: "Buy",
				buyLabel: "Buy on WhatsApp: {{card}}, {{price}}",
				buyMessage: "Hi Eden, I'd like to buy {{card}} for {{price}}",
				cardsFoot: "Cards are for Hip\u2011Hop classes at 17 Shenkin, one entry per class. The button opens a ready WhatsApp message to Eden.",
				singleTitle: "Classes and workshops",
				class: "Class",
				who: "For",
				register: "Sign up",
				message: "Message Eden",
				arranged: "To be arranged",
				privateMessage: "Hi Eden, I'd like to arrange a private class or a closed group",
				single: {
					vogueBeStreet: "Vogue New Way workshop",
					vogueRamatGan: "Vogue New Way workshop",
					openHipHop: "Open Hip\u2011Hop class",
					privateClass: "Private class or closed group"
				},
				audience: {
					advance: "Advance registration",
					residents: "Ramat Gan residents",
					visitors: "Non-residents",
					clubMembers: "Hip\u2011Hop Club members",
					others: "Non-members",
					byFormat: "By format"
				}
			},
			booking: {"entriesLeft":"{{left}} of {{total}} entries left","title":"Lessons","all":"All","empty":"No upcoming classes right now.","more":"More lessons","updates":"Class updates in our","whatsapp":"WhatsApp group","mine":"My registrations","noRegistrations":"No upcoming registrations.","loadFailed":"Classes could not load.","external":"Buy a ticket","approved":"Registration approved","pending":"Pending approval","declined":"Request declined","full":"Class full","closed":"Registration closed","register":"Register","signIn":"Sign in to register","withdraw":"Withdraw request","cancel":"Cancel registration","confirmCancel":"Cancel your registration?","cancelClosed":"Cancellation is closed.","cancelled":"Registration cancelled","classCancelled":"Class cancelled","already":"Already registered","inactive":"Your account is inactive","failed":"Something went wrong. Please try again.","places":"{{count}} places left","details":"Details","autoApproval":"Registration is approved immediately","manualApproval":"Registration requires approval","cutoff":"Cancel up to {{hours}} hours before class","next":"Next class","yourNext":"Your next class","manage":"My account","timetable":"Timetable","thisWeek":"This week","nextWeek":"Next week","previousWeek":"Previous week","followingWeek":"Next week","nearest":"Next date","emptyTitle":"No classes are open for registration yet","emptyBody":"New dates are posted in the WhatsApp group first.","emptyCta":"Join the group","ask":"Ask on WhatsApp","club":"Hip‑Hop Club site","places_one":"1 place left","places_other":"{{count}} places left","time":"Time","location":"Location","placesLabel":"Places","approvalLabel":"Registration","cancelLabel":"Cancellation","reserved":"Your place is reserved","emptyWeek":"No classes this week."},
			manage: {
				entry: "Manage",
				noAccess: "This account has no access to managing the site.",
				home: "To the home page",
			},
			feedback: {
				"button": "Request a change",
				"newRequest": "New request",
				"edit": "Edit",
				"description": "What should change?",
				"typeLabel": "Request type",
				"types": {
					"feature_request": "I'd like something new",
					"issue": "Something's broken"
				},
				"files": "Attachments",
				"chooseFiles": "Choose files",
				"filesHelp": "Choose or paste images and PDFs, up to 10 MB per file.",
				"fileType": "Only PNG, JPEG, WebP or PDF files are supported.",
				"fileSize": "This file exceeds 10 MB.",
				"remove": "Remove",
				"removeSpot": "Remove selected spot",
				"saving": "Saving…",
				"submit": "Send request",
				"saveError": "The request was not saved. Your draft is here; please try again.",
				"success": "Request sent. Thank you!",
				"savedWithFiles": "Request saved. File progress is shown below.",
				"upload": {
					"waiting": "Waiting",
					"uploading": "Uploading…",
					"uploaded": "Uploaded",
					"failed": "Upload failed"
				},
				"pickHint": "Tap the part of the site you mean",
				"noSpot": "Not about a specific spot",
				"cancel": "Cancel",
				"footer": "Footer",
				"close": "Close",
				"retry": "Retry"
			},
			account: { loading: "Loading…", retry: "Try again", kicker: "My account", button: "Account", signInUp: "Sign in / sign up", area: "Personal area", signOut: "Sign out", signInTitle: "Sign in" },
			reset: { sentTitle: "Check your email", sent: "If there's an account with this email, we've sent it a link. The link works for one hour.", back: "Back to sign in", forgotIntro: "Enter your account email and I'll send a link for choosing a new password.", send: "Send the link", rateLimited: "Too many requests. Try again in a few minutes.", botCheckFailed: "The security check didn't pass. Try again.", botCheckUnavailable: "The security check isn't available right now. Reload the page and try again.", emailUnavailable: "Email can't be sent right now. Try again later.", failed: "Something went wrong. Try again.", doneTitle: "Password saved", done: "You can sign in with the new password.", signIn: "Sign in", linkUnusable: "This link has expired or has already been used.", noLink: "To choose a new password, open the link in the email.", newLink: "Ask for a new link", resetIntro: "It replaces the old one, and every open session of the account is signed out.", newPassword: "New password", hint: "8 to 72 characters. Each Hebrew or Russian letter counts as two.", repeatPassword: "The new password, again", save: "Save the password", tooShort: "The password is too short: use at least 8 characters.", tooLong: "The password is too long.", mismatch: "The two passwords don't match.", kicker: "Password reset", forgotTitle: "Forgot your password?", resetTitle: "Choose a new password" },
			documents: {
				kicker: "Documents", version: "Documents · version {{version}}", terms: "Terms of use", health: "Health declaration",
				title: { terms: "Terms of use", health_declaration: "Health declaration" },
				unpublished: { terms: "The terms of use are not published yet.", health_declaration: "The health declaration is not published yet." },
				consent: "I have read and accept the", failed: "We couldn't load this right now. Please try again.", changed: "The text has just been updated. Please read it and accept again.",
			},
			health: {
				optional: "You can sign the health declaration here. Signing is your choice.", sign: "Sign the declaration", stamp: "Signed",
				current: "You have signed the current health declaration (version {{version}}).", outdated: "You signed version {{version}}. A newer one is published, and you can sign again.",
			},
			auth: {
				signUpTitle: "Create account", signUpTab: "Sign up", signInIntro: "To sign up for lessons and reach your personal area.", signUpIntro: "One account to sign up for lessons and follow your membership.",
				email: "Email", password: "Password", forgot: "Forgot my password", orEmail: "or with email", googleSignIn: "Continue with Google", googleSignUp: "Sign up with Google",
				termsBefore: "I have read and accept the", termsAfter: ". You accept once, for all lessons.", termsRequired: "Accept the terms before creating the account.",
				emailTaken: "There is already an account with this email. Sign in with it instead.", wrongCredentials: "The email or password is incorrect.", failed: "Something went wrong. Please try again.",
				sessionEnded: "Your session has ended. Please sign in again.", signUpClosed: "Sign-up is closed for now: the terms of use are not published yet, so there is nothing to accept.",
			},
			profile: { completeKicker: "Complete your details", termsTitle: "Accept the terms", nameTitle: "What should I call you?", nameIntro: "Two short details and you can start.", finish: "Done", greeting: "Hi, {{name}}", details: "My details", name: "Name", phone: "Phone", phoneOptional: "Phone (optional)", birthDate: "Date of birth", save: "Save changes", saved: "Profile saved", nameRequired: "Enter your name.", futureBirthDate: "The date of birth can't be in the future.", saveFailed: "Saving didn't work. What you typed is still here.", acceptTerms: "Before going on, accept the terms of use.", continue: "Accept and continue", signedOut: "You're not signed in yet" },
			brand: "",
			language: { label: "Choose language" },
			theme: { toggle: "Toggle theme", current: "Display mode: {{mode}}", light: "Light", dark: "Dark" },
			menu: {
				toggle: "Toggle menu",
				close: "Close menu",
				mobileLabel: "Mobile navigation",
			},
			nav: {
				pricing: "Prices",
				home: "Home",
				lessons: "Lessons",
				privateLesson: "About Me",
				signup: "Signup",
			},
			hero: {
				eyebrow: "Movement studio",
				noLimits: "Eden Dafna",
				just: "Goren",
				movement: "Dance lessons for adults.",
				body: "Discipline today. Freedom tomorrow.",
				bookClass: "Book a class",
				privateLesson: "Book a private lesson",
			},
			lessons: {
				eyebrow: "This week",
				groups: {
					vogueWorkshops: "Vogue New Way Workshops",
					hipHop: "Hip-Hop Classes",
					tailored: "Tailored to You",
				},
				groupsShort: {
					vogueWorkshops: "Vogue New Way",
					hipHop: "Hip-Hop",
					tailored: "Tailored",
				},
				videosCta: "See {{title}} in action",
				videosCtaOverrides: {
					tailored: "See it in action",
				},
				signupCta: "Sign up",
				notices: {
					workshopUpdates: {
						body: "Can't make it to one of these?\nI've got a WhatsApp group with info about what's coming up.",
						cta: "Join the group",
					},
				},
				contactCards: {
					privateGroup: {
						title: "Private lesson or closed group",
						body: "Want to book a personal lesson, event prep, or a workshop for a closed group? Message me and we will find the right format.",
						cta: "Get in touch",
					},
					guestTeacher: {
						title: "A Guest Teacher at Your Studio",
						body: "Workshops at your studio throughout the year: a one-off workshop or a series of sessions as a guest teacher, for middle school ages and up.\nThe style combines hand technique, performance and confidence building, coordination, musicality and many more qualities that will give every dancer a boost!",
						cta: "Get in touch",
					},
				},
				fitCta: "Who is this for?",
				fit: {
					hipHop: {
						title: "Hip-Hop",
						body: "Open Hip-Hop classes are for anyone who wants to dance, release, and enjoy movement in an open, supportive space.\nNo previous experience is needed. Come as you are.",
					},
					vogue: {
						title: "Vogue",
						body: "The only Vogue New Way classes in Israel!\nIn class we will explore and learn the four elements that shape the style, practice unique hand technique, develop performance and personal confidence, and enter the colorful world of ballroom culture.\nNo previous experience is needed.\nThis class is for everyone, whether you are a professional dancer who wants to add technique and refine your craft, or you want to try a unique new style.",
					},
				},
			},
			about: {
				title: "About Me",
				body: "Hi, I am Eden - a professional dancer and dance teacher\nwith over 14 years of experience teaching dance\n\nI graduated from the Hip-Hop instructors course at Wingate and from a professional dancer training program at the Academy of Dance\nI perform in musicals and theatre productions in theaters across Israel,\nI am one of the founders of the ballroom scene in Israel, specialize in Vogue New Way, and judge dance competitions in Israel.\nI have experience in a wide range of styles, including jazz, hip-hop, ballet, musicals, vogue, and improvisation.\n\nI teach my classes in a professional, open, and empowering atmosphere, with an emphasis on confidence, self-expression, and enjoyment.\n\nI believe that as long as you have the desire, you also have the ability.\nAll it takes is practice.\nThat is what we will do together, step by step, in dance classes for adults.\n\nNo previous experience is needed. Classes are suitable for all levels.\nWaiting for you in the studio 🤍",
				registrationCard: {
					title: "Ready to join?",
					body: "Return to the lesson plan and choose the class that fits you.",
					cta: "Sign up",
				},
			},
			locations: {
				beerYaakov: "Be'er Ya'akov",
				shenkin17TelAviv: "17 Shenkin St, Tel Aviv",
				bialik25StudioNaim: "25 Bialik St - Studio Na'im, Ramat Gan",
				ginzburg3BeStreet: "BeStreet, 3 Ginzburg St, Rishon LeZion",
			},
			lessonStyles: {
				techniqueWorkshop: "Technique Workshop",
				vogueDanceWorkshop: "Vogue Dance Workshop",
				openHipHopClasses: "Open Hip\u2011Hop Classes",
			},
			lessonStyleSubtitles: {
				earlyBirdPrice: "₪80 with advance registration",
				hipHopClubPrice: "₪75 for Hip\u2011Hop Club members / ₪150 for non-members",
				ramatGanResidentPrice: "₪20 for Ramat Gan residents | ₪40 for non-residents",
				beStreetAppPayment: "Payment in the BeStreet app",
				hipHopClubTrial: "Trial class by arrangement at Hip\u2011Hop Club",
			},
			lessonDays: {
				wednesdays: "Wednesdays",
			},
			lessonPeriods: {
				morning: "Morning",
				evening: "Evening",
			},
			privateLesson: {
				quote: "Dance is the hidden language of the soul.",
				body: "A focused private lesson built around rhythm, technique, and personal expression. Ideal for event prep, confidence, or building a stronger foundation.",
				cta: "Book a private lesson",
			},
			signup: {
				eyebrow: "Start moving",
				title: "Signup",
				body: "Leave your details and we will follow up to coordinate a group class or private lesson.",
				name: "Name",
				namePlaceholder: "Your name",
				email: "Email",
				emailPlaceholder: "you@example.com",
				notes: "What are you looking for?",
				notesPlaceholder: "Private lesson, hip hop, vogue, event prep...",
				submit: "Send request",
			},
			footer: {
				socialPrompt: "Follow me on Social Media",
				creditPrefix: "Made by",
				instagram: "Instagram",
				tiktok: "TikTok",
				facebook: "Facebook",
			},
		},
	},
	ru: {
		translation: {
			cards: {"empty":"Сейчас нет активного абонемента","failed":"Не удалось загрузить абонемент.","remaining":"Посещений осталось","unlimited":"Безлимитные посещения","allClasses":"Все занятия","selectedClasses":"Выбранные занятия","validUntil":"Действует до {{date}}","noExpiry":"Без срока действия","used":"Использовано {{used}} из {{total}}","prices":"Посмотреть цены"},
			pricing: {
				title: "Цены",
				payment: "Оплата напрямую Эден, не через сайт.",
				price: "{{amount}} ₪",
				cardsTitle: "Абонементы",
				entries: "Посещения",
				perClass: "За урок",
				total: "Цена",
				cardName_one: "{{count}} посещение",
				cardName_few: "{{count}} посещения",
				cardName_many: "{{count}} посещений",
				cardName_other: "{{count}} посещения",
				cardAsk_one: "разовое занятие",
				cardAsk_few: "абонемент на {{count}} посещения",
				cardAsk_many: "абонемент на {{count}} посещений",
				cardAsk_other: "абонемент на {{count}} посещения",
				singleClass: "На одно занятие",
				validMonths_one: "Действует {{count}} месяц",
				validMonths_few: "Действует {{count}} месяца",
				validMonths_many: "Действует {{count}} месяцев",
				validMonths_other: "Действует {{count}} месяца",
				yourCard: "Ваш абонемент",
				left_one: "Осталось {{count}} посещение",
				left_few: "Осталось {{count}} посещения",
				left_many: "Осталось {{count}} посещений",
				left_other: "Осталось {{count}} посещения",
				buy: "Купить",
				buyLabel: "Купить через WhatsApp: {{card}}, {{price}}",
				buyMessage: "Привет, Эден! Хочу купить {{card}} за {{price}}",
				cardsFoot: "Абонементы действуют на уроки Hip\u2011Hop на Шенкин 17, одно посещение за урок. Кнопка открывает готовое сообщение Эден в WhatsApp.",
				singleTitle: "Уроки и мастер-классы",
				class: "Урок",
				who: "Для кого",
				register: "Записаться",
				message: "Написать Эден",
				arranged: "Договоримся",
				privateMessage: "Привет, Эден! Хочу договориться о личном уроке или закрытой группе",
				single: {
					vogueBeStreet: "Мастер-класс Vogue New Way",
					vogueRamatGan: "Мастер-класс Vogue New Way",
					openHipHop: "Открытый урок Hip\u2011Hop",
					privateClass: "Личный урок или закрытая группа"
				},
				audience: {
					advance: "По записи",
					residents: "Жители Рамат-Гана",
					visitors: "Остальные",
					clubMembers: "Участницы Hip\u2011Hop Club",
					others: "Не участницы",
					byFormat: "Зависит от формата"
				}
			},
			booking: {"entriesLeft":"Осталось {{left}} из {{total}} посещений","title":"Занятия","all":"Все","empty":"Пока нет ближайших занятий.","more":"Ещё занятия","updates":"Новости занятий в нашей","whatsapp":"группе WhatsApp","mine":"Мои записи","noRegistrations":"Нет ближайших записей.","loadFailed":"Не удалось загрузить занятия.","external":"Купить билет","approved":"Запись подтверждена","pending":"Ожидает подтверждения","declined":"Заявка отклонена","full":"Нет мест","closed":"Запись закрыта","register":"Записаться","signIn":"Войти для записи","withdraw":"Отозвать заявку","cancel":"Отменить запись","confirmCancel":"Отменить запись?","cancelClosed":"Отмена записи закрыта.","cancelled":"Запись отменена","classCancelled":"Занятие отменено","already":"Вы уже записаны","inactive":"Аккаунт неактивен","failed":"Не удалось выполнить действие. Попробуйте ещё раз.","places":"Осталось мест: {{count}}","details":"Подробнее","autoApproval":"Запись подтверждается сразу","manualApproval":"Запись требует подтверждения","cutoff":"Отмена за {{hours}} ч. до занятия","next":"Ближайшее занятие","yourNext":"Ваше следующее занятие","manage":"Личный кабинет","timetable":"Расписание","thisWeek":"Эта неделя","nextWeek":"Следующая неделя","previousWeek":"Предыдущая неделя","followingWeek":"Следующая неделя","nearest":"Ближайшая дата","emptyTitle":"Запись на занятия пока не открыта","emptyBody":"Новые даты сначала появляются в группе WhatsApp.","emptyCta":"Вступить в группу","ask":"Спросить в WhatsApp","club":"Сайт Hip‑Hop Club","places_one":"Осталось {{count}} место","places_few":"Осталось {{count}} места","places_many":"Осталось {{count}} мест","places_other":"Осталось {{count}} мест","time":"Время","location":"Место","placesLabel":"Места","approvalLabel":"Запись","cancelLabel":"Отмена","reserved":"Ваше место забронировано","emptyWeek":"На этой неделе нет занятий."},
			manage: {
				entry: "Управление",
				noAccess: "У этого аккаунта нет доступа к управлению сайтом.",
				home: "На главную",
			},
			feedback: {
				"button": "Запросить изменение",
				"newRequest": "Новый запрос",
				"edit": "Изменить",
				"description": "Что нужно изменить?",
				"typeLabel": "Тип запроса",
				"types": {
					"feature_request": "Хочу что-то новое",
					"issue": "Что-то не работает"
				},
				"files": "Вложения",
				"chooseFiles": "Выбрать файлы",
				"filesHelp": "Выберите или вставьте изображения и PDF, до 10 MB на файл.",
				"fileType": "Можно прикрепить только PNG, JPEG, WebP или PDF.",
				"fileSize": "Размер файла превышает 10 MB.",
				"remove": "Убрать",
				"removeSpot": "Убрать выбранное место",
				"saving": "Сохранение…",
				"submit": "Отправить запрос",
				"saveError": "Запрос не сохранён. Черновик остался здесь; попробуйте снова.",
				"success": "Запрос отправлен. Спасибо!",
				"savedWithFiles": "Запрос сохранён. Состояние файлов показано ниже.",
				"upload": {
					"waiting": "Ожидает",
					"uploading": "Загрузка…",
					"uploaded": "Загружен",
					"failed": "Ошибка загрузки"
				},
				"pickHint": "Нажмите на нужную часть сайта",
				"noSpot": "Не связано с конкретным местом",
				"cancel": "Отмена",
				"footer": "Нижняя часть сайта",
				"close": "Закрыть",
				"retry": "Повторить"
			},
			account: { loading: "Загрузка…", retry: "Повторить", kicker: "Мой аккаунт", button: "Аккаунт", signInUp: "Вход / регистрация", area: "Личный кабинет", signOut: "Выйти", signInTitle: "Вход" },
			reset: { sentTitle: "Проверьте почту", sent: "Если аккаунт с таким адресом есть, мы отправили на него ссылку. Ссылка действует один час.", back: "Вернуться ко входу", forgotIntro: "Введите почту аккаунта, и я отправлю ссылку для выбора нового пароля.", send: "Отправить ссылку", rateLimited: "Слишком много запросов. Попробуйте через несколько минут.", botCheckFailed: "Проверка безопасности не пройдена. Попробуйте ещё раз.", botCheckUnavailable: "Проверка безопасности сейчас недоступна. Обновите страницу и попробуйте снова.", emailUnavailable: "Сейчас нельзя отправить письмо. Попробуйте позже.", failed: "Что-то пошло не так. Попробуйте ещё раз.", doneTitle: "Пароль сохранён", done: "Теперь можно войти с новым паролем.", signIn: "Войти", linkUnusable: "Срок действия ссылки истёк, или она уже использована.", noLink: "Чтобы выбрать новый пароль, откройте ссылку из письма.", newLink: "Запросить новую ссылку", resetIntro: "Он заменит старый, а все открытые сеансы аккаунта завершатся.", newPassword: "Новый пароль", hint: "От 8 до 72 символов. Каждая буква кириллицы или иврита считается за две.", repeatPassword: "Новый пароль ещё раз", save: "Сохранить пароль", tooShort: "Пароль слишком короткий: минимум 8 символов.", tooLong: "Пароль слишком длинный.", mismatch: "Пароли не совпадают.", kicker: "Сброс пароля", forgotTitle: "Забыли пароль?", resetTitle: "Придумайте новый пароль" },
			documents: {
				kicker: "Документы", version: "Документы · версия {{version}}", terms: "Условия использования", health: "Декларация о здоровье",
				title: { terms: "Условия использования", health_declaration: "Декларация о здоровье" },
				unpublished: { terms: "Условия использования ещё не опубликованы.", health_declaration: "Декларация о здоровье ещё не опубликована." },
				consent: "Я прочитал(а) и принимаю документ:", failed: "Сейчас не удалось загрузить. Попробуйте ещё раз.", changed: "Текст только что обновился. Прочитайте и примите ещё раз.",
			},
			health: {
				optional: "Здесь можно подписать декларацию о здоровье. Это по желанию.", sign: "Подписать декларацию", stamp: "Подписано",
				current: "Вы подписали актуальную декларацию о здоровье (версия {{version}}).", outdated: "Вы подписали версию {{version}}. Опубликована новая, можно подписать ещё раз.",
			},
			auth: {
				signUpTitle: "Создать аккаунт", signUpTab: "Регистрация", signInIntro: "Чтобы записываться на занятия и открыть личный кабинет.", signUpIntro: "Один аккаунт, чтобы записываться на занятия и следить за абонементом.",
				email: "Эл. почта", password: "Пароль", forgot: "Забыли пароль?", orEmail: "или по эл. почте", googleSignIn: "Продолжить с Google", googleSignUp: "Регистрация через Google",
				termsBefore: "Я прочитал(а) и принимаю", termsAfter: ". Принимается один раз, для всех занятий.", termsRequired: "Чтобы создать аккаунт, нужно принять условия.",
				emailTaken: "Аккаунт с этой почтой уже есть. Войдите в него.", wrongCredentials: "Неверная почта или пароль.", failed: "Что-то пошло не так. Попробуйте ещё раз.",
				sessionEnded: "Сеанс завершён. Войдите снова.", signUpClosed: "Регистрация пока закрыта: условия использования ещё не опубликованы, принимать нечего.",
			},
			profile: { completeKicker: "Заполните данные", termsTitle: "Примите условия", nameTitle: "Как к вам обращаться?", nameIntro: "Два коротких поля, и можно начинать.", finish: "Готово", greeting: "Привет, {{name}}", details: "Мои данные", name: "Имя", phone: "Телефон", phoneOptional: "Телефон (необязательно)", birthDate: "Дата рождения", save: "Сохранить изменения", saved: "Профиль сохранён", nameRequired: "Введите имя.", futureBirthDate: "Дата рождения не может быть в будущем.", saveFailed: "Не удалось сохранить. Введённые данные остались здесь.", acceptTerms: "Прежде чем продолжить, примите условия использования.", continue: "Принять и продолжить", signedOut: "Вы ещё не вошли" },
			brand: "",
			language: { label: "Выбрать язык" },
			theme: { toggle: "Переключить тему", current: "Режим: {{mode}}", light: "Светлый", dark: "Темный" },
			menu: {
				toggle: "Открыть меню",
				close: "Закрыть меню",
				mobileLabel: "Мобильная навигация",
			},
			nav: {
				pricing: "Цены",
				home: "Главная",
				lessons: "Уроки",
				privateLesson: "Обо мне",
				signup: "Запись",
			},
			hero: {
				eyebrow: "Студия движения",
				noLimits: "Эден Дафна",
				just: "Горен",
				movement: "Уроки танцев для взрослых.",
				body: "Дисциплина сегодня. Свобода завтра.",
				bookClass: "Записаться",
				privateLesson: "Личный урок",
			},
			lessons: {
				eyebrow: "На этой неделе",
				groups: {
					vogueWorkshops: "Воркшопы Vogue New Way",
					hipHop: "Занятия Hip-Hop",
					tailored: "Индивидуальный формат",
				},
				groupsShort: {
					vogueWorkshops: "Vogue New Way",
					hipHop: "Hip-Hop",
					tailored: "Индивидуально",
				},
				videosCta: "Как проходят {{title}}",
				videosCtaOverrides: {
					tailored: "Как это выглядит",
				},
				signupCta: "Запись",
				notices: {
					workshopUpdates: {
						body: "Не получается прийти ни на один из этих воркшопов?\nУ меня есть WhatsApp-группа с информацией о ближайших событиях.",
						cta: "Вступить в группу",
					},
				},
				contactCards: {
					privateGroup: {
						title: "Личный урок или закрытая группа",
						body: "Хотите личный урок, подготовку к событию или занятие для закрытой группы? Напишите мне, и мы подберем подходящий формат.",
						cta: "Связаться",
					},
					guestTeacher: {
						title: "Приглашённый педагог в вашей студии",
						body: "Воркшопы в вашей студии в течение всего года: разовый воркшоп или серия занятий в формате приглашённого педагога, для учеников средней школы и старше.\nСтиль сочетает технику рук, развитие перформанса и уверенности в себе, координацию, музыкальность и множество других качеств, которые дадут импульс любому танцору!",
						cta: "Связаться",
					},
				},
				fitCta: "Кому это подходит?",
				fit: {
					hipHop: {
						title: "Hip-Hop",
						body: "Открытые занятия Hip-Hop подходят всем, кто хочет танцевать, расслабиться и получать удовольствие в открытом и поддерживающем пространстве.\nПредыдущий опыт не нужен. Приходи такой, какая ты есть.",
					},
					vogue: {
						title: "Vogue",
						body: "Единственные занятия Vogue New Way в Израиле!\nНа занятии мы познакомимся и изучим четыре элемента, из которых состоит стиль, будем практиковать уникальную технику рук, развивать перформанс и личную уверенность, а также войдем в яркую культуру ballroom.\nПредыдущий опыт не нужен.\nЭто занятие подходит всем: и профессиональным танцорам, которые хотят добавить технику и развиваться, и тем, кто хочет попробовать уникальный новый стиль.",
					},
				},
			},
			about: {
				title: "Обо мне",
				body: "Привет, я Эден - профессиональная танцовщица и преподаватель танца\nс опытом преподавания более 14 лет\n\nЯ окончила курс инструкторов по Hip-Hop в Wingate и программу подготовки танцоров в Академии танца\nВыступаю в мюзиклах и театральных постановках по всей стране,\nодна из основательниц ballroom-сцены в Израиле, специализируюсь на Vogue New Way и сужу танцевальные соревнования в Израиле.\nУ меня есть опыт в разных стилях, включая джаз, хип-хоп, балет, мюзиклы, vogue и импровизацию.\n\nСвои занятия я веду в профессиональной, открытой и поддерживающей атмосфере, с акцентом на уверенность, самовыражение и удовольствие.\n\nЯ верю, что если в тебе есть желание, значит, в тебе есть и способность.\nВсе, что нужно, - это практика.\nИменно этим мы будем заниматься вместе, шаг за шагом, на уроках танца для взрослых.\n\nПредыдущий опыт не требуется. Занятия подходят для всех уровней.\nЖду вас в студии 🤍",
				registrationCard: {
					title: "Хотите присоединиться?",
					body: "Вернитесь к плану уроков и выберите подходящее занятие.",
					cta: "Запись",
				},
			},
			locations: {
				beerYaakov: "Беэр-Яаков",
				shenkin17TelAviv: "Шенкин 17, Тель-Авив",
				bialik25StudioNaim: "Бялик 25 - студия Наим, Рамат-Ган",
				ginzburg3BeStreet: "BeStreet, Гинцбург 3, Ришон-ле-Цион",
			},
			lessonStyles: {
				techniqueWorkshop: "Воркшоп по технике",
				vogueDanceWorkshop: "Танцевальный воркшоп Vogue",
				openHipHopClasses: "Открытые занятия Hip\u2011Hop",
			},
			lessonStyleSubtitles: {
				earlyBirdPrice: "80 ₪ при предварительной записи",
				hipHopClubPrice: "75 ₪ для участниц Hip\u2011Hop Club / 150 ₪ для остальных",
				ramatGanResidentPrice: "20 ₪ для жителей Рамат-Гана | 40 ₪ для остальных",
				beStreetAppPayment: "Оплата в приложении BeStreet",
				hipHopClubTrial: "Пробное занятие по договоренности в Hip\u2011Hop Club",
			},
			lessonDays: {
				wednesdays: "По средам",
			},
			lessonPeriods: {
				morning: "Утро",
				evening: "Вечер",
			},
			privateLesson: {
				quote: "Танец — скрытый язык души.",
				body: "Индивидуальный урок вокруг ритма, техники и личного выражения. Подходит для подготовки к событию, уверенности и сильной базы.",
				cta: "Записаться на личный урок",
			},
			signup: {
				eyebrow: "Начать движение",
				title: "Запись",
				body: "Оставьте данные, и мы свяжемся с вами, чтобы согласовать групповое занятие или личный урок.",
				name: "Имя",
				namePlaceholder: "Ваше имя",
				email: "Email",
				emailPlaceholder: "you@example.com",
				notes: "Что вас интересует?",
				notesPlaceholder: "Личный урок, хип-хоп, вог, подготовка к событию...",
				submit: "Отправить заявку",
			},
			footer: {
				socialPrompt: "Следите за мной в соцсетях",
				creditPrefix: "Сделано в",
				instagram: "Instagram",
				tiktok: "TikTok",
				facebook: "Facebook",
			},
		},
	},
} as const;

function getLanguageDirection(language: string) {
  return languages.find((item) => item.code === language.split('-')[0])?.dir ?? 'rtl'
}

function syncDocumentLanguage(language: string) {
  if (typeof document === 'undefined') return

  const languageCode = language.split('-')[0]
  document.documentElement.lang = languageCode
  document.documentElement.dir = getLanguageDirection(languageCode)
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'he',
    supportedLngs: languages.map((language) => language.code),
    load: 'languageOnly',
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'eden-language',
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  })

i18n.on('languageChanged', syncDocumentLanguage)
syncDocumentLanguage(i18n.resolvedLanguage ?? i18n.language ?? 'he')

export default i18n
