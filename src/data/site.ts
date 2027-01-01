import { pageHref } from '@/lib/page'

export const navItems = [
  { key: 'home', href: '#home' },
  { key: 'lessons', href: '#lessons' },
  { key: 'pricing', href: pageHref('pricing') },
  { key: 'privateLesson', href: '#private-lesson' },
] as const

export const instagramUrl = 'https://www.instagram.com/edendafna?utm_source=qr&igsh=MW5scHlmMDB4ZmkyZw=='
export const whatsappUrl = 'https://wa.me/972549847896'

const ramatGanTicketUrl = 'https://ramat-gan.smarticket.co.il/%D7%A1%D7%93%D7%A0%D7%AA_Vogue_New_Way/?id=4726'

// Prices are in shekels. The cards' validity awaits Eden's confirmation (#37).
export const punchCards = [
  { entries: 1, perEntry: 80, validMonths: null },
  { entries: 8, perEntry: 60, validMonths: 2 },
  { entries: 12, perEntry: 50, validMonths: 3 },
] as const

/** Everything sold one at a time. A price with no amount is agreed per booking. */
export const singlePrices = [
  {
    id: 'vogueBeStreet',
    location: 'ginzburg3BeStreet',
    action: { kind: 'register' },
    prices: [{ who: 'advance', amount: 80 }],
  },
  {
    id: 'vogueRamatGan',
    location: 'bialik25StudioNaim',
    action: { kind: 'ticket', href: ramatGanTicketUrl },
    prices: [
      { who: 'residents', amount: 20 },
      { who: 'visitors', amount: 40 },
    ],
  },
  {
    id: 'openHipHop',
    location: 'shenkin17TelAviv',
    action: { kind: 'register' },
    prices: [
      { who: 'clubMembers', amount: 75 },
      { who: 'others', amount: 150 },
    ],
  },
  {
    id: 'privateClass',
    location: null,
    action: { kind: 'message' },
    prices: [{ who: 'byFormat', amount: null }],
  },
] as const

export const lessonGroups = [
  {
    id: 'vogueWorkshops',
    lessons: [
      {
        id: 'vogue-workshop-6-12',
        date: '6.12',
        time: '19:45 - 21:00',
        style: 'vogueDanceWorkshop',
        styleSubtitle: 'beStreetAppPayment',
        location: 'ginzburg3BeStreet',
        signupUrl: whatsappUrl,
      },
      {
        id: 'vogue-workshop-25-12',
        date: '25.12',
        time: '13:00 - 14:30',
        style: 'vogueDanceWorkshop',
        styleSubtitle: 'ramatGanResidentPrice',
        location: 'bialik25StudioNaim',
        signupUrl: ramatGanTicketUrl,
      },
    ],
    // Shown under the dated workshops for people who can't make these dates.
    notice: { copy: 'workshopUpdates', href: 'https://chat.whatsapp.com/LgV1Go5aIEg40Edbh7degB?s=cl&p=a&iam=2' },
    // Paths are relative to public/; width/height are the source pixels, used to reserve layout space.
    videos: [
      { src: 'videos/vogue-workshops-1.mp4', poster: 'videos/vogue-workshops-1.jpg', width: 478, height: 850 },
      { src: 'videos/vogue-workshops-2.mp4', poster: 'videos/vogue-workshops-2.jpg', width: 478, height: 850 },
      { src: 'videos/vogue-workshops-3.mp4', poster: 'videos/vogue-workshops-3.jpg', width: 478, height: 850 },
    ],
  },
  {
    id: 'hipHop',
    lessons: [
      {
        id: 'hip-hop-wednesdays-shenkin',
        day: 'wednesdays',
        time: '18:30 - 19:30 / 19:30 - 20:30',
        style: 'openHipHopClasses',
        styleSubtitle: 'hipHopClubTrial',
        location: 'shenkin17TelAviv',
        signupUrl:
          'https://www.hiphop-club.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAdGRzdgVbyaxleHRuA2FlbQIxMQBwZG9mAnNydGMGYXBwX2lkDzU2NzA2NzM0MzM1MjQyNwABpyJUlmQfmZ6PRbgd2hSO3PW2mW-jC2vahu7GUgwmsFkvO9D88zTdG4LQ7v_Q_aem_cP07OUNPUGUHg8uHije8SQ',
      },
    ],
    videos: [
      { src: 'videos/hip-hop-1.mp4', poster: 'videos/hip-hop-1.jpg', width: 848, height: 478 },
      { src: 'videos/hip-hop-4.mp4', poster: 'videos/hip-hop-4.jpg', width: 1920, height: 1080 },
      { src: 'videos/hip-hop-2.mp4', poster: 'videos/hip-hop-2.jpg', width: 832, height: 464 },
      { src: 'videos/hip-hop-3.mp4', poster: 'videos/hip-hop-3.jpg', width: 640, height: 448 },
    ],
  },
  {
    id: 'tailored',
    lessons: [
      {
        id: 'guest-teacher-contact',
        kind: 'contact',
        copy: 'guestTeacher',
        href: 'https://wa.me/972549847896',
        videos: [
          { src: 'videos/guest-teacher-2.mp4', poster: 'videos/guest-teacher-2.jpg', width: 478, height: 850 },
          { src: 'videos/guest-teacher-3.mp4', poster: 'videos/guest-teacher-3.jpg', width: 1080, height: 1920 },
        ],
      },
      {
        id: 'private-group-contact',
        kind: 'contact',
        copy: 'privateGroup',
        href: instagramUrl,
      },
    ],
    videos: [
      { src: 'videos/guest-teacher-1.mp4', poster: 'videos/guest-teacher-1.jpg', width: 848, height: 444 },
    ],
  },
] as const

export type NavItem = (typeof navItems)[number]
export type Lesson = (typeof lessonGroups)[number]['lessons'][number]
