// Example data for the prototype. All places and offers below are fictional.

/** ISO weekday: 1 = Monday … 7 = Sunday */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7

export type Offer = {
  title: string
  description: string
  /** Price in PLN */
  price: number
  /** Regular price in PLN, shown struck through */
  regularPrice?: number
  days: Weekday[]
  /** "HH:MM", 24h */
  from: string
  to: string
  /** ISO date (inclusive) */
  validUntil: string
  conditions: string[]
  tags: string[]
}

export type Place = {
  id: string
  name: string
  cuisine: string
  logo: string
  address: string
  coordinates: { lat: number; lng: number }
  /** Walking minutes from Plac Grunwaldzki */
  walkMinutes: number
  offer: Offer
}

export const PLAC_GRUNWALDZKI = { lat: 51.1117, lng: 17.0603 }

export const places: Place[] = [
  {
    id: "pierogarnia-na-placu",
    name: "Pierogarnia Na Placu",
    cuisine: "Polish · Pierogi",
    logo: "/logos/pierogarnia.svg",
    address: "Plac Grunwaldzki 22",
    coordinates: { lat: 51.11225, lng: 17.05905 },
    walkMinutes: 2,
    offer: {
      title: "Pierogi Tuesday 2-for-1",
      description:
        "Order any portion of pierogi (8 pcs) and get a second portion of the same kind on the house. Ruskie, meat, spinach or seasonal.",
      price: 24,
      regularPrice: 48,
      days: [2],
      from: "12:00",
      to: "20:00",
      validUntil: "2027-01-31",
      conditions: ["Valid student ID (legitymacja)", "Dine-in only"],
      tags: ["Sharing", "Vegetarian options"],
    },
  },
  {
    id: "bao-bar-grunwald",
    name: "Bao Bar Grunwald",
    cuisine: "Taiwanese · Bao & bubble tea",
    logo: "/logos/bao-bar.svg",
    address: "ul. Grunwaldzka 51",
    coordinates: { lat: 51.11335, lng: 17.05715 },
    walkMinutes: 4,
    offer: {
      title: "Bao + Bubble Tea combo",
      description:
        "Two bao buns of your choice and a regular bubble tea. Swap to tofu or mushroom bao at no extra cost.",
      price: 29,
      regularPrice: 38,
      days: [1, 2, 3, 4, 5],
      from: "11:00",
      to: "17:00",
      validUntil: "2026-12-23",
      conditions: ["Show student ID at the counter"],
      tags: ["Lunch", "Vegan options"],
    },
  },
  {
    id: "odra-ramen",
    name: "Odra Ramen",
    cuisine: "Japanese · Ramen",
    logo: "/logos/odra-ramen.svg",
    address: "Wybrzeże Wyspiańskiego 36",
    coordinates: { lat: 51.1089, lng: 17.0573 },
    walkMinutes: 6,
    offer: {
      title: "Student ramen lunch",
      description:
        "Shoyu or miso ramen with a soft egg and a refill of noodles (kaedama) included. Right by the river — great after lectures at the Politechnika.",
      price: 32,
      regularPrice: 42,
      days: [1, 2, 3, 4, 5],
      from: "12:00",
      to: "16:00",
      validUntil: "2027-02-28",
      conditions: ["Valid student ID", "One offer per person"],
      tags: ["Lunch", "Free refill"],
    },
  },
  {
    id: "pizza-cwiartka",
    name: "Pizza Ćwiartka",
    cuisine: "Italian · Pizza by the slice",
    logo: "/logos/pizza-cwiartka.svg",
    address: "ul. Piastowska 3",
    coordinates: { lat: 51.11455, lng: 17.06095 },
    walkMinutes: 4,
    offer: {
      title: "Slice + drink",
      description:
        "Any big slice from the counter and a 0.33 l drink. Margherita, pepperoni, or the slice of the day.",
      price: 15,
      regularPrice: 21,
      days: [1, 2, 3, 4, 5, 6, 7],
      from: "10:00",
      to: "23:00",
      validUntil: "2027-03-31",
      conditions: ["No ID needed", "Takeaway or dine-in"],
      tags: ["All day", "Quick bite"],
    },
  },
  {
    id: "zielona-miska",
    name: "Zielona Miska",
    cuisine: "Plant-based · Bowls",
    logo: "/logos/zielona-miska.svg",
    address: "ul. Marii Curie-Skłodowskiej 12",
    coordinates: { lat: 51.10995, lng: 17.05905 },
    walkMinutes: 3,
    offer: {
      title: "−20% on all bowls",
      description:
        "Twenty percent off every bowl on the menu — falafel, tempeh teriyaki, and the weekly special. Price shown is for the classic falafel bowl.",
      price: 25.6,
      regularPrice: 32,
      days: [1, 2, 3, 4, 5, 6],
      from: "11:00",
      to: "21:00",
      validUntil: "2027-01-15",
      conditions: ["Valid student ID", "Not combinable with other promos"],
      tags: ["Vegan", "Healthy"],
    },
  },
  {
    id: "kawa-kreda",
    name: "Kawa & Kreda",
    cuisine: "Café · Study spot",
    logo: "/logos/kawa-kreda.svg",
    address: "ul. Norwida 4",
    coordinates: { lat: 51.10845, lng: 17.0612 },
    walkMinutes: 5,
    offer: {
      title: "Early-bird coffee",
      description:
        "Any black coffee or flat white before your first lecture. Fast Wi-Fi and sockets at every table — stay as long as you like.",
      price: 9,
      regularPrice: 14,
      days: [1, 2, 3, 4, 5],
      from: "07:30",
      to: "10:00",
      validUntil: "2027-06-30",
      conditions: ["Valid student ID"],
      tags: ["Breakfast", "Wi-Fi & sockets"],
    },
  },
  {
    id: "burger-sesja",
    name: "Burger Sesja",
    cuisine: "American · Burgers",
    logo: "/logos/burger-sesja.svg",
    address: "ul. Łukasiewicza 7",
    coordinates: { lat: 51.1099, lng: 17.0659 },
    walkMinutes: 6,
    offer: {
      title: "Late-night exam fuel",
      description:
        "Classic cheeseburger with fries and a drink for long study nights. The veggie burger counts too.",
      price: 25,
      regularPrice: 36,
      days: [1, 2, 3, 4, 5, 6, 7],
      from: "20:00",
      to: "23:59",
      validUntil: "2027-02-15",
      conditions: ["Valid student ID", "Dine-in or takeaway"],
      tags: ["Late night", "Meal deal"],
    },
  },
  {
    id: "bar-mleczny-grunwaldzki",
    name: "Bar Mleczny Grunwaldzki",
    cuisine: "Polish · Milk bar",
    logo: "/logos/bar-mleczny.svg",
    address: "Plac Grunwaldzki 59",
    coordinates: { lat: 51.11255, lng: 17.0633 },
    walkMinutes: 2,
    offer: {
      title: "Two-course lunch set",
      description:
        "Soup of the day and a main (rotating: kotlet schabowy, gołąbki, placki ziemniaczane) with kompot. Homemade, filling, and cheap.",
      price: 22,
      regularPrice: 28,
      days: [1, 2, 3, 4, 5],
      from: "11:30",
      to: "15:30",
      validUntil: "2027-06-30",
      conditions: ["Valid student ID", "While stocks last"],
      tags: ["Lunch", "Homemade"],
    },
  },
  {
    id: "taco-tramwaj",
    name: "Taco Tramwaj",
    cuisine: "Mexican · Tacos",
    logo: "/logos/taco-tramwaj.svg",
    address: "ul. Sienkiewicza 110",
    coordinates: { lat: 51.11545, lng: 17.05745 },
    walkMinutes: 6,
    offer: {
      title: "3 tacos for 20 zł",
      description:
        "Pick any three tacos — carnitas, chicken tinga, or crispy cauliflower. Add a horchata for 6 zł.",
      price: 20,
      regularPrice: 33,
      days: [2, 4],
      from: "16:00",
      to: "22:00",
      validUntil: "2027-01-31",
      conditions: ["Valid student ID"],
      tags: ["Dinner", "Vegetarian options"],
    },
  },
]
