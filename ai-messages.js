/**
 * AI Message Generator
 * Generates realistic Indonesian casual conversation messages
 */

const starters = [
  "Eh lu lagi ngapain?", "Bro, gue bosen banget nih", "Woi ada kabar baru ga?",
  "Halo, lg sibuk ga?", "Ngab, udah makan belum?", "Bro gue mau cerita nih",
  "Eh tau ga sih", "Lg dimana lu?", "Weekend ini ada plan ga?",
  "Anjir baru bangun gue", "Eh gue baru nemu video lucu", "Btw kemarin gue ketemu si X",
  "Udah liat berita hari ini?", "Gila sih cuaca hari ini", "Lu masih kerja?",
];

const replies = [
  "Wkwkwk serius?", "Ah masa sih", "Beneran lu?", "Gue juga sama",
  "Iya gue tau", "Terus gimana dong?", "Hmm oke oke", "Gue setuju sih",
  "Wah keren tuh", "Sabar aja bro", "Gapapa santai aja", "Emang gitu sih",
  "Lu lebay deh", "Hahaha ngakak", "Yaudah lah ya", "Iya juga sih bener",
  "Gue kira cuma gue doang", "Ntar gue pikirin dulu", "Ok noted", "Mantap jiwa",
];

const followUps = [
  "Terus terus?", "Lanjut dong ceritanya", "Emang kenapa?", "Serius nih gue tanya",
  "Hmm gitu ya", "Oke gue paham", "Terus lu gimana?", "Wah parah sih itu",
  "Gue baru tau anjir", "Iya sih bener juga", "Lu mau ga kalo gue ajak?",
  "Kapan tuh?", "Dimana emangnya?", "Siapa yang bilang?", "Yakin lu?",
];

const topics = [
  "Eh gue lagi nyoba kopi baru, enak bgt", "Kemarin nonton film baru di Netflix",
  "Gue pengen liburan tapi duit tipis", "Laptop gue lemot banget akhir-akhir ini",
  "Lu pernah coba makan di tempat baru deket situ?", "Gue lagi dengerin playlist baru nih",
  "Tadi pagi macet parah anjir", "Gue mau ganti hp nih, ada rekomendasi?",
  "Kemarin internet gue mati seharian", "Lu udah update app belum? Katanya ada bug",
  "Gue lagi belajar masak nih wkwk", "Weekend kemarin gue hiking seru banget",
  "Eh ada promo di shopee tuh", "Gue baru adopt kucing baru", "Kantor gue lagi hectic banget",
];

const closers = [
  "Yaudah ntar lanjut ya", "Oke deh gue mau lanjut kerja", "Chat lagi ntar malem ya",
  "Gue tidur dulu ya ngantuk", "Ok bro, catch up later", "Udah dulu ya, ada meeting",
  "Ntar gue kabarin lagi", "See you bro", "Bye, jangan lupa makan", "Oke sampe sini dulu",
];

const emojis = ["😂", "🤣", "😅", "👍", "🔥", "💀", "😭", "🙏", "✌️", "😎", "🤙", "😤", "🥲", ""];

function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function maybeAddEmoji(text) {
  return Math.random() < 0.3 ? text + " " + pickRandom(emojis) : text;
}

function maybeTypo(text) {
  return Math.random() < 0.1 ? text.toLowerCase() : text;
}

function generateMessage(context, sender) {
  let message;
  if (context.length === 0) {
    message = pickRandom(starters);
  } else if (context.length > 15 && Math.random() < 0.2) {
    message = pickRandom(closers);
  } else if (Math.random() < 0.15) {
    message = pickRandom(topics);
  } else if (Math.random() < 0.4) {
    message = pickRandom(followUps);
  } else {
    message = pickRandom(replies);
  }
  return maybeAddEmoji(maybeTypo(message));
}

module.exports = { generateMessage };
