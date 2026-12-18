/**
 * OUR 3RD CHRISTMAS — VIRTUAL LETTER CONFIGURATION
 * ------------------------------------------------
 * Edit anything below to personalize her letter, Polaroid photos,
 * peony petals, and music.
 *
 * When you're ready to add your pictures:
 * 1. Put your image files inside the "photos/" folder (e.g. photos/1.jpg).
 * 2. Update the `src` field for each Polaroid below (e.g. "photos/1.jpg").
 *    Leave `src: ""` to show the styled placeholder frame.
 */

window.LETTER_CONFIG = {
  // Names & Titles
  recipientName: "My Love",
  senderName: "Yours always",
  occasionLabel: "Merry Christmas My Darling",
  envelopeTo: "For My Love",
  envelopeSub: "Merry Christmas,",
  waxSealText: "My Bebii",

  // Music Player
  // Plays YouTube track `g-HR0e4gLzQ` softly in the background.
  music: {
    title: "Mistletoe",
    artist: "Justin Bieber",
    volume: 0.25,
    youtubeId: "g-HR0e4gLzQ",
    audioSrc: ""
  },

  // The Main Appreciation Letter
  letter: {
    date: "December 25, 2026",
    salutation: "To my bebii,",
    paragraphs: [
      "Happy 3rd Christmas to us. Sitting down to write this, I realized we are almost three years into this life together—and somehow, every single season with you still feels like the best gift I have ever been given.",
      "I wanted this Christmas to be about one thing above everything else: thanking you. Thank you for every quiet kindness, every patient moment, every time you showed up for me even when things were heavy, and for the way you make ordinary days feel warm just by being in them.",
      "Thank you for all the love you have given me so freely—for your softness, your laughter, your care, and the steady way you hold us together. Looking back at our first Christmas, our second, and now our third, I am endlessly grateful for how much we have grown side by side.",
      "Here is to almost three years of memories, and to every Christmas still waiting for us. I love you more than words on paper could ever carry. Merrry Christmas My Love."
    ],
    closing: "Forever grateful for you,",
    signature: "Your Boyfriend"
  },

  // Scattered Polaroids (6 keepsake slots ready for your photos)
  polaroids: [
    {
      id: 1,
      src: "photos/photo-1.jpg",
      placeholderLabel: "Photo 01",
      caption: "My Princess in Pink",
      date: "A Night to Remember",
      backNote: "You looked like an actual princess in that pink gown—and somehow I was the luckiest guy standing right next to you."
    },
    {
      id: 2,
      src: "photos/photo-2.jpg",
      placeholderLabel: "Photo 02",
      caption: "Right Next to You",
      date: "Forever Favorite",
      backNote: "Every time I look at this photo, I still get the same butterflies. Thank you for always letting me hold you close."
    },
    {
      id: 3,
      src: "photos/photo-3.jpg",
      placeholderLabel: "Photo 03",
      caption: "The Sweetest Kiss",
      date: "Photobooth Memory",
      backNote: "Your kisses, your hugs, and your playful love are my favorite comfort in the whole world."
    },
    {
      id: 4,
      src: "photos/photo-4.jpg",
      placeholderLabel: "Photo 04",
      caption: "Pink Bouquet Surprise",
      date: "Date Night",
      backNote: "Even when I’m hiding behind the flowers, every single bouquet will always be for you, bebii."
    },
    {
      id: 5,
      src: "photos/photo-5.jpg",
      placeholderLabel: "Photo 05",
      caption: "Flowers, Gifts & Our Table",
      date: "Spoiling You",
      backNote: "Little surprises, sweet drinks, and sharing a meal across from you—my favorite kind of date."
    },
    {
      id: 6,
      src: "photos/photo-6.jpg",
      placeholderLabel: "Photo 06",
      caption: "My Bebii & Her Glowing Roses",
      date: "Always Grateful",
      backNote: "Seeing you happy with your pink flowers makes every effort worth it. Here’s to our 3rd Christmas and many more dates to come."
    }
  ],

  // "Three Years, Petal by Petal" — Pink Peony Appreciation Keepsake
  peonyPetals: [
    {
      label: "Year I",
      title: "For Choosing Me",
      message: "Thank you for taking a chance on us nearly three years ago and giving me the warmest place to belong."
    },
    {
      label: "Your Care",
      title: "For Everything You Do",
      message: "I notice every little thing you do for me—even the quiet ones you think go unseen. You are endlessly thoughtful."
    },
    {
      label: "Year II",
      title: "For Staying Steady",
      message: "Through busy days and hard weeks, your patience and support have been my anchor."
    },
    {
      label: "Your Heart",
      title: "For Loving Me Softly",
      message: "Thank you for loving me gently, forgiving quickly, and always believing in the best of me."
    },
    {
      label: "Year III",
      title: "For Our 3rd Christmas",
      message: "Three Christmases later, you are still my favorite person to celebrate every season with."
    }
  ]
};
