// Every fact shown on the site lives here, so it is easy to correct.
const base = import.meta.env.BASE_URL
export const img = (n) => `${base}img/${n}.webp`
export const phones = [['97905 49399', '+919790549399'], ['95006 89399', '+919500689399']]
export const whatsapp = '919790549399' // confirm this number is on WhatsApp
export const instagram = 'https://www.instagram.com/vvhmahal/'
export const directions = 'https://www.google.com/maps/dir/?api=1&destination=11.7131743,79.5507264'
export const mapEmbed = 'https://www.google.com/maps?q=V.V.H+Mahal,+Kadampuliyur,+Tamil+Nadu+607103&z=15&output=embed'

export const day = [
  { t: 'Arrive', ta: 'வருக', img: 'corridor', p: 'Colonnades open to the garden lead your guests in from the drive, with marble underfoot and shade overhead.' },
  { t: 'Bless', ta: 'வணங்குக', img: 'altar', real: true, p: 'Sri Karpagar Ganesha has an altar of his own in the grounds. The day begins where it should.' },
  { t: 'Marry', ta: 'மணமுடிக்க', img: 'hall-back', p: 'A double-height hall, a coffered ceiling, one long aisle. Every seat faces the mandapam.' },
  { t: 'Feast', ta: 'விருந்து', img: 'dining', p: 'Long tables for a full wedding feast, and a buffet hall besides.' },
  { t: 'Rest', ta: 'ஓய்வு', img: 'room-gold', p: 'Rooms for both families to stay close to the celebration, in partnership with Naadi Hotels.' },
]
export const rooms = [
  ['room-gold', 'Guest suite, gold'], ['room-rose', 'Guest room, rose'], ['lounge', 'Private lounge'],
  ['room-silver', 'Guest suite, silver'], ['buffet', 'Buffet hall'], ['hall-second', 'Second hall'],
]
export const reviews = [
  ['Best and Grand Mahal in Cuddalore district.. it is very big and spacious for all functions and events.', 'Sasi Stark'],
  ['One of its kind in cuddalore district', 'shanmuga sundaram'],
  ['Top notch marriage hall with lot of parking space', 'Anantha Murugan'],
  ['Phenomenal Building and Dining Hall', 'KMS.'],
]
