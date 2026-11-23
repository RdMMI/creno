tailwind.config = {
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#0E1F12',
          light: '#162D1C',
          footer: '#08120B',
        },
        limecreno: {
          DEFAULT: '#C8F928',
          hover: '#B8E81D',
          soft: '#E3FC8E',
        },
        cream: '#F7F8F5',
      },
      fontFamily: {
        title: ['"Scheherazade New"', 'Georgia', 'serif'],
        body: ['"Raleway"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'phone': '0 34px 80px -20px rgba(14, 31, 18, 0.42), 0 0 0 1px rgba(14, 31, 18, 0.14)',
        'card': '0 14px 36px -12px rgba(14, 31, 18, 0.14)',
        'lime-glow': '0 14px 36px -10px rgba(200, 249, 40, 0.55)',
      }
    }
  }
};
