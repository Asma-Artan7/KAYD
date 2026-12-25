// Qoraalka buugaagta iyo sameeyaha PDF-ka
const BOOKS = {
'The Silent Orbit': [
['The Signal', 'Nadia had listened to the station radio for two hundred nights and heard nothing but static. On the next night, a slow knock came through: three beats, a pause, three beats. No ship was due for a year. She wrote the time in her log, checked the antenna twice, and did not wake the others until she was sure.'],
['The Argument', 'Captain Reyes wanted to answer at once. The engineer, Tomas, wanted to stay silent, because a voice in empty space might not be friendly. Nadia said they could not decide what the sound meant before they knew where it came from. They agreed to listen for three more orbits and map its direction.'],
['The Return', 'The knock came from an old weather probe, launched before any of them were born and still calling home. Its battery was almost gone. Nadia sent a short reply so that its long work would be received by someone. Then the channel went quiet, and this time the quiet did not feel empty.']],
'Atlas of Stars': [
['Looking Up', 'A star is a ball of hot gas that makes its own light by joining small atoms into larger ones. Our Sun is a star. It looks bigger and brighter than the others only because it is close. Light from the Sun reaches Earth in about eight minutes, while light from the next nearest star takes more than four years.'],
['Colour and Heat', 'The colour of a star tells us how hot its surface is. Red stars are cooler, yellow stars such as the Sun are in the middle, and blue-white stars are the hottest. On a clear night you can see this for yourself by comparing reddish Betelgeuse with bluish Rigel in the constellation Orion.'],
['Finding Your Way', 'Travellers have long used the sky as a map. In the northern sky, Polaris stays almost directly above the North Pole, so it shows which way is north. Find the Big Dipper, follow the two stars at the edge of its bowl, and they will lead your eye to Polaris.']],
'Empires of Salt': [
['White Gold', 'Before refrigerators, salt kept meat and fish from spoiling. People also need it to live. A thing that everyone needs and that is found in only some places becomes valuable, and those who control it gain power. Roads, markets and whole towns grew up around salt.'],
['The Caravans', 'In West Africa, camel caravans carried slabs of salt from mines in the Sahara south to trading cities, where it was exchanged for gold and grain. The journey took weeks. Guides read the dunes and the stars, and a wrong turn could cost the whole caravan.'],
['Taxes and Change', 'Many governments taxed salt because nobody could do without it. Such taxes were often hated. In 1930, Gandhi led a long march to the sea in India to make salt in protest against British law. A common grain had become a symbol of freedom.']],
'Clean Systems': [
['Small Parts', 'A good system is made of parts that each do one job. When a part has one job, you can name it clearly, test it alone and replace it without fear. If you need the word and to describe what a function does, it is probably two functions.'],
['Names Matter', 'Code is read many more times than it is written. A name such as daysUntilDue explains itself, while a name such as d makes the reader guess. Spend a minute choosing names and you save hours later.'],
['Change Safely', 'Make one small change, run the tests, and save your work. If something breaks, you know where to look. Large changes hide their mistakes. Small steps feel slow, but they usually get you to the finish sooner.']],
'Verses of the Horn': [
['Words That Travel', 'Among Somali people, poetry has long been a way to carry news, settle quarrels and praise what is loved. A good poem was remembered and recited far from the place where it was made. The reciter took care to keep the words of the poet and to name them.'],
['The Sound', 'Somali verse follows strict patterns. One of the best known is alliteration: the lines of a poem repeat the same opening sound from start to finish. The listener hears the thread and waits for it, and the poet shows skill by never dropping it.'],
['Forms', 'There are many forms. The gabay is long and serious, often used for weighty matters. The buraambur is a form composed by women, performed at gatherings and celebrations. Work songs keep time while people water camels, weave mats or grind grain.']],
'The Examined Day': [
['A Pause', 'Socrates is reported to have said that a life without examination is not worth living. You need not study for years to begin. At the end of a day, ask what you did, why you did it, and whether you would choose it again.'],
['What Is Yours', 'The Stoic thinkers separated what we control from what we do not. The weather, the past and other people are largely outside our control. Our choices and our effort are closer to hand. Worry shrinks when attention moves to the second group.'],
['Kindness', 'Examining a day is not the same as punishing yourself for it. Notice one thing you did well and one thing to try differently tomorrow. Speak to yourself as you would speak to a friend who is learning.']],
'Night Library': [
['The Key', 'The old librarian gave Sami the key on his last day. Lock up at eight, she said, and if you hear pages turning after that, do not be rude about it. Sami laughed. At five past eight, in the dark history aisle, someone turned a page.'],
['The Visitor', 'He found a girl with a torch, reading on the floor. Her home was crowded and loud, she explained, and this was the only quiet she knew. She slipped in through a back window that never closed. She had not damaged anything. Every book was back in its place.'],
['New Hours', 'Sami could have called someone to fix the window. Instead he wrote to the town council and asked to keep one room open until ten. It took four letters. On the first late evening, the girl came through the front door, and eleven other people came with her.']],
'Quantum Gardens': [
['Very Small Things', 'Quantum physics describes nature at the scale of atoms and smaller. There, energy comes in separate packets called quanta. Electrons in an atom can have only certain energies, a little like standing on the steps of a stair and never between them.'],
['Light in a Leaf', 'A garden runs on light. When a leaf absorbs a packet of light, called a photon, its energy lifts an electron. The plant passes that energy along and uses it to make sugar from water and carbon dioxide, releasing oxygen.'],
['Chance', 'At this scale we can often predict only the chance of each result, not the single outcome. This is not careless measuring. It is part of how the theory describes nature, and its predictions have been tested with great precision.']],
'Trade Winds': [
['Steady Air', 'The trade winds blow from east to west in the tropics, towards the equator. Their steadiness made them a road for sailing ships. A captain who knew where to find them could plan a voyage across a whole ocean.'],
['The Monsoon', 'In the Indian Ocean the monsoon winds change direction with the season. Sailors from East Africa, Arabia and India used one season to travel out and another to return. While waiting for the wind, they lived in foreign ports, married, traded and shared languages.'],
['What Was Carried', 'Ships carried cloth, spices, timber and frankincense, and with them ideas, stories and faith. Many coastal cities of the Horn and East Africa grew from this meeting of people who arrived on the wind.']],
'JavaScript Deeply': [
['Values', 'JavaScript has simple values such as numbers, strings and booleans, and objects that group values together. Use const for a name that will not be reassigned and let for one that will. Example: const price = 5; let total = price * 2;'],
['Functions', 'A function is a reusable set of steps. Example: const greet = name => "Hello " + name; Calling greet("Asma") returns Hello Asma. Functions can be passed to other functions, which is how map, filter and forEach work.'],
['Waiting', 'Some work takes time, such as asking a server for data. A promise stands for a result that will arrive later. With async and await you can write: const res = await fetch(url); Wrap it in try and catch so that errors are handled.']],
'Desert Rain': [
['Waiting', 'For months the land held its breath. The wells sank, the goats stood in thin shade, and the old people watched the far edge of the sky. Ayaan was seven and did not remember rain. Her grandmother told her she would know it by its smell before she saw it.'],
['The Smell', 'It came one afternoon, sharp and sweet, rising from the dust. Then drops as large as coins struck the roof. People ran out with every pot and basin they owned. Her grandmother did not run. She stood with her face raised and let the water find every line in it.'],
['After', 'Within days the ground that had looked dead was green. Ayaan asked where the grass had been. It was here, her grandmother said, waiting as we waited. Keep some water, and keep some hope, because the dry season will come again and so will this.']],
'On Reading Slowly': [
['One Page', 'Reading quickly is useful for messages and news. Some writing asks for another pace. Read one page, close the book and say in your own words what it said. If you cannot, the page deserves a second visit.'],
['With a Pencil', 'Mark a sentence that surprises you. Write a question in the margin of your own copy, or in a notebook if the book is borrowed. A reader who asks questions is in conversation with the writer rather than only watching.'],
['Enough', 'You do not need to finish many books to be a reader. Ten pages a day, read with care, adds up to several books a year. Choose what you want to remember, and give it time.']]
};
const wrap = (text, n) => text.split(' ').reduce((l, w) => { if ((l[l.length - 1] + ' ' + w).trim().length > n) l.push(w); else l[l.length - 1] = (l[l.length - 1] + ' ' + w).trim(); return l; }, ['']);

function makePdf(title, author = '') {
  const clean = s => s.replace(/[^\x20-\x7e]/g, '').replace(/[()\\]/g, '\\$&');
  const line = (t, size, y, font = 'F1') => `BT /${font} ${size} Tf 72 ${y} Td (${clean(t)}) Tj ET\n`;
  const pages = [line(title, 30, 520, 'F2') + line(author, 16, 484) + line('KAYD Press', 12, 90)];
  (BOOKS[title] || []).forEach(([head, body], i) => pages.push(
    line(`Chapter ${i + 1}: ${head}`, 18, 720, 'F2') + wrap(body, 68).map((l, k) => line(l, 13, 680 - k * 21)).join('') + line(String(i + 2), 10, 50)));
  const obj = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Kids[${pages.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}]/Count ${pages.length}>>`,
    '<</Type/Font/Subtype/Type1/BaseFont/Times-Roman>>', '<</Type/Font/Subtype/Type1/BaseFont/Times-Bold>>'];
  pages.forEach((s, i) => obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents ${6 + i * 2} 0 R/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>>>`, `<</Length ${s.length}>>\nstream\n${s}endstream`));
  let out = '%PDF-1.4\n'; const off = [];
  obj.forEach((x, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${x}\nendobj\n`; });
  const xr = out.length;
  return out + `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n` + off.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${obj.length + 1}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
}
module.exports = { BOOKS, makePdf };
