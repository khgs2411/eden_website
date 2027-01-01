// The console's own words, in its chunk: the public site never downloads them.
import i18n from "@/i18n";

const copy = {
	he: {
		brand: "ניהול",
		screens: "מסכי הניהול",
		toSite: "לאתר",
		lightMode: "מצב בהיר",
		darkMode: "מצב כהה",
		nothing: "אין כאן עדיין מסך שפתוח לחשבון הזה.",
		changes: { nav: "שינויים באתר", title: "שינויים באתר" },
	},
	en: {
		brand: "Manage",
		screens: "Console screens",
		toSite: "To the site",
		lightMode: "Light mode",
		darkMode: "Dark mode",
		nothing: "No screen here is open to this account yet.",
		changes: { nav: "Site changes", title: "Site changes" },
	},
	ru: {
		brand: "Управление",
		screens: "Разделы управления",
		toSite: "На сайт",
		lightMode: "Светлая тема",
		darkMode: "Тёмная тема",
		nothing: "Здесь пока нет разделов, доступных этому аккаунту.",
		changes: { nav: "Изменения на сайте", title: "Изменения на сайте" },
	},
};

for (const [language, resources] of Object.entries(copy)) i18n.addResourceBundle(language, "manager", resources);
