// SHAMS ZARDOZI SHOP: products and settings.
// To add a product: copy one { ... } block, paste it where it should appear, and change the words.
//   name   : the piece's name (also its picture file: img/c-<name in lowercase, spaces as ->.webp)
//   about  : one line describing it
//   price  : in rupees, numbers only
//   photo  : the "in use" photo in img/ (leave "" if there is none)
//   spot   : where the piece sits in its photo, across and down, e.g. "70% 30%"; the arch centres on it (leave it out for the middle)
//   poem   : its lines; start a new line with \n
//   by     : the poet
//   tr     : the English translation, if the poem is in Urdu or Hindi (else leave it out)
// To remove a product, delete its block. Save ("Commit changes") and the site updates in a few minutes.

const SHOP={
  whatsapp:"918448024681",   // orders and questions come here
  razorpay:"https://pages.razorpay.com/pl_UDvFFFx1OKvb5U/view",  // your Razorpay payment page link (empty = button hidden)
  amountField:"amount",       // the payment page's field names, in lowercase with _ for spaces
  orderField:"order_details",
  // Delivery in Goa: [name shown in the order, name in the menu, charge in ₹]
  delivery:{ free:5000,  offAt:2000, off:200,   // free from ₹5,000; ₹200 off delivery from ₹2,000
    areas:[ ["Divar","Divar",0],
            ["Panjim and nearby","Panjim and nearby (Miramar, Dona Paula…)",200],
            ["Within about 20 km","Assagao, Moira, Mapusa, Calangute… (~20 km)",300],
            ["Rest of Goa","Rest of North or South Goa",500] ] }
};

const PRODUCTS=[
{ name:"Chinar", about:"Chinar leaf in red bugle beads", price:750, photo:"p-p07_0.jpg", spot:"53% 62%",
  poem:"Patta patta, boota boota, haal hamaara jaane hai,\njaane na jaane gul hi na jaane, baagh to saara jaane hai", by:"Mir Taqi Mir", tr:"Every leaf, every bud knows how I am; the flower alone may not know, but the whole garden knows" },

{ name:"Sabz", about:"Chinar leaf in green bugle beads", price:750, photo:"p-sabz.webp", spot:"53% 64%",
  poem:"The poetry of earth is never dead", by:"John Keats" },

{ name:"Varq", about:"Chinar leaf in silver bugle beads", price:750, photo:"p-varq.webp", spot:"52% 64%",
  poem:"That time of year thou mayst in me behold\nwhen yellow leaves, or none, or few, do hang", by:"Shakespeare, Sonnet 73" },

{ name:"Mithai Jodi", about:"Candy canes in red, white and green beads", price:750, photo:"p-p11_0.jpg", spot:"81% 60%",
  poem:"Love came down at Christmas,\nLove all lovely, Love Divine", by:"Christina Rossetti" },

{ name:"Bubbly", about:"“Cheers” bottle in silver sequins and beads", price:750, photo:"p-p11_1.jpg", spot:"62% 43%",
  poem:"A Book of Verses underneath the Bough,\na Jug of Wine, a Loaf of Bread—and Thou", by:"Omar Khayyam, tr. FitzGerald" },

{ name:"Sitara", about:"Star in metallic thread, gold wire edge", price:900, photo:"p-p04_0.jpg", spot:"75% 31%",
  poem:"Raat din gardish mein hain saat aasmaan,\nho rahega kuchh na kuchh, ghabraayein kya", by:"Ghalib", tr:"Night and day the seven skies turn; something will come of it. Why fret?" },

{ name:"Chandi Dil", about:"Heart in silver wire, sequins and crystals", price:900, photo:"p-p06_0.jpg", spot:"42% 61%",
  poem:"Dil-e-naadaan tujhe hua kya hai,\naakhir is dard ki dawa kya hai", by:"Ghalib", tr:"Foolish heart, what has come over you? What, after all, is the cure for this ache?" },

{ name:"Kaalu", about:"Puppy on black velvet, gold wire", price:900, photo:"p-p08_1.jpg", spot:"71% 56%",
  poem:"Old Mother Hubbard went to the cupboard,\nto give the poor dog a bone", by:"Nursery rhyme" },

{ name:"Little Captain", about:"Sailor boy and teddy in beads and wire", price:900, photo:"p-p10_0.jpg", spot:"61% 57%",
  poem:"My bed is like a little boat;\nNurse helps me in when I embark", by:"Robert Louis Stevenson" },

{ name:"Theo", about:"French bulldog on velvet, gold wire, sequin hat", price:900, photo:"p-p10_1.jpg", spot:"71% 64%",
  poem:"’Twas the night before Christmas, when all through the house\nnot a creature was stirring, not even a mouse", by:"Clement Clarke Moore" },

{ name:"Musafir", about:"Vintage car in beads, sequins and crystals", price:900, photo:"p-p10_2.jpg", spot:"51% 63%",
  poem:"Chalta hoon thodi door har ik tez-rau ke saath,\npehchaanta nahin hoon abhi raahbar ko main", by:"Ghalib", tr:"I walk a little way with every swift traveller; I do not yet know my guide" },

{ name:"Phulwari", about:"White horse, silver wire, sequin flowers", price:1200, photo:"p-p04_1.jpg", spot:"31% 20%",
  poem:"Ride a cock-horse to Banbury Cross,\nto see a fine lady upon a white horse", by:"Nursery rhyme" },

{ name:"Madhukar", about:"Bee in gold and copper wire, amber stone", price:1200, photo:"p-p05_2.jpg", spot:"52% 64%",
  poem:"Sakal ban phool rahi sarson", by:"Amir Khusrau", tr:"All the fields are in bloom with mustard" },

{ name:"Bul aur Bulbul", about:"Two birds on satin, sequin blossoms, beaded branches", price:1200, photo:"p-p05_1.jpg", spot:"70% 62%",
  poem:"Bulbul ke kaarobaar pe hain khanda-ha-e-gul,\nkehte hain jis ko ishq, khalal hai dimaagh ka", by:"Ghalib", tr:"The roses laugh at the nightingale’s trade: what they call love is a flaw of the mind" },

{ name:"Santa’s Jooti", about:"Christmas stocking on red velvet, gold wire", price:1200, photo:"p-p06_0.jpg", spot:"58% 66%",
  poem:"Silent night, holy night,\nall is calm, all is bright", by:"Carol, 1818" },

{ name:"Lambu", about:"Dachshund on velvet, gold wire", price:1200, photo:"p-p08_0.jpg", spot:"57% 33%",
  poem:"I am his Highness’ dog at Kew;\npray tell me, sir, whose dog are you?", by:"Alexander Pope" },

{ name:"Hansa", about:"Swan in gold, sequins and gold wire", price:1200, photo:"p-p11_2.jpg", spot:"48% 55%",
  poem:"Ud jaayega hans akela,\njag darshan ka mela", by:"Kabir", tr:"The swan will fly off alone; the world is a fair to look upon" },

{ name:"Taxi Tara", about:"City taxi in seed beads", price:1200, photo:"p-p12_0.jpg", spot:"13% 25%",
  poem:"Afoot and light-hearted I take to the open road,\nhealthy, free, the world before me", by:"Walt Whitman" },

{ name:"Panna", about:"Horse in emerald sequins", price:1200, photo:"p-p12_1.jpg", spot:"25% 37%",
  poem:"When I bestride him, I soar, I am a hawk:\nhe trots the air; the earth sings when he touches it", by:"Shakespeare, Henry V" },

{ name:"Rakhsh", about:"Rocking horse in copper and red wire", price:1200, photo:"p-p12_1.jpg", spot:"62% 70%",
  poem:"I had a little hobby horse,\nand it was dapple grey", by:"Nursery rhyme" },

{ name:"Haveli", about:"House in seed and bugle beads", price:1200, photo:"p-p09_0.jpg", spot:"54% 30%",
  poem:"Mid pleasures and palaces though we may roam,\nbe it ever so humble, there’s no place like home", by:"John Howard Payne" }
];
