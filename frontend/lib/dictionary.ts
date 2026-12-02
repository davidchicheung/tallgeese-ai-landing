import { DEFAULT_LANGUAGE } from "./i18n";

// Text that lives in the code instead of Sanity, per language.
const en = {
  homePage: "Home page",
  contactUs: "Contact Us",
  openMenu: "Open Menu",
  mainNavigation: "Main Navigation",
  navigationDescription: "Navigate to the website pages",
  language: "Language",
  // The footer puts the legal links under the menu with this title.
  legalColumn: "Company",
  privacy: "Privacy Policy",
  terms: "Terms of Use",
  license: "License Agreement",
  playVideo: (title: string) => `Play "${title}"`,
  openOnYouTube: "Watch on YouTube",
  watchOnYouTube: (title: string) =>
    `Watch "${title}" on YouTube, opens in a new tab`,
  learnMore: "Learn More",
  // The cookie question, and the footer's way back to it.
  cookies: {
    message:
      "We use Google Analytics cookies to see how visitors use this site. Is that OK?",
    accept: "Accept",
    decline: "Decline",
    settings: "Cookie settings",
  },
  // The contact form's messages when a field is left empty or filled in wrongly.
  form: {
    firstNameRequired: "First name is required",
    lastNameRequired: "Last name is required",
    emailRequired: "Email is required",
    emailInvalid: "Please enter a valid email",
    companyRequired: "Company is required",
    messageRequired: "Please tell us about your goals",
    messageTooLong: "Message must be 1000 characters or less",
  },
};

const dictionaries: Record<string, typeof en> = {
  en,
  "zh-hant": {
    homePage: "首頁",
    contactUs: "聯絡我們",
    openMenu: "開啟選單",
    mainNavigation: "主選單",
    navigationDescription: "瀏覽網站頁面",
    language: "語言",
    legalColumn: "公司",
    privacy: "隱私權政策",
    terms: "使用條款",
    license: "授權協議",
    playVideo: (title: string) => `播放「${title}」`,
    openOnYouTube: "在 YouTube 觀看",
    watchOnYouTube: (title: string) =>
      `在 YouTube 觀看「${title}」，將於新分頁開啟`,
    learnMore: "了解更多",
    cookies: {
      message:
        "我們使用 Google Analytics Cookie 了解訪客如何使用本網站，您同意嗎？",
      accept: "接受",
      decline: "拒絕",
      settings: "Cookie 設定",
    },
    form: {
      firstNameRequired: "請輸入名字",
      lastNameRequired: "請輸入姓氏",
      emailRequired: "請輸入電子郵件",
      emailInvalid: "請輸入有效的電子郵件",
      companyRequired: "請輸入公司名稱",
      messageRequired: "請告訴我們您的目標",
      messageTooLong: "訊息不可超過 1000 個字元",
    },
  },
};

export function dictionary(language: string = DEFAULT_LANGUAGE) {
  return dictionaries[language] ?? en;
}
