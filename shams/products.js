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
{ name:"Chinar", about:"Chinar leaf in red bugle beads", price:870, photo:"p-p07_0.jpg", spot:"53% 62%",
  poem:"Patta patta, boota boota, haal hamaara jaane hai,\njaane na jaane gul hi na jaane, baagh to saara jaane hai", by:"Mir Taqi Mir", tr:"Every leaf, every bud knows how I am; the flower alone may not know, but the whole garden knows" },

{ name:"Sabz", about:"Chinar leaf in green bugle beads", price:870, photo:"",
  poem:"The poetry of earth is never dead", by:"John Keats" },

{ name:"Varq", about:"Chinar leaf in silver bugle beads", price:870, photo:"",
  poem:"That time of year thou mayst in me behold\nwhen yellow leaves, or none, or few, do hang", by:"Shakespeare, Sonnet 73" },

{ name:"Mithai Jodi", about:"Candy canes in red, white and green beads", price:870, photo:"p-p11_0.jpg", spot:"81% 60%",
  poem:"Love came down at Christmas,\nLove all lovely, Love Divine", by:"Christina Rossetti" },

{ name:"Bubbly", about:"“Cheers” bottle in silver sequins and beads", price:870, photo:"p-p11_1.jpg", spot:"62% 43%",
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
  poem:"Mid pleasures and palaces though we may roam,\nbe it ever so humble, there’s no place like home", by:"John Howard Payne" },

// New for 2027 (added 30 Dec 2026 on the preview branch; cut-outs from the product stickers, no In use photos yet)
{ name:"Gharonda", about:"Beaded canal house with a gabled roof, pearl-white walls, black windows, copper-gold outline", price:1200, photo:"u-gharonda.jpg",
  poem:"उग रहा है दर-ओ-दीवार से सब्ज़ा ‘ग़ालिब’\nहम बयाबाँ में हैं और घर में बहार आई है", tr:"Grass springs from the door and walls, Ghalib: we are out in the wilderness, and spring has come home.", by:"Ghalib" },

{ name:"Deodar", about:"Christmas tree in red velvet with gold zari scrolls, pearls and a green bullion pot", price:1200, photo:"u-deodar.jpg",
  poem:"I heard the bells on Christmas Day\ntheir old, familiar carols play.", by:"Henry Wadsworth Longfellow" },

{ name:"Nazar", about:"Round evil eye in blue, white and aqua sequins, green stone centre, silver edge", price:870, photo:"u-nazar.jpg",
  poem:"बुरा जो देखन मैं चला,\nबुरा न मिलिया कोय।\nजो दिल खोजा आपना,\nमुझसा बुरा न कोय॥", tr:"I went looking for the wicked and found no one; when I searched my own heart, none was worse than me.", by:"Kabir" },

{ name:"Lehar", about:"Seahorse in pearls and silver beads with pink sequins", price:900, photo:"u-lehar.jpg",
  poem:"Break, break, break,\non thy cold gray stones, O Sea!", by:"Alfred, Lord Tennyson" },

{ name:"Topiwala", about:"Dachshund in black velvet wearing a red sequin Santa hat, gold zari outline", price:900, photo:"u-topiwala.jpg",
  poem:"We wish you a merry Christmas\nand a happy New Year.", by:"Traditional Carol" },

{ name:"Jaam", about:"Wine glass in silver bugle beads, filled with red sequins", price:900, photo:"u-jaam.jpg",
  poem:"‘ग़ालिब’ छुटी शराब पर\nअब भी कभी कभी\nपीता हूँ रोज़-ए-अब्र ओ\nशब-ए-माहताब में", tr:"Ghalib, I have given up wine, yet now and then I drink, on a cloudy day or a moonlit night.", by:"Ghalib" },

{ name:"Chetak", about:"Rocking horse in sequins and beads with red and green stones and a jewelled saddle", price:1500, photo:"u-chetak.jpg",
  poem:"Whenever the moon and stars are set,\nwhenever the wind is high,\nall night long in the dark and wet,\na man goes riding by.", by:"Robert Louis Stevenson" },

{ name:"Shab", about:"Black beaded pouch with a silver snake chain", price:1600, photo:"u-shab.jpg",
  poem:"शाम से कुछ बुझा सा\nरहता हूँ\nदिल हुआ है\nचराग़ मुफ़लिस का", tr:"Since evening I have stayed half-dimmed: my heart, a poor man’s lamp.", by:"Mir Taqi Mir" },

{ name:"Mehrab", about:"White beaded pouch, arches within arches, snake chain", price:1600, photo:"u-mehrab.jpg",
  poem:"दिल ही तो है न संग-ओ-ख़िश्त,\nदर्द से भर न आए क्यूँ\nरोएँगे हम हज़ार बार,\nकोई हमें सताए क्यूँ", tr:"It is a heart, after all, not stone and brick: why should it not fill with pain?", by:"Ghalib" },

{ name:"Dhoop-Chhaon", about:"Ivory beaded pouch speckled in gold, chain handle", price:1600, photo:"u-dhoop-chhaon.jpg",
  poem:"धूप में निकलो\nघटाओं में नहा कर देखो\nज़िंदगी क्या है\nकिताबों को हटा कर देखो", tr:"Step out into the sun, bathe in the clouds; put the books away and see what life is.", by:"Nida Fazli" },

{ name:"Mehfil", about:"Black envelope clutch, gold beadwork, pink thread flowers and crystals", price:4500, photo:"u-mehfil.jpg",
  poem:"सितारों से आगे\nजहाँ और भी हैं\nअभी इश्क़ के इम्तिहाँ\nऔर भी हैं", tr:"There are worlds beyond the stars; love has more trials yet to come.", by:"Iqbal" },

{ name:"Basant", about:"Peach beaded clutch with magenta, orange and teal flowers", price:2500, photo:"u-basant.jpg",
  poem:"And then my heart with pleasure fills,\nand dances with the daffodils.", by:"William Wordsworth" }
];
