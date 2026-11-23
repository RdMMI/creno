/* =========================================================
   CRÉNO — Données des cours (Mockup iPhone & Créneaux live)
   ========================================================= */

const PHONE_CLASSES = [
  {
    title: 'Pilates Renforcer',
    studio: 'Studio Pilazen',
    address: '112 av. Paul Vaillant Couturier, 91700 Ste-Geneviève',
    price: '15 €',
    btnPrice: '15,00 €',
    oldPrice: '30 €',
    date: "Aujourd'hui à 17h00",
    spots: '1 place disponible',
    img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80'
  },
  {
    title: 'Reformer Flow Doux',
    studio: 'Atelier Élan',
    address: '42 rue Oberkampf, 75011 Paris',
    price: '16 €',
    btnPrice: '16,00 €',
    oldPrice: '34 €',
    date: "Aujourd'hui à 17h15",
    spots: '2 places disponibles',
    img: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=600&q=80'
  }
];

const LIVE_CLASSES = [
  {
    id: 1,
    title: 'Pilates Renforcer',
    studio: 'Studio Pilazen',
    distance: '1,1 km',
    category: 'renforcement',
    badge: 'Mieux noté 🏆',
    rating: '4,85/5 ⭐',
    oldPrice: 30,
    price: 15,
    spots: 1,
    secondsLeft: 21 * 60 + 48,
    img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 2,
    title: 'Reformer Sculpt',
    studio: 'Pilate in Paris',
    distance: '650 m',
    category: 'reformer',
    badge: 'Reformer ✨',
    rating: '4,92/5 ⭐',
    oldPrice: 36,
    price: 18,
    spots: 2,
    secondsLeft: 34 * 60 + 15,
    img: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 3,
    title: 'Flow & Mobilité Douce',
    studio: 'Atelier Élan',
    distance: '900 m',
    category: 'flow',
    badge: 'Dernière place 🔥',
    rating: '4,88/5 ⭐',
    oldPrice: 28,
    price: 14,
    spots: 1,
    secondsLeft: 17 * 60 + 32,
    img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=700&q=80'
  }
];
