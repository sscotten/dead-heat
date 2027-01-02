const familyPatterns=[
 ['#a95930','#e89c4b','....aa...aa..../...abba.abba.../...abba.abba.../....aa...aa..../.aa.........aa./abba..aaa..abba/abba.abbba.abba/.aa.abbbbba.aa./...abbbbbbba.../..abbbbbbbbba../..abbbbbbbbba../..aaaaabaaaaa../...aaa...aaa...'],
 ['#287cae','#7cceec','..........aaaa./........aabbba./......aabbbbaa./.....abbbbbaaa./....abbbbabaab./...aabbbaabba../...abbbaaaaa.../..aabbabbba..../..abbaabba...../..abaabaa....../..aabaa......../..aaa........../.aa............/aa.............'],
 ['#18725e','#7cc863','....aa...aa..../....a.aaa.a..../..aa.abbb.aa.../..a.aababaa.a../...aabbbbbaa.../.....abbba...../...aaabbbaaa.../..a..abbba..a../..aa..aba..aa../......aba....../......aba....../.......aba..a../........aaaa...'],
 ['#2e63ac','#5fb9ed','.....aa......../.....abaa....../...aaabbbaa...a/..abbbbbbbba.aa/.abaabbbbbbaaaa./abbbbbbbbaabbaa/abbbbbbbbaabbaa/.abbbbbbbbbaaaa/..aabbbbbba.aa./....aaaaaa...a./.....aba......./.....aa........'],
 ['#75489c','#d995e5','....a.....a..../.....a...a...../......aaa....../.aa..aabaa.aa../abbaa.aaa.aabba/..aaabbbbbaaa../....abbbbba..../.aaaabbbbbaaaa./....abbbbba..../..aaabbbbbaaa../aa...abbba...aa/.....aaaaa.....']
];
const familyPixels=([dark,light,pattern])=>pattern.split('/').map((line,y)=>[...line].map((v,x)=>
 v==='.'?'':'<rect x="'+x+'" y="'+(y+1)+'" width="1" height="1" fill="'+(v==='a'?dark:light)+'"/>'
).join('')).join('');
const familyArt=familyPatterns.map(familyPixels);
const carryFamilies=familyPatterns.map(([,,pattern])=>familyPixels(['#b873e9','#f2ceff',pattern]));
const routePixels={"Bones":"<path fill=\"#211c36\" d=\"M2 3h3v1h-3ZM7 3h1v1h-1ZM1 4h1v1h-1ZM5 4h1v1h-1ZM7 4h2v1h-2ZM10 4h1v1h-1ZM14 4h2v1h-2ZM0 5h1v1h-1ZM5 5h1v1h-1ZM7 5h1v1h-1ZM10 5h2v1h-2ZM13 5h1v1h-1ZM15 5h1v1h-1ZM0 6h1v1h-1ZM2 6h2v1h-2ZM5 6h1v1h-1ZM7 6h1v1h-1ZM10 6h1v1h-1ZM13 6h1v1h-1ZM15 6h1v1h-1ZM0 7h1v1h-1ZM2 7h2v1h-2ZM5 7h10v1h-10ZM0 8h1v1h-1ZM5 8h1v1h-1ZM7 8h1v1h-1ZM10 8h1v1h-1ZM13 8h1v1h-1ZM15 8h1v1h-1ZM1 9h3v1h-3ZM5 9h1v1h-1ZM7 9h1v1h-1ZM10 9h2v1h-2ZM13 9h1v1h-1ZM15 9h1v1h-1ZM2 10h1v1h-1ZM4 10h2v1h-2ZM7 10h2v1h-2ZM10 10h1v1h-1ZM14 10h2v1h-2ZM2 11h2v1h-2ZM7 11h1v1h-1Z\"/><path fill=\"#fff9e7\" d=\"M2 4h2v1h-2ZM1 5h4v1h-4ZM14 5h1v1h-1ZM1 6h1v1h-1ZM4 6h1v1h-1ZM14 6h1v1h-1ZM1 7h1v1h-1ZM4 7h1v1h-1ZM1 8h4v1h-4ZM14 8h1v1h-1ZM14 9h1v1h-1ZM3 10h1v1h-1Z\"/><path fill=\"#a2bad3\" d=\"M4 4h1v1h-1ZM8 5h1v1h-1ZM4 9h1v1h-1ZM8 9h1v1h-1Z\"/>","Panther":"<path fill=\"#141329\" d=\"M2 0h3v1h-3ZM11 0h3v1h-3ZM1 1h1v1h-1ZM5 1h6v1h-6ZM14 1h1v1h-1ZM0 2h1v1h-1ZM5 2h6v1h-6ZM15 2h1v1h-1ZM0 3h1v1h-1ZM3 3h2v1h-2ZM11 3h2v1h-2ZM15 3h1v1h-1ZM0 4h1v1h-1ZM2 4h2v1h-2ZM12 4h2v1h-2ZM15 4h1v1h-1ZM1 5h2v1h-2ZM5 5h6v1h-6ZM13 5h2v1h-2ZM1 6h1v1h-1ZM3 6h3v1h-3ZM10 6h3v1h-3ZM14 6h1v1h-1ZM1 7h2v1h-2ZM5 7h2v1h-2ZM9 7h2v1h-2ZM13 7h2v1h-2ZM1 8h1v1h-1ZM3 8h1v1h-1ZM7 8h2v1h-2ZM12 8h1v1h-1ZM14 8h1v1h-1ZM0 9h1v1h-1ZM3 9h4v1h-4ZM9 9h4v1h-4ZM15 9h1v1h-1ZM0 10h1v1h-1ZM6 10h4v1h-4ZM15 10h1v1h-1ZM1 11h1v1h-1ZM6 11h1v1h-1ZM9 11h1v1h-1ZM14 11h1v1h-1ZM2 12h2v1h-2ZM6 12h4v1h-4ZM12 12h2v1h-2ZM3 13h2v1h-2ZM6 13h1v1h-1ZM9 13h1v1h-1ZM11 13h2v1h-2ZM4 14h1v1h-1ZM6 14h4v1h-4ZM11 14h1v1h-1ZM5 15h6v1h-6Z\"/><path fill=\"#7777b0\" d=\"M2 1h1v1h-1ZM13 1h1v1h-1ZM7 3h2v1h-2ZM4 11h1v1h-1ZM11 11h1v1h-1Z\"/><path fill=\"#504c7c\" d=\"M3 1h2v1h-2ZM11 1h2v1h-2ZM1 2h1v1h-1ZM14 2h1v1h-1ZM5 3h2v1h-2ZM9 3h2v1h-2ZM4 4h1v1h-1ZM11 4h1v1h-1ZM2 6h1v1h-1ZM13 6h1v1h-1ZM7 9h2v1h-2ZM2 10h3v1h-3ZM11 10h3v1h-3ZM5 11h1v1h-1ZM10 11h1v1h-1Z\"/><path fill=\"#bf658b\" d=\"M2 2h2v1h-2ZM12 2h2v1h-2ZM2 3h1v1h-1ZM13 3h1v1h-1ZM7 11h2v1h-2Z\"/><path fill=\"#2b274b\" d=\"M4 2h1v1h-1ZM11 2h1v1h-1ZM1 3h1v1h-1ZM14 3h1v1h-1ZM1 4h1v1h-1ZM5 4h6v1h-6ZM14 4h1v1h-1ZM3 5h2v1h-2ZM11 5h2v1h-2ZM6 6h4v1h-4ZM7 7h2v1h-2ZM2 8h1v1h-1ZM13 8h1v1h-1ZM1 9h2v1h-2ZM13 9h2v1h-2ZM1 10h1v1h-1ZM5 10h1v1h-1ZM10 10h1v1h-1ZM14 10h1v1h-1ZM5 14h1v1h-1ZM10 14h1v1h-1Z\"/><path fill=\"#fff466\" d=\"M3 7h2v1h-2ZM11 7h2v1h-2ZM4 8h1v1h-1ZM6 8h1v1h-1ZM9 8h1v1h-1ZM11 8h1v1h-1Z\"/><path fill=\"#ffae1b\" d=\"M5 8h1v1h-1ZM10 8h1v1h-1Z\"/><path fill=\"#9394b1\" d=\"M2 11h2v1h-2ZM12 11h2v1h-2Z\"/><path fill=\"#ffffe5\" d=\"M4 12h2v1h-2ZM10 12h2v1h-2ZM5 13h1v1h-1ZM10 13h1v1h-1Z\"/><path fill=\"#e34460\" d=\"M7 13h2v1h-2Z\"/>","Raptor":"<path fill=\"#181935\" d=\"M3 0h2v1h-2ZM7 0h1v1h-1ZM2 1h1v1h-1ZM5 1h2v1h-2ZM8 1h2v1h-2ZM1 2h2v1h-2ZM10 2h3v1h-3ZM0 3h1v1h-1ZM13 3h2v1h-2ZM1 4h2v1h-2ZM4 4h3v1h-3ZM13 4h1v1h-1ZM15 4h1v1h-1ZM2 5h1v1h-1ZM4 5h1v1h-1ZM7 5h1v1h-1ZM15 5h1v1h-1ZM1 6h1v1h-1ZM4 6h1v1h-1ZM6 6h1v1h-1ZM15 6h1v1h-1ZM1 7h1v1h-1ZM3 7h3v1h-3ZM9 7h1v1h-1ZM11 7h1v1h-1ZM13 7h1v1h-1ZM15 7h1v1h-1ZM0 8h1v1h-1ZM5 8h2v1h-2ZM9 8h6v1h-6ZM0 9h2v1h-2ZM5 9h1v1h-1ZM10 9h1v1h-1ZM1 10h1v1h-1ZM4 10h1v1h-1ZM6 10h2v1h-2ZM10 10h4v1h-4ZM0 11h1v1h-1ZM7 11h1v1h-1ZM9 11h1v1h-1ZM13 11h1v1h-1ZM0 12h1v1h-1ZM12 12h1v1h-1ZM0 13h1v1h-1ZM7 13h5v1h-5ZM0 14h1v1h-1ZM6 14h1v1h-1ZM1 15h5v1h-5Z\"/><path fill=\"#43c1ca\" d=\"M3 1h2v1h-2ZM7 2h3v1h-3ZM2 3h1v1h-1ZM6 3h2v1h-2ZM12 3h1v1h-1ZM7 4h6v1h-6ZM14 4h1v1h-1ZM8 5h7v1h-7ZM6 7h1v1h-1ZM3 8h1v1h-1ZM3 10h1v1h-1ZM3 11h2v1h-2ZM2 12h1v1h-1ZM6 12h1v1h-1ZM4 13h1v1h-1Z\"/><path fill=\"#1778af\" d=\"M7 1h1v1h-1ZM3 2h1v1h-1ZM3 3h3v1h-3ZM7 6h4v1h-4ZM13 6h2v1h-2ZM2 7h1v1h-1ZM2 8h1v1h-1ZM2 9h2v1h-2ZM1 11h2v1h-2ZM5 11h1v1h-1ZM1 12h1v1h-1ZM3 12h3v1h-3ZM1 13h2v1h-2ZM3 14h2v1h-2Z\"/><path fill=\"#8aefe1\" d=\"M4 2h3v1h-3ZM8 3h4v1h-4Z\"/><path fill=\"#1b4568\" d=\"M1 3h1v1h-1ZM3 4h1v1h-1ZM2 6h1v1h-1ZM11 6h2v1h-2ZM1 8h1v1h-1ZM2 10h1v1h-1ZM3 13h1v1h-1ZM1 14h2v1h-2Z\"/><path fill=\"#ffbd32\" d=\"M3 5h1v1h-1ZM5 5h2v1h-2ZM3 6h1v1h-1ZM5 6h1v1h-1Z\"/><path fill=\"#fff4c5\" d=\"M7 7h2v1h-2ZM10 7h1v1h-1ZM12 7h1v1h-1ZM14 7h1v1h-1ZM4 8h1v1h-1ZM4 9h1v1h-1ZM5 10h1v1h-1ZM6 11h1v1h-1ZM8 11h1v1h-1ZM10 11h3v1h-3ZM7 12h5v1h-5ZM5 13h2v1h-2ZM5 14h1v1h-1Z\"/><path fill=\"#e94751\" d=\"M7 8h2v1h-2ZM6 9h1v1h-1ZM9 9h1v1h-1ZM8 10h2v1h-2Z\"/><path fill=\"#ff9794\" d=\"M7 9h2v1h-2Z\"/>","Roll":"<path fill=\"#1c1932\" d=\"M3 2h1v1h-1ZM4 2h1v1h-1ZM5 2h1v1h-1ZM6 2h1v1h-1ZM7 2h1v1h-1ZM8 2h1v1h-1ZM9 2h1v1h-1ZM10 2h1v1h-1ZM11 2h1v1h-1ZM2 3h1v1h-1ZM12 3h1v1h-1ZM1 4h1v1h-1ZM6 4h1v1h-1ZM7 4h1v1h-1ZM8 4h1v1h-1ZM13 4h1v1h-1ZM1 5h1v1h-1ZM13 5h1v1h-1ZM2 6h1v1h-1ZM12 6h1v1h-1ZM2 7h1v1h-1ZM12 7h1v1h-1ZM2 8h1v1h-1ZM12 8h1v1h-1ZM2 9h1v1h-1ZM12 9h1v1h-1ZM2 10h1v1h-1ZM12 10h1v1h-1ZM13 10h1v1h-1ZM2 11h1v1h-1ZM14 11h1v1h-1ZM2 12h1v1h-1ZM7 12h1v1h-1ZM14 12h1v1h-1ZM3 13h1v1h-1ZM4 13h1v1h-1ZM5 13h1v1h-1ZM6 13h1v1h-1ZM8 13h1v1h-1ZM9 13h1v1h-1ZM10 13h1v1h-1ZM11 13h1v1h-1ZM12 13h1v1h-1ZM13 13h1v1h-1Z\"/><path fill=\"#fff8e4\" d=\"M3 3h1v1h-1ZM4 3h1v1h-1ZM5 3h1v1h-1ZM6 3h1v1h-1ZM7 3h1v1h-1ZM8 3h1v1h-1ZM9 3h1v1h-1ZM10 3h1v1h-1ZM11 3h1v1h-1ZM2 4h1v1h-1ZM3 4h1v1h-1ZM4 4h1v1h-1ZM10 4h1v1h-1ZM11 4h1v1h-1ZM12 4h1v1h-1ZM2 5h1v1h-1ZM3 5h1v1h-1ZM4 5h1v1h-1ZM5 5h1v1h-1ZM8 5h1v1h-1ZM9 5h1v1h-1ZM10 5h1v1h-1ZM11 5h1v1h-1ZM12 5h1v1h-1ZM3 7h1v1h-1ZM4 7h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM9 7h1v1h-1ZM10 7h1v1h-1ZM3 8h1v1h-1ZM5 8h1v1h-1ZM7 8h1v1h-1ZM9 8h1v1h-1ZM10 8h1v1h-1ZM3 9h1v1h-1ZM4 9h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM10 9h1v1h-1ZM3 10h1v1h-1ZM4 10h1v1h-1ZM5 10h1v1h-1ZM6 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM9 10h1v1h-1ZM10 10h1v1h-1ZM3 11h1v1h-1ZM4 11h1v1h-1ZM6 11h1v1h-1ZM7 11h1v1h-1ZM9 11h1v1h-1ZM10 11h1v1h-1ZM11 11h1v1h-1ZM12 11h1v1h-1ZM13 11h1v1h-1Z\"/><path fill=\"#c1d4e7\" d=\"M5 4h1v1h-1ZM9 4h1v1h-1ZM6 5h1v1h-1ZM7 5h1v1h-1ZM3 6h1v1h-1ZM4 6h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM8 6h1v1h-1ZM9 6h1v1h-1ZM10 6h1v1h-1ZM11 6h1v1h-1ZM11 7h1v1h-1ZM4 8h1v1h-1ZM6 8h1v1h-1ZM8 8h1v1h-1ZM11 8h1v1h-1ZM11 9h1v1h-1ZM11 10h1v1h-1ZM5 11h1v1h-1ZM8 11h1v1h-1ZM3 12h1v1h-1ZM4 12h1v1h-1ZM5 12h1v1h-1ZM6 12h1v1h-1ZM8 12h1v1h-1ZM9 12h1v1h-1ZM10 12h1v1h-1ZM11 12h1v1h-1ZM12 12h1v1h-1ZM13 12h1v1h-1Z\"/>","Rock":"<path fill=\"#1c1932\" d=\"M6 3h1v1h-1ZM7 3h1v1h-1ZM8 3h1v1h-1ZM9 3h1v1h-1ZM4 4h1v1h-1ZM5 4h1v1h-1ZM10 4h1v1h-1ZM3 5h1v1h-1ZM11 5h1v1h-1ZM2 6h1v1h-1ZM12 6h1v1h-1ZM2 7h1v1h-1ZM12 7h1v1h-1ZM1 8h1v1h-1ZM5 8h1v1h-1ZM10 8h1v1h-1ZM13 8h1v1h-1ZM1 9h1v1h-1ZM13 9h1v1h-1ZM1 10h1v1h-1ZM6 10h1v1h-1ZM7 10h1v1h-1ZM13 10h1v1h-1ZM2 11h1v1h-1ZM12 11h1v1h-1ZM3 12h1v1h-1ZM4 12h1v1h-1ZM5 12h1v1h-1ZM6 12h1v1h-1ZM7 12h1v1h-1ZM8 12h1v1h-1ZM9 12h1v1h-1ZM10 12h1v1h-1ZM11 12h1v1h-1Z\"/><path fill=\"#c1d4e7\" d=\"M6 4h1v1h-1ZM7 4h1v1h-1ZM4 5h1v1h-1ZM5 5h1v1h-1ZM3 6h1v1h-1Z\"/><path fill=\"#889ab1\" d=\"M8 4h1v1h-1ZM9 4h1v1h-1ZM6 5h1v1h-1ZM7 5h1v1h-1ZM8 5h1v1h-1ZM10 5h1v1h-1ZM4 6h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM8 6h1v1h-1ZM10 6h1v1h-1ZM11 6h1v1h-1ZM3 7h1v1h-1ZM4 7h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM11 7h1v1h-1ZM2 8h1v1h-1ZM3 8h1v1h-1ZM4 8h1v1h-1ZM6 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM9 8h1v1h-1ZM11 8h1v1h-1ZM12 8h1v1h-1ZM3 9h1v1h-1ZM4 9h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM10 9h1v1h-1ZM12 9h1v1h-1ZM4 10h1v1h-1ZM5 10h1v1h-1ZM8 10h1v1h-1ZM9 10h1v1h-1ZM10 10h1v1h-1ZM11 10h1v1h-1Z\"/><path fill=\"#443c63\" d=\"M9 5h1v1h-1ZM9 6h1v1h-1ZM9 7h1v1h-1ZM10 7h1v1h-1ZM2 9h1v1h-1ZM11 9h1v1h-1ZM2 10h1v1h-1ZM3 10h1v1h-1ZM12 10h1v1h-1ZM3 11h1v1h-1ZM4 11h1v1h-1ZM5 11h1v1h-1ZM6 11h1v1h-1ZM7 11h1v1h-1ZM8 11h1v1h-1ZM9 11h1v1h-1ZM10 11h1v1h-1ZM11 11h1v1h-1Z\"/>","Fossil":"<path fill=\"#1c1932\" d=\"M4 2h1v1h-1ZM5 2h1v1h-1ZM6 2h1v1h-1ZM7 2h1v1h-1ZM8 2h1v1h-1ZM9 2h1v1h-1ZM10 2h1v1h-1ZM3 3h1v1h-1ZM11 3h1v1h-1ZM12 3h1v1h-1ZM2 4h1v1h-1ZM5 4h1v1h-1ZM6 4h1v1h-1ZM7 4h1v1h-1ZM12 4h1v1h-1ZM13 4h1v1h-1ZM2 5h1v1h-1ZM5 5h1v1h-1ZM6 5h1v1h-1ZM7 5h1v1h-1ZM12 5h1v1h-1ZM13 5h1v1h-1ZM2 6h1v1h-1ZM9 6h1v1h-1ZM12 6h1v1h-1ZM13 6h1v1h-1ZM3 7h1v1h-1ZM10 7h1v1h-1ZM12 7h1v1h-1ZM3 8h1v1h-1ZM4 8h1v1h-1ZM6 8h1v1h-1ZM8 8h1v1h-1ZM10 8h1v1h-1ZM12 8h1v1h-1ZM2 9h1v1h-1ZM5 9h1v1h-1ZM7 9h1v1h-1ZM9 9h1v1h-1ZM11 9h1v1h-1ZM2 10h1v1h-1ZM4 10h1v1h-1ZM3 11h1v1h-1ZM5 11h1v1h-1ZM6 11h1v1h-1ZM9 11h1v1h-1ZM10 11h1v1h-1ZM11 11h1v1h-1ZM4 12h1v1h-1ZM5 12h1v1h-1ZM8 12h1v1h-1ZM11 12h1v1h-1ZM6 13h1v1h-1ZM7 13h1v1h-1ZM8 13h1v1h-1ZM9 13h1v1h-1ZM10 13h1v1h-1Z\"/><path fill=\"#fff8e4\" d=\"M4 3h1v1h-1ZM10 3h1v1h-1ZM11 4h1v1h-1ZM10 6h1v1h-1ZM11 6h1v1h-1ZM9 7h1v1h-1ZM3 9h1v1h-1ZM4 11h1v1h-1ZM7 12h1v1h-1ZM10 12h1v1h-1Z\"/><path fill=\"#c1d4e7\" d=\"M5 3h1v1h-1ZM6 3h1v1h-1ZM7 3h1v1h-1ZM8 3h1v1h-1ZM9 3h1v1h-1ZM3 4h1v1h-1ZM4 4h1v1h-1ZM8 4h1v1h-1ZM9 4h1v1h-1ZM10 4h1v1h-1ZM3 5h1v1h-1ZM4 5h1v1h-1ZM8 5h1v1h-1ZM9 5h1v1h-1ZM10 5h1v1h-1ZM11 5h1v1h-1ZM3 6h1v1h-1ZM4 6h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM8 6h1v1h-1ZM4 7h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM11 7h1v1h-1ZM5 8h1v1h-1ZM7 8h1v1h-1ZM9 8h1v1h-1ZM11 8h1v1h-1ZM4 9h1v1h-1ZM3 10h1v1h-1ZM6 12h1v1h-1ZM9 12h1v1h-1Z\"/>","Zombie":"<path fill=\"#232337\" d=\"M5 0h1v1h-1Z M10 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 0h1v1h-1Z M9 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 0h1v1h-1Z M8 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 1h1v1h-1Z M12 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 1h1v1h-1Z M11 1h1v1h-1Z\"/><path fill=\"#366555\" d=\"M5 1h1v1h-1Z M10 1h1v1h-1Z\"/><path fill=\"#366555\" d=\"M6 1h1v1h-1Z M9 1h1v1h-1Z\"/><path fill=\"#366555\" d=\"M7 1h1v1h-1Z M8 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 2h1v1h-1Z M13 2h1v1h-1Z\"/><path fill=\"#366555\" d=\"M3 2h1v1h-1Z M12 2h1v1h-1Z\"/><path fill=\"#366555\" d=\"M4 2h1v1h-1Z M11 2h1v1h-1Z\"/><path fill=\"#366555\" d=\"M5 2h1v1h-1Z M10 2h1v1h-1Z\"/><path fill=\"#366555\" d=\"M6 2h1v1h-1Z M9 2h1v1h-1Z\"/><path fill=\"#366555\" d=\"M7 2h1v1h-1Z M8 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 3h1v1h-1Z M13 3h1v1h-1Z\"/><path fill=\"#366555\" d=\"M3 3h1v1h-1Z M12 3h1v1h-1Z\"/><path fill=\"#366555\" d=\"M4 3h1v1h-1Z M11 3h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M5 3h1v1h-1Z M10 3h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M6 3h1v1h-1Z M9 3h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M7 3h1v1h-1Z M8 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 4h1v1h-1Z M14 4h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 4h1v1h-1Z M13 4h1v1h-1Z\"/><path fill=\"#366555\" d=\"M3 4h1v1h-1Z M12 4h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M4 4h1v1h-1Z M11 4h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M5 4h1v1h-1Z M10 4h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M6 4h1v1h-1Z M9 4h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M7 4h1v1h-1Z M8 4h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 5h1v1h-1Z M15 5h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M1 5h1v1h-1Z M14 5h1v1h-1Z\"/><path fill=\"#366555\" d=\"M2 5h1v1h-1Z M13 5h1v1h-1Z\"/><path fill=\"#366555\" d=\"M3 5h1v1h-1Z M12 5h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M4 5h1v1h-1Z M11 5h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M5 5h1v1h-1Z M10 5h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M6 5h1v1h-1Z M9 5h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M7 5h1v1h-1Z M8 5h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 6h1v1h-1Z M15 6h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M1 6h1v1h-1Z M14 6h1v1h-1Z\"/><path fill=\"#366555\" d=\"M2 6h1v1h-1Z M13 6h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M3 6h1v1h-1Z M12 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 6h1v1h-1Z M11 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 6h1v1h-1Z M10 6h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M6 6h1v1h-1Z M9 6h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M7 6h1v1h-1Z M8 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 7h1v1h-1Z M15 7h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M1 7h1v1h-1Z M14 7h1v1h-1Z\"/><path fill=\"#366555\" d=\"M2 7h1v1h-1Z M13 7h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M3 7h1v1h-1Z M12 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 7h1v1h-1Z M11 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 7h1v1h-1Z M10 7h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M6 7h1v1h-1Z M9 7h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M7 7h1v1h-1Z M8 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 8h1v1h-1Z M15 8h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M1 8h1v1h-1Z M14 8h1v1h-1Z\"/><path fill=\"#366555\" d=\"M2 8h1v1h-1Z M13 8h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M3 8h1v1h-1Z M12 8h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M4 8h1v1h-1Z M11 8h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M5 8h1v1h-1Z M10 8h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M6 8h1v1h-1Z M9 8h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M7 8h1v1h-1Z M8 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 9h1v1h-1Z M14 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 9h1v1h-1Z M13 9h1v1h-1Z\"/><path fill=\"#366555\" d=\"M3 9h1v1h-1Z M12 9h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M4 9h1v1h-1Z M11 9h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M5 9h1v1h-1Z M10 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 9h1v1h-1Z M9 9h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M7 9h1v1h-1Z M8 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 10h1v1h-1Z M13 10h1v1h-1Z\"/><path fill=\"#366555\" d=\"M3 10h1v1h-1Z M12 10h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M4 10h1v1h-1Z M11 10h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M5 10h1v1h-1Z M10 10h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M6 10h1v1h-1Z M9 10h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M7 10h1v1h-1Z M8 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 11h1v1h-1Z M13 11h1v1h-1Z\"/><path fill=\"#366555\" d=\"M3 11h1v1h-1Z M12 11h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M4 11h1v1h-1Z M11 11h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M5 11h1v1h-1Z M10 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 11h1v1h-1Z M9 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 11h1v1h-1Z M8 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 12h1v1h-1Z M12 12h1v1h-1Z\"/><path fill=\"#366555\" d=\"M4 12h1v1h-1Z M11 12h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M5 12h1v1h-1Z M10 12h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M6 12h1v1h-1Z M9 12h1v1h-1Z\"/><path fill=\"#d7f98b\" d=\"M7 12h1v1h-1Z M8 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 13h1v1h-1Z M11 13h1v1h-1Z\"/><path fill=\"#366555\" d=\"M5 13h1v1h-1Z M10 13h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M6 13h1v1h-1Z M9 13h1v1h-1Z\"/><path fill=\"#92d970\" d=\"M7 13h1v1h-1Z M8 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 14h1v1h-1Z M10 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 14h1v1h-1Z M9 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 14h1v1h-1Z M8 14h1v1h-1Z\"/>","Splat":"<path fill=\"#1c1932\" d=\"M5 3h1v1h-1ZM10 3h1v1h-1ZM2 4h1v1h-1ZM6 4h1v1h-1ZM9 4h1v1h-1ZM7 5h1v1h-1ZM11 5h1v1h-1ZM2 6h1v1h-1ZM3 7h1v1h-1ZM12 7h1v1h-1ZM2 8h1v1h-1ZM9 9h1v1h-1ZM10 9h1v1h-1ZM1 10h1v1h-1ZM4 10h1v1h-1ZM5 10h1v1h-1ZM9 10h1v1h-1ZM2 11h1v1h-1ZM6 11h1v1h-1ZM8 11h1v1h-1ZM10 11h1v1h-1Z\"/><path fill=\"#169f69\" d=\"M5 4h1v1h-1ZM4 5h1v1h-1ZM6 5h1v1h-1ZM8 5h1v1h-1ZM10 5h1v1h-1ZM3 6h1v1h-1ZM5 6h1v1h-1ZM8 6h1v1h-1ZM10 6h1v1h-1ZM4 7h1v1h-1ZM7 7h1v1h-1ZM9 7h1v1h-1ZM11 7h1v1h-1ZM4 8h1v1h-1ZM6 8h1v1h-1ZM9 8h1v1h-1ZM10 8h1v1h-1ZM11 8h1v1h-1ZM2 9h1v1h-1ZM3 9h1v1h-1ZM4 9h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM8 9h1v1h-1ZM12 9h1v1h-1ZM2 10h1v1h-1ZM3 10h1v1h-1ZM6 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM7 11h1v1h-1Z\"/><path fill=\"#9ae455\" d=\"M10 4h1v1h-1ZM3 5h1v1h-1ZM5 5h1v1h-1ZM9 5h1v1h-1ZM4 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM9 6h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM8 7h1v1h-1ZM10 7h1v1h-1ZM3 8h1v1h-1ZM5 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM7 9h1v1h-1ZM11 9h1v1h-1Z\"/>","Alien":"<path fill=\"#1c1932\" d=\"M5 2h1v1h-1ZM6 2h1v1h-1ZM7 2h1v1h-1ZM8 2h1v1h-1ZM9 2h1v1h-1ZM10 2h1v1h-1ZM3 3h1v1h-1ZM4 3h1v1h-1ZM11 3h1v1h-1ZM12 3h1v1h-1ZM2 4h1v1h-1ZM13 4h1v1h-1ZM1 5h1v1h-1ZM14 5h1v1h-1ZM1 6h1v1h-1ZM3 6h1v1h-1ZM4 6h1v1h-1ZM11 6h1v1h-1ZM12 6h1v1h-1ZM14 6h1v1h-1ZM1 7h1v1h-1ZM3 7h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM9 7h1v1h-1ZM10 7h1v1h-1ZM12 7h1v1h-1ZM14 7h1v1h-1ZM2 8h1v1h-1ZM4 8h1v1h-1ZM5 8h1v1h-1ZM6 8h1v1h-1ZM9 8h1v1h-1ZM10 8h1v1h-1ZM11 8h1v1h-1ZM13 8h1v1h-1ZM3 9h1v1h-1ZM12 9h1v1h-1ZM4 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM11 10h1v1h-1ZM5 11h1v1h-1ZM10 11h1v1h-1ZM6 12h1v1h-1ZM7 12h1v1h-1ZM8 12h1v1h-1ZM9 12h1v1h-1Z\"/><path fill=\"#64efbf\" d=\"M5 3h1v1h-1ZM6 3h1v1h-1ZM7 3h1v1h-1ZM8 3h1v1h-1ZM9 3h1v1h-1ZM10 3h1v1h-1ZM3 4h1v1h-1ZM4 4h1v1h-1ZM5 4h1v1h-1ZM6 4h1v1h-1ZM7 4h1v1h-1ZM8 4h1v1h-1ZM9 4h1v1h-1ZM10 4h1v1h-1ZM11 4h1v1h-1ZM12 4h1v1h-1ZM2 5h1v1h-1ZM3 5h1v1h-1ZM4 5h1v1h-1ZM5 5h1v1h-1ZM6 5h1v1h-1ZM7 5h1v1h-1ZM8 5h1v1h-1ZM9 5h1v1h-1ZM10 5h1v1h-1ZM11 5h1v1h-1ZM12 5h1v1h-1ZM13 5h1v1h-1ZM2 6h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM8 6h1v1h-1ZM9 6h1v1h-1ZM10 6h1v1h-1ZM13 6h1v1h-1ZM2 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM13 7h1v1h-1ZM3 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM12 8h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM10 9h1v1h-1ZM6 10h1v1h-1ZM9 10h1v1h-1ZM7 11h1v1h-1ZM8 11h1v1h-1Z\"/><path fill=\"#fff8e4\" d=\"M4 7h1v1h-1ZM11 7h1v1h-1Z\"/><path fill=\"#169f69\" d=\"M4 9h1v1h-1ZM11 9h1v1h-1ZM5 10h1v1h-1ZM10 10h1v1h-1ZM6 11h1v1h-1ZM9 11h1v1h-1Z\"/>","Puddle":"<path fill=\"#1c1932\" d=\"M8 3h1v1h-1ZM7 4h1v1h-1ZM9 4h1v1h-1ZM7 5h1v1h-1ZM8 5h1v1h-1ZM9 5h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM8 6h1v1h-1ZM9 6h1v1h-1ZM3 7h1v1h-1ZM4 7h1v1h-1ZM10 7h1v1h-1ZM11 7h1v1h-1ZM2 8h1v1h-1ZM12 8h1v1h-1ZM1 9h1v1h-1ZM13 9h1v1h-1ZM1 10h1v1h-1ZM13 10h1v1h-1ZM2 11h1v1h-1ZM3 11h1v1h-1ZM4 11h1v1h-1ZM10 11h1v1h-1ZM11 11h1v1h-1ZM12 11h1v1h-1ZM5 12h1v1h-1ZM6 12h1v1h-1ZM7 12h1v1h-1ZM8 12h1v1h-1ZM9 12h1v1h-1Z\"/><path fill=\"#5ecbff\" d=\"M8 4h1v1h-1ZM5 7h1v1h-1ZM9 7h1v1h-1ZM3 8h1v1h-1ZM6 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM9 8h1v1h-1ZM10 8h1v1h-1ZM11 8h1v1h-1ZM2 9h1v1h-1ZM3 9h1v1h-1ZM4 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM10 9h1v1h-1ZM11 9h1v1h-1ZM12 9h1v1h-1ZM5 10h1v1h-1ZM6 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM9 10h1v1h-1Z\"/><path fill=\"#fff8e4\" d=\"M6 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM4 8h1v1h-1ZM5 8h1v1h-1Z\"/><path fill=\"#c1d4e7\" d=\"M5 9h1v1h-1ZM6 9h1v1h-1Z\"/><path fill=\"#174978\" d=\"M2 10h1v1h-1ZM3 10h1v1h-1ZM4 10h1v1h-1ZM10 10h1v1h-1ZM11 10h1v1h-1ZM12 10h1v1h-1ZM5 11h1v1h-1ZM6 11h1v1h-1ZM7 11h1v1h-1ZM8 11h1v1h-1ZM9 11h1v1h-1Z\"/>","Ash":"<path fill=\"#443c63\" d=\"M8 3h1v1h-1ZM5 4h1v1h-1ZM11 6h1v1h-1ZM6 7h1v1h-1ZM4 8h1v1h-1ZM6 8h1v1h-1ZM7 8h1v1h-1ZM5 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM4 10h1v1h-1ZM5 10h1v1h-1ZM6 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM9 10h1v1h-1ZM10 10h1v1h-1ZM11 10h1v1h-1Z\"/><path fill=\"#1c1932\" d=\"M9 4h1v1h-1ZM7 5h1v1h-1ZM4 6h1v1h-1ZM6 6h1v1h-1ZM8 6h1v1h-1ZM4 7h1v1h-1ZM5 7h1v1h-1ZM9 7h1v1h-1ZM3 8h1v1h-1ZM10 8h1v1h-1ZM3 9h1v1h-1ZM11 9h1v1h-1ZM12 9h1v1h-1ZM3 10h1v1h-1ZM12 10h1v1h-1ZM4 11h1v1h-1ZM5 11h1v1h-1ZM6 11h1v1h-1ZM7 11h1v1h-1ZM8 11h1v1h-1ZM9 11h1v1h-1ZM10 11h1v1h-1ZM11 11h1v1h-1Z\"/><path fill=\"#889ab1\" d=\"M7 6h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM5 8h1v1h-1ZM8 8h1v1h-1ZM9 8h1v1h-1ZM4 9h1v1h-1ZM6 9h1v1h-1ZM7 9h1v1h-1ZM10 9h1v1h-1Z\"/>","Lizard":"<path fill=\"#232337\" d=\"M2 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M9 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M10 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M11 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 1h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M2 1h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M3 1h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M4 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M8 1h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M9 1h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M10 1h1v1h-1Z\"/><path fill=\"#fffef2\" d=\"M11 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M12 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 2h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M1 2h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M2 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 2h1v1h-1Z\"/><path fill=\"#fffef2\" d=\"M4 2h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M5 2h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M6 2h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M7 2h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M8 2h1v1h-1Z\"/><path fill=\"#fffef2\" d=\"M9 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M10 2h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M11 2h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M12 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M13 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 3h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M1 3h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M2 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 3h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M5 3h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M6 3h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M7 3h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M8 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M9 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M10 3h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M11 3h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M12 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M13 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 4h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M2 4h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M3 4h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M4 4h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M5 4h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M6 4h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M7 4h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M8 4h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M9 4h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M10 4h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M11 4h1v1h-1Z\"/><path fill=\"#232337\" d=\"M12 4h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M2 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M3 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M4 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M5 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M6 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M7 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M8 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M9 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M10 5h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M11 5h1v1h-1Z\"/><path fill=\"#232337\" d=\"M12 5h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 6h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M3 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M8 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M9 6h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M10 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M11 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 7h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M4 7h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M5 7h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M6 7h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M7 7h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M8 7h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M9 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M10 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M13 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 8h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M3 8h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M4 8h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M5 8h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M6 8h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M7 8h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M8 8h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M9 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M10 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M11 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M12 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M14 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 9h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M1 9h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M2 9h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M3 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 9h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M5 9h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M6 9h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M7 9h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M8 9h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M9 9h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M10 9h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M11 9h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M12 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M13 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 10h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M4 10h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M5 10h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M6 10h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M7 10h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M8 10h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M9 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M10 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M12 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M15 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 11h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M3 11h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M4 11h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M5 11h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M6 11h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M7 11h1v1h-1Z\"/><path fill=\"#ffce35\" d=\"M8 11h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M9 11h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M10 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M11 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M14 11h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M15 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 12h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M3 12h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M4 12h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M5 12h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M6 12h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M7 12h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M8 12h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M9 12h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M10 12h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M11 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M12 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M13 12h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M14 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M15 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 13h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M1 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 13h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M3 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M8 13h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M9 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M10 13h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M11 13h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M12 13h1v1h-1Z\"/><path fill=\"#ee7245\" d=\"M13 13h1v1h-1Z\"/><path fill=\"#98333a\" d=\"M14 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M15 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M9 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M11 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M12 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M13 14h1v1h-1Z\"/>","Bee":"<path fill=\"#1c1932\" d=\"M5 3h1v1h-1ZM6 3h1v1h-1ZM9 3h1v1h-1ZM10 3h1v1h-1ZM3 4h1v1h-1ZM4 4h1v1h-1ZM7 4h1v1h-1ZM8 4h1v1h-1ZM11 4h1v1h-1ZM12 4h1v1h-1ZM3 5h1v1h-1ZM7 5h1v1h-1ZM8 5h1v1h-1ZM12 5h1v1h-1ZM4 6h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM9 6h1v1h-1ZM10 6h1v1h-1ZM11 6h1v1h-1ZM3 7h1v1h-1ZM4 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM9 7h1v1h-1ZM12 7h1v1h-1ZM2 8h1v1h-1ZM3 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM9 8h1v1h-1ZM13 8h1v1h-1ZM2 9h1v1h-1ZM3 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM11 9h1v1h-1ZM13 9h1v1h-1ZM3 10h1v1h-1ZM4 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM9 10h1v1h-1ZM12 10h1v1h-1ZM4 11h1v1h-1ZM5 11h1v1h-1ZM6 11h1v1h-1ZM7 11h1v1h-1ZM8 11h1v1h-1ZM9 11h1v1h-1ZM10 11h1v1h-1ZM11 11h1v1h-1Z\"/><path fill=\"#fff8e4\" d=\"M5 4h1v1h-1ZM6 4h1v1h-1ZM9 4h1v1h-1ZM10 4h1v1h-1ZM4 5h1v1h-1ZM11 5h1v1h-1Z\"/><path fill=\"#c1d4e7\" d=\"M5 5h1v1h-1ZM6 5h1v1h-1ZM9 5h1v1h-1ZM10 5h1v1h-1Z\"/><path fill=\"#ffd445\" d=\"M7 6h1v1h-1ZM8 6h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM10 7h1v1h-1ZM11 7h1v1h-1ZM4 8h1v1h-1ZM5 8h1v1h-1ZM6 8h1v1h-1ZM10 8h1v1h-1ZM11 8h1v1h-1ZM12 8h1v1h-1ZM4 9h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM10 9h1v1h-1ZM12 9h1v1h-1ZM5 10h1v1h-1ZM6 10h1v1h-1ZM10 10h1v1h-1ZM11 10h1v1h-1Z\"/>","Mummy":"<path fill=\"#1c1932\" d=\"M5 3h1v1h-1ZM6 3h1v1h-1ZM7 3h1v1h-1ZM8 3h1v1h-1ZM9 3h1v1h-1ZM10 3h1v1h-1ZM4 4h1v1h-1ZM11 4h1v1h-1ZM3 5h1v1h-1ZM12 5h1v1h-1ZM2 6h1v1h-1ZM13 6h1v1h-1ZM2 7h1v1h-1ZM4 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM13 7h1v1h-1ZM2 8h1v1h-1ZM3 8h1v1h-1ZM4 8h1v1h-1ZM6 8h1v1h-1ZM7 8h1v1h-1ZM9 8h1v1h-1ZM10 8h1v1h-1ZM11 8h1v1h-1ZM13 8h1v1h-1ZM2 9h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM13 9h1v1h-1ZM3 10h1v1h-1ZM12 10h1v1h-1ZM4 11h1v1h-1ZM11 11h1v1h-1ZM5 12h1v1h-1ZM6 12h1v1h-1ZM7 12h1v1h-1ZM8 12h1v1h-1ZM9 12h1v1h-1ZM10 12h1v1h-1Z\"/><path fill=\"#fff8e4\" d=\"M5 4h1v1h-1ZM10 4h1v1h-1ZM4 5h1v1h-1ZM5 5h1v1h-1ZM6 5h1v1h-1ZM7 5h1v1h-1ZM11 5h1v1h-1ZM3 6h1v1h-1ZM4 6h1v1h-1ZM8 6h1v1h-1ZM9 6h1v1h-1ZM10 6h1v1h-1ZM11 6h1v1h-1ZM12 6h1v1h-1ZM9 7h1v1h-1ZM10 7h1v1h-1ZM11 7h1v1h-1ZM12 7h1v1h-1ZM12 8h1v1h-1ZM11 9h1v1h-1ZM12 9h1v1h-1ZM4 10h1v1h-1ZM5 10h1v1h-1ZM6 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM9 10h1v1h-1ZM9 11h1v1h-1ZM10 11h1v1h-1Z\"/><path fill=\"#e5c6ac\" d=\"M6 4h1v1h-1ZM7 4h1v1h-1ZM8 4h1v1h-1ZM9 4h1v1h-1ZM8 5h1v1h-1ZM9 5h1v1h-1ZM10 5h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM3 7h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM3 9h1v1h-1ZM4 9h1v1h-1ZM10 9h1v1h-1ZM10 10h1v1h-1ZM11 10h1v1h-1ZM5 11h1v1h-1ZM6 11h1v1h-1ZM7 11h1v1h-1ZM8 11h1v1h-1Z\"/><path fill=\"#ffd445\" d=\"M5 8h1v1h-1ZM8 8h1v1h-1Z\"/>"};
const childPixels="<path fill=\"#262339\" d=\"M7 0h1v1h-1ZM8 0h1v1h-1ZM9 0h1v1h-1ZM4 1h1v1h-1ZM5 1h1v1h-1ZM6 1h1v1h-1ZM10 1h1v1h-1ZM3 2h1v1h-1ZM11 2h1v1h-1ZM12 2h1v1h-1ZM2 3h1v1h-1ZM13 3h1v1h-1ZM2 4h1v1h-1ZM13 4h1v1h-1ZM2 5h1v1h-1ZM12 5h1v1h-1ZM13 5h1v1h-1ZM2 6h1v1h-1ZM13 6h1v1h-1ZM1 7h1v1h-1ZM2 7h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM9 7h1v1h-1ZM10 7h1v1h-1ZM13 7h1v1h-1ZM14 7h1v1h-1ZM1 8h1v1h-1ZM5 8h1v1h-1ZM9 8h1v1h-1ZM14 8h1v1h-1ZM1 9h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM9 9h1v1h-1ZM10 9h1v1h-1ZM14 9h1v1h-1ZM2 10h1v1h-1ZM13 10h1v1h-1ZM3 11h1v1h-1ZM6 11h1v1h-1ZM9 11h1v1h-1ZM12 11h1v1h-1ZM4 12h1v1h-1ZM11 12h1v1h-1ZM3 13h1v1h-1ZM6 13h1v1h-1ZM9 13h1v1h-1ZM12 13h1v1h-1ZM2 14h1v1h-1ZM7 14h1v1h-1ZM8 14h1v1h-1ZM13 14h1v1h-1ZM2 15h1v1h-1ZM3 15h1v1h-1ZM4 15h1v1h-1ZM5 15h1v1h-1ZM6 15h1v1h-1ZM7 15h1v1h-1ZM8 15h1v1h-1ZM9 15h1v1h-1ZM10 15h1v1h-1ZM11 15h1v1h-1ZM12 15h1v1h-1ZM13 15h1v1h-1Z\"/><path fill=\"#643b32\" d=\"M9 1h1v1h-1ZM12 3h1v1h-1ZM5 4h1v1h-1ZM9 4h1v1h-1ZM11 4h1v1h-1ZM12 4h1v1h-1ZM4 5h1v1h-1ZM6 5h1v1h-1ZM8 5h1v1h-1ZM11 5h1v1h-1ZM3 6h1v1h-1ZM7 6h1v1h-1ZM12 6h1v1h-1Z\"/><path fill=\"#9a5230\" d=\"M8 1h1v1h-1ZM6 2h1v1h-1ZM7 2h1v1h-1ZM8 2h1v1h-1ZM9 2h1v1h-1ZM10 2h1v1h-1ZM4 3h1v1h-1ZM5 3h1v1h-1ZM6 3h1v1h-1ZM7 3h1v1h-1ZM8 3h1v1h-1ZM9 3h1v1h-1ZM10 3h1v1h-1ZM11 3h1v1h-1ZM3 4h1v1h-1ZM4 4h1v1h-1ZM6 4h1v1h-1ZM7 4h1v1h-1ZM8 4h1v1h-1ZM10 4h1v1h-1ZM3 5h1v1h-1ZM7 5h1v1h-1Z\"/><path fill=\"#e9974b\" d=\"M7 1h1v1h-1ZM4 2h1v1h-1ZM5 2h1v1h-1ZM3 3h1v1h-1Z\"/><path fill=\"#e89860\" d=\"M2 8h1v1h-1ZM13 8h1v1h-1ZM2 9h1v1h-1ZM13 9h1v1h-1ZM3 10h1v1h-1ZM12 10h1v1h-1ZM4 11h1v1h-1ZM11 11h1v1h-1ZM5 12h1v1h-1ZM10 12h1v1h-1ZM7 13h1v1h-1ZM8 13h1v1h-1Z\"/><path fill=\"#ffcd95\" d=\"M5 5h1v1h-1ZM9 5h1v1h-1ZM10 5h1v1h-1ZM4 6h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM8 6h1v1h-1ZM9 6h1v1h-1ZM10 6h1v1h-1ZM11 6h1v1h-1ZM3 7h1v1h-1ZM4 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM11 7h1v1h-1ZM12 7h1v1h-1ZM3 8h1v1h-1ZM4 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM11 8h1v1h-1ZM12 8h1v1h-1ZM3 9h1v1h-1ZM4 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM11 9h1v1h-1ZM12 9h1v1h-1ZM5 10h1v1h-1ZM6 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM9 10h1v1h-1ZM10 10h1v1h-1ZM5 11h1v1h-1ZM10 11h1v1h-1ZM6 12h1v1h-1ZM7 12h1v1h-1ZM8 12h1v1h-1ZM9 12h1v1h-1Z\"/><path fill=\"#fff5db\" d=\"M6 8h1v1h-1ZM10 8h1v1h-1Z\"/><path fill=\"#ff8376\" d=\"M4 10h1v1h-1ZM11 10h1v1h-1Z\"/><path fill=\"#338ccd\" d=\"M4 13h1v1h-1ZM11 13h1v1h-1ZM4 14h1v1h-1ZM11 14h1v1h-1Z\"/><path fill=\"#75eaf2\" d=\"M5 13h1v1h-1ZM10 13h1v1h-1ZM3 14h1v1h-1ZM5 14h1v1h-1ZM6 14h1v1h-1ZM9 14h1v1h-1ZM10 14h1v1h-1ZM12 14h1v1h-1Z\"/><path fill=\"#973f58\" d=\"M7 11h1v1h-1ZM8 11h1v1h-1Z\"/>";
const humanMark='......aaaa....../.....abbbba...../.....abbbba...../......aaaa....../..aa........aa../..abaaaaaaaaab../...abbbbbbba.../....aabbbbaa..../.....abbbba...../.....abbbba...../.....abaaba...../.....abaaba...../.....aaa.aaa....';
familyArt[HUMAN]=carryFamilies[HUMAN]=familyPixels(['#ab76d6','#f2ceff',humanMark]);
familyArt[NOFAMILY]=carryFamilies[NOFAMILY]='<path fill="#b9b4cf" d="M3 7H13V9H3Z"/>';
function portrait(id,x=0,y=0,size=16){
 const pixels=id===CHILD?childPixels:id<=firstFormId?routePixels[routeFormKey(id)]:animals[id]?.pixels??familyArt[id-animals.length];
 return '<g shape-rendering="crispEdges" transform="translate('+x+' '+y+') scale('+size/16+')">'+pixels+'</g>'
}
function label(t,y,size,color,maxWidth=49){
 const [w,p]=glyphs(t.toUpperCase(),true);
 const scale=Math.min(size/7,maxWidth/w);
 return '<g color="'+color+'" transform="translate('+(40-w*scale/2)+' '+y+') scale('+scale+')">'+p+'</g>'
}
function effectName([type,amount]){
 return targetName(type)+' '+(amount>0?'+':'')+amount
}
function cardMarks(p,shine=true){
 let tags='';
 const add=(kind,i,n)=>{tags+=markers.status(i,n).replace('<svg ','<svg class="badge '+kind+'" ')};
 if(p.up)add('up',0,p.up);
 if(p.down)add('down',1,p.down);
 if(p.reverse)p.blocked?add('guard',4):add('reverse',3);
 if(p.push)add('push',2);
 return tags+(tags&&shine?'<i class="glint"></i><i class="glint"></i>':'')
}
function cardTitle(c,p){
 const details=p?[...p.parts,p.reverse?(p.blocked?'Shield blocks reverse':'Reverse'):'',p.push?names[c.s]+' push':''].filter(Boolean):[];
 return [describe(shownCard(c,p)),...details].join(' · ')
}
// Keep the deck copy intact. Only the played snapshot remembers a Wild's adopted color.
function shownCard(c,p){
 if(p?.threatCard)c=p.threatCard;
 return p?.shade!=null&&p.shade!==c.s?{...c,s:p.shade}:c
}
function face(c,p,stamp=''){
 if(!p&&c.melted&&!c.form)c=heldThreatCard(c);
 const {s,animal}=shownCard(c,p),h=112,a=c,f=typeName(a.type);
 const title=cardTitle(c,p),marks=p?cardMarks(p):'';
 const glow=marks?' charged'+(p.up?' buff':'')+(p.down?' debuff':'')+(p.reverse?' reversed':''):'';
 const ink=s===3||s===WHITE||s===YELLOW?'#291930':'#fff9e8';
 const inside='<rect width="80" height="'+h+'" fill="currentColor"/>'+
 '<rect x="4" y="27" width="72" height="70" rx="3" fill="#fff5dc"/>'+
 label(f,100.5,8,ink,66)+
 (c.shop?'<path transform="translate(0 12)" fill="#ec9b22" d="M10 18v2H8v2H6v2h2v2h2v2h2v-2h2v-2h2v-2h-2v-2h-2v-2Z M64 22h2v-2h2v-2h2v2h2v2h2v2h-2v2h-2v2h-2v-2h-2v-2h-2Z"/>':'')+
 '<circle cx="40" cy="62" r="32" fill="currentColor" opacity=".09"/>'+
 portrait(animal,8,30,64)+(c.hat?swampHat():"")+rankStars(c.base,s)+'<g class="suitWord" transform="translate(-29 0)"><rect x="32" y="5" width="16" height="16" rx="3" fill="#0f1729"/>'+label(names[s][0],8,10,'#fff',12)+'</g>';
 return '<div class="card'+glow+'"'+effectTag(c,p)+' data-species="'+encodeURIComponent(c.name)+'" data-kind="'+encodeURIComponent(names[s]+' · '+f)+'" data-shade="'+s+'" data-family-id="'+c.type+'" data-stars="'+c.base+'" role="img" aria-label="'+title+'" style="--s:'+colors[s]+(c.trait?';--trim:'+traitOf(c).ink:'')+'">'+svg('0 0 80 '+h,inside)+trimArt(c)+marks+stamp+'</div>'
}
const wideGame=matchMedia('(aspect-ratio > 11/10) and (min-height:541px), (aspect-ratio > 11/10) and (min-width:1025px)');
function placeRacePowers(){
 if($('#track').hidden)return;
 if(wideGame.matches)$('#perks').before($('#powers'));
 else $('#track').after($('#powers'));
}
wideGame.addEventListener('change',placeRacePowers);

// A static skyline drawn at game-pixel resolution. Keep scenery independent of the deck RNG.
function paintLandscape(){
 const c=$('#horizon'),h=300,ratio=innerWidth/Math.max(1,innerHeight),portrait=ratio<1;
 // Limit repaints as the mobile address bar slides in and out.
 const w=portrait?Math.max(100,Math.round(h*ratio/4)*4):Math.min(1800,Math.round(h*ratio));
 if(c.width===w&&c.height===h)return;
 c.width=w;c.height=h;
 const g=c.getContext('2d');
 let seed=903;
 const rand=n=>Math.floor(n*((seed=seed*16807%2147483647)/2147483647));
 const rect=(x,y,a,b,t)=>{g.fillStyle=t;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))};
 const sky=g.createLinearGradient(0,0,0,300);
 ['#11153c','#323173','#845083','#de696d','#ff9b62','#ffbf78','#834467','#281e42','#101532'].forEach((t,i)=>sky.addColorStop([0,.15,.31,.43,.53,.62,.7,.83,1][i],t));
 rect(0,0,w,h,sky);
 // Lower the sunset on tall screens to frame the bottom of the shop and menus.
 if(portrait){
  rect(0,0,w,h,'#11153c');
  g.translate(0,52);
  rect(0,0,w,h,sky)
 }
 function glow(x,y,r,t){
  const light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,t);light.addColorStop(1,'transparent');
  g.save();g.globalCompositeOperation='lighter';rect(x-r,y-r,2*r,2*r,light);g.restore()
 }
 for(let n=0;n<w*.37;n++){
  const x=rand(w),y=portrait?rand(155)-52:rand(103);
  rect(x,y,1,1,['#ffe8ba','#ffc9d399','#bacaff70'][rand(3)]);
  if(!rand(15)){rect(x-1,y,3,1,'#fff4db88');rect(x,y-1,1,3,'#fff4db88')}
 }
 const moon=Math.round(w*(portrait?.21:.128)),moonY=portrait?-22:19;
 glow(moon,moonY,40,'#f67a6033');
 for(let y=-11;y<=11;y++){
  let r=Math.round(Math.sqrt(126-y*y));
  rect(moon-r,moonY+y,2*r,1,y<2?'#fff1bc':y===6||y===9?'#ba7082':'#ffc698')
 }
 function comet(x,y,l){
  glow(x,y,14,'#ff581b80');
  for(let i=l;i>=0;i--){
   const z=y-Math.floor(i*.65);
   rect(x+i,z,2,1+(i<l/3),i>l*.67?'#ff8b7b55':i>l*.31?'#ff776cb0':'#ffad65');
   if(i<l*.24)rect(x+i,z,2,1,'#fff9be');
   if(!rand(6))rect(x+i+rand(7)-3,z+rand(9)-4,1,1,'#ffb470')
  }
  rect(x-1,y,3,2,'#fff5be')
 }
 if(portrait){comet(w*.66,-17,32);comet(w*.06,30,18);comet(w*.85,12,26)}
 else{comet(w*.038,47,34);comet(w*.199,27,37);comet(w*.948,62,76);comet(w*.85,12,26)}
 for(let i=0;i<w/17;i++)comet(rand(w),54+rand(83),8+rand(24));
 // Windblown, warm-edged cloud banks
 for(let i=0;i<w*.21;i++){
  const x=rand(w+90)-75,y=34+rand(132),l=12+rand(60),b=2+rand(8);
  const top=y<85?'#373065aa':y<126?'#833d6d99':'#b7466070';
  rect(x,y,l,2,top);rect(x+l*.21,y-b*.5,l*.61,b*.5,top);
  rect(x+l*.35,y-b,l*.21,b*.6,top);
  rect(x+l*.31,y+2,l*.57,1,y<87?'#ef87aa70':'#ffc07499');
 }
 function ridge(base,amp,col){
  let a=base,b=base-rand(amp);
  for(let x=0;x<w;x++){
   if(!(x%31)){a=b;b=base-rand(amp)}
   const y=a+(b-a)*(x%31)/31+Math.sin(x*.41)*1.6+rand(3);
   rect(x,y,1,204-y,col)
  }
 }
 ridge(184,53,'#a85068');ridge(188,34,'#673b60');
 for(let layer=0;layer<2;layer++){
  const ink=layer?'#2c244a':'#49305a';
  for(let x=0;x<w;){
   const a=4+rand(10),y=193-rand(43-layer*13);
   rect(x,y,a,205-y,ink);rect(x+2,y-3,a*.55,3,ink);
   if(!rand(6)){rect(x+2,y-14,1,14,ink);rect(x+2,y-14,1,1,'#ff7264')}
   for(let j=x+1;j<x+a-1;j+=3)for(let k=y+2;k<197;k+=4)if(!rand(4))rect(j,k,1+rand(2),2,rand(3)?'#ff9263':'#ffe18f');
   x+=a+rand(3)
  }
 }
 for(let i=0;i<w/4;i++)rect(rand(w),201+rand(32),rand(22),1,'#ff95663d');
 function pine(x,b,hue,size){
  rect(x-1,b-size,2,size,hue);
  for(let j=1;j<8;j++){
   let d=Math.ceil(j*size/32),y=b-size+j*size*.1;
   for(let k=0;k<d;k++)rect(x-k,y+k,k*2+1,2,hue);
  }
 }
 if(portrait){
  // A distant city, tree-lined approach and paired reflectors on the verge.
  const mid=Math.floor(w/2);
  for(let layer=0;layer<2;layer++){
   const ink=layer?'#10152d':'#272044';
   for(let x=0;x<w;x++){
    const side=Math.abs(x-mid)/mid,base=Math.round(205+layer*8-side*9+Math.sin(x*.13)*2);
    rect(x,base,1,249-base,ink);
    if(!rand(4))pine(x,base+4,ink,Math.floor((6+rand(20)+layer*9)*side)+4)
   }
  }
  pine(6,226,'#0a1127',57);pine(w-9,232,'#0a1127',71);
  for(let y=201;y<248;y++){
   const t=(y-201)/47,half=2+Math.round(t*mid*.74);
   const stripe=1+Math.floor(t*2);
   rect(mid-half-stripe,y,half*2+stripe*2,1,t<.3?'#ab6570':'#6a4d69');
   rect(mid-half,y,half*2,1,t<.15?'#533454':t<.4?'#342944':'#20203b');
   if((y>=202&&y<=203)||(y>=206&&y<=208)||(y>=214&&y<=219)||y>=232)rect(mid-stripe,y,stripe*2,1,'#ffbd71')
  }
  for(const d of [-1,1])for(const t of [.16,.41,.92]){
   const x=Math.floor(mid+d*(6+t*mid*.91)),y=Math.round(201+46*t),post=Math.ceil(8*t);
   rect(x-1,y-post,2,post,'#545176');rect(x-1,y-post,2,2,'#ffb772');glow(x,y-post,4,'#ff643f66')
  }
  g.resetTransform();
  rect(0,0,w,h,'#090d2a44');
  return
 }
 for(let layer=0;layer<3;layer++){
  const ink=['#292044','#171935','#0c1229'][layer];
  for(let x=0;x<w;x++){
   const y=Math.round(228+layer*29+12*Math.sin(x*.031+layer)+7*Math.cos(x*.048));
   rect(x,y,1,300-y,ink);
   if(!rand(5))pine(x,y+3,ink,10+rand(26+layer*10));
  }
 }
 pine(5,277,'#0c1229',93);pine(w-8,259,'#0c1229',76)
}
paintLandscape();
window.addEventListener('resize',paintLandscape);


const pool=[
 ['Dashboard Cat','Your Cats gain 1 Power.','rabbit','#b74041'],
 ['Jump Starter','After moving back, gain +2 on your next play.','wind','#3670af'],
 ['Emergency Turbo','Gain +1 Power when behind.','bolt','#883cbc'],
 ['Smoke Screen','The rival’s first card loses 1 Power.','stop','#b64b45'],
 ['Radar Detector','Gain 1 redraw each time a roadblock triggers.','eye','#257669'],
 ['Reserve Tank','Get 2 more redraws each route.','coin','#bd6c28'],
 ['Gullwing Doors','Your Birds gain 1 Power.','owl','#533c8b'],
 ['Coilovers','Advance 1 when a roadblock knocks your rival back.','arrow','#1b8b7f'],
 ['Fuzzy Dice','Your first card gains 1 Power.','dice','#4868ae'],
 ['Mud Flaps','Roadblock setbacks push the threat back 1 extra space.','mud','#9a523f'],
 ['Twin Turbo','A card drawn by a redraw gets +1 Power.','double','#417a43'],
 ['Intercooler','Rival Reptiles lose 1 Power.','snake','#2675a5'],
 ['Fish Tank','Your Fish gain 1 Power.','salmon','#176da4'],
 ['Bug Zapper','Every third Insect you play gains +3 Power.','bee','#af6c20'],
 ['Cattle Guard','Rival Mammals lose 1 Power.','fox','#903345']
];
const icons={
 sprout:'....www/ww.wwyw/wywwyw./.wwyw../...w.../..yyy../.yyyyy.',
 hourglass:'wwwwwww/.wyyyw./.wwyw../...w.../..wyw../.wyyyw./wwwwwww',
 feather:'....www/...wwwy/..wwwy./.wwwy.w/.wwy.w./.wy..../y......',
 passenger:'.yyy.../.yyy.../w....../w.yyyy./w..y..y/wwwwww./.w...w.',
 nova:'...y.../..ywy../yywwwyy/.ywwwy./..ywy../.yw.wy./.y...y.',
 crate:'ww.y.ww/wyyyyyw/wwwywww/...y.../wwyyyww/w..y..w/wwwwwww',
 preview:'..www../.w...w./ww.y.ww/w.yyy.w/ww.y.ww/.w...w./..www..',
 twins:'wwww.../wyyw.../wyywwww/wyywyyw/wwwwyyw/...wyyw/...wwww',
 tire:'..www../.wwyww./ww...ww/wy.y.yw/ww...ww/.wwyww./..www..',
 fang:'w.....w/ww...ww/wwy.yww/.wy.yw./.w...w./.w...w./.......',
 howl:'...y.../..yy..w/.yyy.ww/yyyywww/.yyy.ww/..yy..w/...y...',
 pride:'w..y..w/wwyyyww/yywwwyy/.yyyyy./..www../.yyyyy./.wwwww.',
 flare:'...y.../.y.yy../.yyyy.w/y.yyyww/yyyyyyy/.ywwwy./..www..',
 wind:'...ww../..w..w./.....w./wwwww../......./wwwwww./.....w./....w..',
 bolt:'...yyy/..yyy./.yyy../yyyyyy/..yyy./.yyy../.yy.../yy....',
 stop:'..www../.wwwww./wwwwwww/w.....w/wwwwwww/.wwwww./..www..',
 eye:'...w.../.wwwww./ww...ww/w..y..w/ww...ww/.wwwww./...w...',
 coin:'..yyy../.ywwwy./ywyyywy/ywy.ywy/ywyyywy/.ywwwy./..yyy..',
 crown:'...y.../y..y..y/yy.y.yy/yyyyyyy/.ywywy./.yyyyy./.wwwww.',
 arrow:'...y.../..yyy../.yyyyy./yy.y.yy/...y.../...y.../...y...',
 dice:'.wwwww./wwwwwww/ww.wwww/www.www/wwww.ww/wwwwwww/.wwwww.',
 mud:'w...w../.w...w./...w.../..yyy../.yyyyy./yyyyyyy/.......',
 double:'w..w.../ww.ww../.ww.ww./..ww.ww/.ww.ww./ww.ww../w..w...'
};
// Physical vehicle parts share a steel mounting plate. Rarity changes its
// edge and the number of contacts. Keep the art keyed to persistent IDs.
const modSprites=(()=>{
 const ids=["C01","C02","C03","C04","C05","C06","C07","C08","C09","C10","C11","C12","C13","C14","C15","frenzy-0","frenzy-1","frenzy-2","frenzy-3","build-spare","build-blue","build-red","build-green","build-orange","build-paint","build-mono","build-herd","build-wings","build-venom","build-shoal","build-hive","build-ark","build-copy","build-small","build-colony","build-tiny","build-heavy","build-apex","build-chain","build-rainbow","build-bio","build-ecosystem","build-chance","build-slot","build-desperate","build-habit","build-piggy","build-bounty","build-invest","build-team","build-prune","build-shelter","build-collector","build-natural","build-obsess","build-honk","build-roller","build-patience","build-lightLoad","build-shotgun","build-duo","build-shine","build-supply","build-peek","build-selection"];
 const colors='ffbe38 ff5454 ff485e 91bffa 54f994 ffab34 62c8ff ff5757 ff6582 f18732 32e3ff 53d4ff 46d7ff b87bff ffcb38 ff5955 d38eff ffda5a ff5366 98c3ee 238bff f12d49 41ec8c f8931a d36cff 65b4ff 4de4ff 53b9ff 9580f8 ff6363 ffc459 66afff fe7749 69afff ff9453 ff6948 63f2a4 ffac37 ff5050 c881ff 49d49a 54edac 4b92ff fd5258 ff9b25 8be8ff 61aeff a794fa ffc134 44fa9f ff5060 fbb643 f886bd ffc737 57f6a8 ffd24d e398ff 60e1aa 35ffa4 fa6262 f9c449 ff594f 76ceff 77eeff fca938'.split(' ');
 const layouts=new Map(ids.map((id,i)=>[id,{i,ink:'#'+colors[i]}]));
 layouts.set('build-signal',{i:65,ink:'#39f1dc'});
 layouts.set('work-106',{i:206,ink:'#50f4b5'});
 // Icons use the Mod key, independent of collection order.

// Original 32px pixel sprites. Integer coordinates run from 0 to 31.
// Closed shapes, highlights, tubes and mechanical details share one palette.
function sprite(i){
 const k='#0e1325',d='#303852',s='#647691',m='#a7c4dd',w='#f6fff6',a='#ffe697',y='#ffbc33',o='#ef6d21',r='#ff4352',v='#9e244b',g='#52e993',h='#118768',t='#53ebfb',b='#2e94ec',n='#4247a2',z='#bd84ff',f='#ff70ae';
 const img=Array.from({length:32},()=>Array(32).fill(null))
 function R(x,u,W,H,col){for(let j=Math.max(0,u);j<Math.min(32,u+H);j++)for(let l=Math.max(0,x);l<Math.min(32,x+W);l++)img[j][l]=col}
 function C(x,u,r,col,ry=r){for(let j=-ry;j<=ry;j++){const a=Math.round(r*Math.sqrt(1-(j/ry)**2));R(x-a,u+j,a*2+1,1,col)}}
 function L(x,u,X,U,c,size=1){let l=Math.max(Math.abs(x-X),Math.abs(u-U),1),off=size>>1;for(let j=0;j<=l;j++)R(Math.round(x+(X-x)*j/l)-off,Math.round(u+(U-u)*j/l)-off,size,size,c)}
 function P(col,...p){for(let j=0;j<32;j++){let cuts=[];for(let l=0;l<p.length;l+=2){let [x,u,X,U]=[p[l],p[l+1],p[(l+2)%p.length],p[(l+3)%p.length]];if((u<=j)!=(U<=j))cuts.push(Math.round(x+(j-u)*(X-x)/(U-u)))}cuts.sort((a,b)=>a-b);for(let f=1;f<cuts.length;f+=2)R(cuts[f-1],j,cuts[f]-cuts[f-1]+1,1,col)}}
 function box(x,u,W,H,col,light=w,shadow=d){R(x,u,W,H,shadow);R(x,u,W-2,H-2,col);R(x,u,W-2,2,light);R(x,u,2,H-2,light)}
 function pipe(c,size,...pts){for(let j=2;j<pts.length;j+=2)L(pts[j-2],pts[j-1],pts[j],pts[j+1],c,size)}
 function ring(x,u,q,col=m){C(x,u,q,k);C(x,u,q-1,col);C(x,u,q-3,d);C(x,u,q-4,k)}
 function cog(x,u,q,col){for(let j=0;j<8;j++){let ang=j*Math.PI/4;L(x,u,x+Math.round(q*Math.cos(ang)),u+Math.round(q*Math.sin(ang)),col,4)}C(x,u,q-1,col);C(x,u,q-3,d);C(x,u,2,w);R(x-1,u-1,2,2,k)}
 function wheel(x,u,q){C(x,u,q,k);C(x,u-1,q-1,d);C(x,u,q-2,k);C(x,u,q-3,m);C(x,u,q-4,s);C(x,u,1,w)}
 function bolt(x=15,u=16,c=y){P(c,x,u-9,x+7,u-9,x+2,u-1,x+6,u-1,x-4,u+10,x-1,u+2,x-6,u+2)}
 function star(x,u,col=w){R(x-3,u,7,1,col);R(x,u-3,1,7,col);R(x-1,u-1,3,3,col)}
 function turbo(x,u,q,col){R(x,u-q,q+3,Math.ceil(q*.72),m);R(x+q,u-q-1,3,Math.ceil(q*.72)+2,col);C(x,u,q,s);C(x,u-1,q-1,m);C(x,u,q-2,col);C(x,u,q-4,k);for(let j=0;j<6;j++){let ang=j*Math.PI/3;L(x,u,x+Math.round((q-4)*Math.cos(ang)),u+Math.round((q-4)*Math.sin(ang)),w)}C(x,u,2,d);R(x,u,1,1,w)}
 function flask(x,u,col){R(x-3,u,7,4,m);R(x-2,u,3,4,w);R(x-5,u+5,11,18,col);R(x-3,u+3,7,22,col);R(x-4,u+6,2,15,w);R(x+3,u+6,3,16,d);R(x-5,u+9,11,8,a)}
 function coin(x,u){C(x,u,5,o);C(x,u-1,5,a);C(x,u-1,4,y);R(x-1,u-4,2,6,o);R(x,u-4,2,5,w)}
 function stripe(c1,c2,y0=5){P(c1,2,y0+18,10,y0,15,y0,7,y0+18);P(c2,10,y0+18,18,y0,23,y0,15,y0+18)}
 switch(i){
 case 0: // lucky dashboard cat
 R(4,26,24,4,v);R(5,26,22,2,r);C(15,22,8,a);C(15,21,7,w);R(19,17,8,6,w);C(26,14,4,a);C(26,13,3,w);R(25,13,3,1,f);
 R(6,3,5,8,w);R(16,3,5,8,w);R(8,5,2,4,f);R(17,5,2,4,f);C(13,12,8,w,6);R(7,9,5,3,y);R(9,11,2,3,k);R(16,11,2,3,k);R(12,14,3,1,v);R(8,18,12,2,r);coin(13,23);break
 case 1: // jump starter
 pipe(r,3,6,15,2,12,2,6,7,3,15,3,17,7);pipe(m,3,24,19,29,15,29,7,26,4,22,4);
 R(4,10,6,5,r);R(20,10,6,5,m);box(3,13,24,15,d,s,k);R(5,13,20,2,r);R(6,18,6,2,w);R(8,16,2,6,w);R(20,18,4,2,w);P(y,15,15,19,15,16,20,20,20,12,28,14,22,11,22);break
 case 2: // emergency turbo
 R(4,19,8,10,r);R(3,26,10,3,w);turbo(13,16,11,r);P(y,24,11,30,11,26,18,30,18,21,30,23,21,19,21);R(7,8,7,2,w);break
 case 3: // smoke
 for(const [x,u,q] of [[21,19,6],[26,12,5],[18,8,7],[9,10,5]]){C(x,u,q,s);C(x-1,u-2,q-1,m);R(x-3,u-q,4,2,w)}
 R(2,20,15,9,s);R(2,20,15,3,w);R(2,23,15,3,m);C(17,24,5,m,4);C(18,24,3,k);R(5,19,2,11,d);break
 case 4: // radar
 P(s,2,18,7,10,25,10,30,18,30,27,2,27);box(2,17,28,11,k,m,d);for(let j=0;j<5;j++)R(6+j*4,23-j,3,2+j,[g,g,y,o,r][j]);for(let j=0;j<3;j++)pipe([h,g,t][j],2,13-j*4,10-j*2,16,8-j*3,19+j*4,10-j*2);break
 case 5: // reserve tank
 box(8,3,15,8,d,m,s);R(12,6,7,4,k);box(5,9,22,20,o,y,v);R(4,6,6,5,m);R(4,6,6,2,w);L(9,13,21,24,v,3);L(9,24,21,13,v,3);R(12,16,7,6,y);R(14,17,3,4,a);break
 case 6: // gullwing
 for(let j of [0,1]){let x=j?31:0,e=j?-1:1;P(b,x+1*e,4,x+8*e,6,x+13*e,14,x+11*e,19,x+2*e,11);L(x+3*e,6,x+11*e,14,t,3);L(x+3*e,5,x+8*e,7,w,2)}
 P(m,4,20,9,14,22,14,27,20,27,26,4,26);R(6,24,5,4,k);R(21,24,5,4,k);P(n,9,19,11,15,20,15,22,19);R(6,21,5,2,y);R(21,21,5,2,y);R(12,22,8,2,d);break
 case 7: // coilovers
 for(let x of [10,22]){R(x-2,2,4,28,m);R(x-1,2,1,27,w);box(x-3,17,7,11,s,m,d);for(let j=0;j<3;j++){L(x-4,6+j*5,x+4,9+j*5,v,2);L(x-4,10+j*5,x+4,7+j*5,r,2);R(x-4,9+j*5,2,1,a)}R(x-5,3,11,3,y);R(x-5,22,11,3,y)}break
 case 8: // dice
 L(14,1,8,9,m,2);L(15,1,22,16,m,2);box(2,7,15,15,r,f,v);for(let [x,u] of [[5,10],[11,10],[5,16],[11,16]])R(x,u,3,3,w);R(13,13,17,17,k);box(14,14,15,15,b,t,n);for(let j=0;j<3;j++)R(17+j*3,17+j*3,3,3,w);break
 case 9: // flaps
 for(const x of [3,17]){box(x,5,12,19,d,s,k);R(x,4,12,4,m);R(x+2,5,2,2,k);R(x+8,5,2,2,k);R(x+1,19,10,3,r);for(let j=0;j<3;j++)L(x+3*j+1,23,x+3*j+3,26+j,o,2)}break
 case 10:pipe(m,4,4,12,4,23,10,27,17,27);pipe(m,4,27,19,27,9,22,4,17,4);turbo(9,10,8,t);turbo(21,21,8,o);break
 case 11: // intercooler
 R(0,6,8,6,t);R(23,20,9,6,t);box(3,7,26,19,b,w,n);for(let j=0;j<6;j++){R(7,9+2*j,18,2,d);R(7,9+2*j,18,1,t)}R(8,21,16,2,t);R(8,10,2,12,w);R(21,9,2,14,m);star(25,6);break
 case 12: // aquarium
 box(3,6,26,21,b,t,n);R(3,4,26,4,d);R(3,4,26,1,w);R(5,9,21,2,t);R(3,25,26,3,d);R(6,23,17,2,y);C(14,17,6,o,4);R(10,15,2,2,k);R(15,14,2,6,w);P(y,18,17,24,13,24,22);R(21,12,2,2,w);R(6,11,2,2,w);break
 case 13: // bug zapper
 C(16,6,5,m);C(16,6,3,k);box(7,6,18,23,n,z,d);R(9,10,14,15,t);for(let j=0;j<4;j++)R(10+j*4,10,2,15,n);R(6,6,20,4,m);R(6,25,20,4,m);bolt(15,16,y);star(5,15);star(26,20);break
 case 14: // brush guard
 box(2,9,28,15,d,m,s);for(let x of [4,22]){R(x,12,6,7,y);R(x,12,4,3,w)}
 for(let j=0;j<3;j++)R(1,11+5*j,30,2,m);
 for(let x of [8,20]){R(x,5,4,22,s);R(x,5,2,21,w)}R(10,7,12,2,w);R(5,24,22,3,r);break
 case 15: // claw
 for(let j=0;j<3;j++){let x=j*7;P(v,x+2,29,x+4,14,x+13,3,x+8,18);P(r,x+1,27,x+3,13,x+12,2,x+6,17);L(x+4,13,x+10,5,a)}break
 case 16: // woofer
 box(3,2,26,28,d,m,k);ring(15,16,12,z);C(15,16,8,n);C(15,15,6,d);C(15,16,4,k);C(15,15,3,f);R(13,13,3,2,w);for(let x of [5,24])for(let u of [4,26])R(x,u,2,2,a);break
 case 17: // rally
 R(2,21,28,4,s);for(let x of [6,16,26]){R(x-1,16,3,7,w);C(x,15,5,d);C(x,14,5,o);C(x,13,4,y);C(x,12,3,a);R(x-2,10,3,3,w);L(x,6,x,3,y,2)}break
 case 18: // polished hood
 P(v,1,25,7,7,25,7,30,25,26,28,5,28);P(r,2,23,7,7,25,7,29,23,16,25);P(f,4,21,8,8,13,8,7,21);R(12,8,8,2,w);L(16,13,16,23,v,2);star(23,7);star(7,22);break
 case 19: // tire
 wheel(15,16,13);C(15,16,10,k);C(15,16,8,m);C(15,16,7,d);for(let j=0;j<5;j++){let angle=j*1.257;L(15,16,15+Math.round(Math.sin(angle)*7),16-Math.round(Math.cos(angle)*7),w,3)}C(15,16,3,s);R(14,15,3,3,y);for(let j=0;j<4;j++){R(9+j*4,4,2,2,s);R(9+j*4,26,2,2,s)}break
 case 20: // blue underglow
 P(b,2,27,7,20,25,20,30,27);R(4,22,24,2,t);P(s,2,15,8,6,23,6,29,15,29,21,2,21);P(n,6,14,10,8,21,8,25,14);R(4,16,6,2,w);R(21,16,6,2,w);R(11,17,9,2,k);R(3,20,26,2,t);R(8,24,16,1,w);break
 case 21: // tach
 ring(15,16,13,m);for(let j=0;j<11;j++){let theta=j*.46-3.87,x=Math.cos(theta),u=Math.sin(theta);L(15+Math.round(x*10),16+Math.round(u*10),15+Math.round(x*7),16+Math.round(u*7),j>=7?r:w,2)}
 L(15,16,23,9,r,3);C(15,16,3,r);R(14,15,2,2,w);R(10,22,10,2,r);break
 case 22: // pine freshener
 R(15,1,2,6,m);R(13,22,6,7,o);for(let j=0;j<3;j++){let q=6+j*2,u=4+j*5;P(h,16,u,16-q,u+10,16+q,u+10);P(g,16,u,16-q,u+8,16+q,u+8);L(16,u,16-q+1,u+7,a,2)}R(10,20,12,3,w);break
 case 23: // beacon
 R(3,23,26,5,d);R(4,23,24,2,m);P(o,6,23,8,9,11,7,20,7,23,10,25,23);R(9,10,12,12,y);R(12,13,7,7,a);R(10,10,3,6,w);R(15,1,2,4,y);L(3,5,6,8,y,2);L(28,5,25,8,y,2);R(1,15,4,2,y);R(26,15,5,2,y);break
 case 24: // paint can
 box(6,9,20,18,s,w,d);for(let j=0;j<5;j++)R(7+j*4,11,4,13,[f,z,b,t,g][j]);C(16,9,10,m,4);C(16,9,8,n,2);R(10,8,6,2,f);R(16,8,7,2,g);R(10,10,3,10,f);R(14,10,4,6,z);R(21,10,3,7,g);R(8,24,16,2,w);star(24,6);break
 case 25: // racing stripes
 P(b,2,22,7,4,25,4,30,22,28,28,4,28);R(5,23,22,4,n);R(11,4,4,21,w);R(17,4,4,21,w);R(5,17,5,3,y);R(22,17,5,3,y);R(3,24,26,2,m);break
 case 26: // pump
 pipe(m,6,12,16,12,6,23,6);R(22,2,4,9,b);ring(12,18,11,t);C(12,18,6,b);for(let j=0;j<4;j++)L(12,18,12+Math.round(5*Math.cos(j*1.57)),18+Math.round(5*Math.sin(j*1.57)),w,2);C(12,18,2,d);P(t,26,14,22,23,30,23);C(26,23,4,t);R(24,22,2,3,w);break
 case 27: // wing
 for(let x of [7,21]){L(x,24,x+3,10,s,4);L(x,24,x+3,10,w);R(x-2,23,8,3,m)}
 P(b,2,8,29,5,27,12,3,15);L(3,8,28,5,t,2);R(1,5,4,13,r);R(26,3,4,12,r);R(1,5,2,9,a);R(26,3,2,8,a);break
 case 28: // spilled oil
 C(16,25,14,n,4);C(16,24,10,k,3);R(10,24,6,1,t);P(m,3,9,11,3,21,11,27,10,25,14,20,14,12,21);P(s,5,10,11,6,17,12,11,18);R(10,10,4,4,y);C(25,19,3,z);R(24,15,2,4,z);R(24,18,1,2,w);break
 case 29: // boat motor
 box(6,3,20,12,d,m,k);R(7,8,18,4,r);R(11,8,8,2,w);R(12,14,8,10,s);R(12,14,3,10,m);P(m,13,22,20,22,20,30,16,30);R(8,22,14,4,w);C(8,24,3,o);L(8,18,8,29,y,3);R(18,21,9,2,t);R(22,26,8,2,b);break
 case 30: // mesh
 box(1,6,30,20,s,m,d);R(3,8,26,15,k);for(let j=0;j<3;j++)for(let x=6+j%2*3;x<28;x+=6){C(x,11+j*5,3,j%2?o:y);C(x,11+j*5,2,k)}R(3,24,25,2,m);break
 case 31: // axles
 for(let u of [9,23]){R(5,u-2,22,5,s);R(6,u-1,20,2,w);C(15,u,4,b);C(15,u,2,t);for(let x of [3,23]){box(x,u-6,6,12,d,s,k);for(let j=0;j<3;j++)R(x+1,u-4+j*3,4,1,m)}}R(14,13,3,7,m);break
 case 32: // exhaust
 for(let x of [1,16]){P(s,x,18,x+6,6,x+14,6,x+12,18);R(x+6,6,5,10,w);C(x+6,19,6,m);C(x+6,19,4,k);R(x+4,21,5,1,o);R(x+4,13,5,1,w)}break
 case 33: // plug
 R(14,1,4,26,m);R(12,5,8,10,w);for(let j=0;j<3;j++)R(11,6+j*3,10,1,b);box(9,15,14,5,s,m,d);for(let j=0;j<3;j++)R(11,20+j*2,10,1,w);R(11,24,2,5,m);R(11,27,5,2,m);star(19,26,y);star(7,21);break
 case 34: // pistons
 for(let j=0;j<2;j++){let x=3+j*13,u=4+j*5;R(x+4,u+8,4,9,s);ring(x+6,u+16,5,m);box(x,u,12,10,m,w,s);R(x,u+3,12,2,r);R(x+5,u+6,3,2,k)}break
 case 35: // rocket
 P(r,4,18,7,11,22,11,20,25,12,28,13,19);P(w,6,15,18,4,28,3,27,13,16,24);P(r,18,5,28,3,27,13);C(17,14,4,d);C(17,14,3,t);P(o,7,18,14,24,2,30);L(10,22,6,26,y,3);star(7,6);break
 case 36: // lift
 R(2,6,28,6,r);R(2,5,28,2,w);R(7,15,18,4,s);for(let x of [5,25]){R(x-1,12,3,7,y);wheel(x,21,5)}P(g,15,10,9,16,13,16,13,27,18,27,18,16,22,16);break
 case 37: // chrome bird
 for(let j of [0,1]){let x=j?31:0,e=j?-1:1;for(let q=0;q<3;q++)L(x+e*(2+q*3),6+q*5,x+e*15,16+q*2,[w,m,s][q],4)}
 C(16,9,4,y);R(15,8,2,13,a);R(10,21,12,3,y);box(5,24,22,5,m,w,s);break
 case 38: // stick
 box(4,20,24,9,d,m,k);R(8,23,16,2,s);R(13,13,5,11,m);C(15,10,8,r);C(15,9,7,d);R(11,9,9,2,w);for(let x of [11,15,19])R(x,6,1,8,w);R(10,5,3,2,y);break
 case 39: // vinyl
 P(m,2,22,11,4,29,4,22,25,6,27);for(let j=0;j<5;j++)L(12+j*4,6,4+j*4,23,[r,y,g,t,z][j],4);box(3,21,19,7,m,w,s);C(22,24,4,z);C(22,24,2,k);break
 case 40: // snorkel
 pipe(d,8,6,26,13,26,20,10,20,7);pipe(m,3,4,24,12,24,19,8);box(15,3,13,9,h,g,d);R(23,4,5,7,k);R(24,5,2,1,w);R(24,8,2,1,w);R(2,20,7,9,o);R(2,20,6,2,a);break
 case 41: // engine
 R(9,4,15,5,m);R(2,12,29,11,s);box(5,9,21,18,h,g,d);R(1,13,3,10,m);R(27,11,4,14,m);bolt(15,17,y);break
 case 42:flask(16,4,b);R(14,2,10,3,r);R(21,3,3,4,s);P(n,17,13,13,17,16,17,14,21,20,16,17,16,19,13);L(6,12,6,22,t,2);L(25,16,25,25,t,2);break
 case 43: // lucky shifter
 R(8,25,14,4,m);L(14,25,17,13,s,5);C(17,12,10,v);C(17,11,9,r);C(17,11,7,a);R(13,7,9,3,k);L(20,9,15,16,k,3);star(7,6);break
 case 44: // fuel pump
 pipe(y,3,18,16,22,16,22,23,28,23,28,11,24,7);R(25,10,4,5,o);box(5,5,15,21,o,y,r);R(8,8,9,7,k);R(9,12,7,2,r);R(3,25,19,3,y);R(11,17,3,4,w);R(11,22,3,2,w);break
 case 45: // odometer
 box(1,7,30,18,d,m,s);for(let j=0;j<3;j++){let x=4+j*8;R(x,11,7,10,k);R(x+1,12,5,8,j===2?y:w);R(x+2,13,3,j===2?3:6,k);if(j===2)R(x+2,17,3,2,k)}break
 case 46:box(3,4,26,24,d,m,s);box(6,7,20,18,b,t,n);C(16,16,6,k);C(16,16,5,y);for(let j=0;j<3;j++)L(16,16,16+Math.round(5*Math.cos(j*2.094)),16+Math.round(5*Math.sin(j*2.094)),d,2);C(16,16,2,w);R(5,10,3,4,w);R(5,19,3,4,w);break
 case 47: // toll tag
 box(3,12,26,15,m,w,s);R(5,15,21,3,n);R(7,20,5,3,g);for(let x=15;x<26;x+=3)R(x,20,2,4,d);for(let j=0;j<2;j++)pipe(t,2,10-j*4,10-j*3,15,7-j*4,22+j*4,10-j*3);break
 case 48:box(2,15,28,13,s,m,d);R(5,17,22,7,k);for(let j=0;j<4;j++){R(7,19-j*3,10,3,o);R(7,19-j*3,10,1,y)}coin(21,15);R(4,22,24,3,m);R(12,23,8,2,d);break
 case 49:for(let j=0;j<4;j++){R(8+j*5,2,2,28,y);R(2,8+j*5,28,2,y)}box(6,6,20,20,h,g,d);box(10,10,12,12,d,m,k);R(13,13,6,6,t);R(14,14,3,3,w);break
 case 50: // suspended magnet
 R(14,1,4,8,m);C(16,12,11,r);R(5,12,23,8,r);R(5,17,23,5,w);R(12,11,9,13,k);R(14,9,5,7,k);R(6,10,3,6,f);L(4,27,11,25,m,3);R(21,24,7,4,s);R(16,24,3,6,m);break
 case 51: // trailer
 R(1,21,30,3,m);box(3,7,23,15,y,a,o);for(let x of [7,12,17,22])R(x,10,2,10,o);R(4,19,21,2,r);wheel(14,24,5);R(28,19,3,3,w);break
 case 52: // stickered bumper
 box(2,8,28,17,s,m,d);R(2,23,28,3,w);R(3,17,4,5,r);R(25,17,4,5,r);R(6,5,12,11,w);R(7,6,10,9,b);star(11,10);C(20,16,6,a);C(20,16,5,y);R(18,13,1,3,k);R(22,13,1,3,k);R(18,18,5,1,k);R(17,17,1,1,k);R(23,17,1,1,k);break
 case 53: // trophy
 for(const x of [8,23])ring(x,11,6,y);
 P(o,7,5,24,5,22,16,17,21,17,25,14,25,14,21,9,16);P(y,7,6,22,6,20,16,15,19,10,16);R(6,4,19,3,a);star(15,11);R(10,23,12,3,y);box(3,26,26,4,s,m,d);break
 case 54: // tracking collar
 C(15,16,14,v,8);C(15,13,13,r,7);C(15,12,10,k,5);R(5,12,2,5,f);R(24,12,2,5,o);box(9,15,14,10,d,m,k);R(12,18,8,4,g);R(20,7,2,9,m);C(21,6,2,t);R(14,24,4,4,y);break
 case 55: // rubber duck horn
 P(o,2,9,6,9,16,15,16,20,6,26,2,26);R(2,8,4,19,y);R(3,8,1,18,w);R(12,15,9,6,m);C(23,17,7,y);C(21,10,6,y);R(14,10,5,3,o);R(19,8,2,2,k);R(20,5,4,2,a);R(22,16,7,4,o);R(17,23,12,2,r);break
 case 56: // spray gun
 box(12,2,13,9,m,w,s);R(15,10,5,5,s);R(8,13,20,7,b);R(9,13,18,2,t);R(7,12,4,9,y);R(25,12,4,4,m);P(s,15,18,22,18,25,29,19,29);R(14,19,2,5,w);R(1,11,3,3,r);R(2,15,4,2,f);R(1,19,3,3,r);break
 case 57: // battery charger
 pipe(g,2,5,17,2,17,2,9,9,9);pipe(r,2,25,20,29,20,29,5,25,5);R(23,2,3,7,r);box(6,5,19,22,h,g,d);R(8,8,15,8,k);R(10,10,10,4,w);R(11,11,8,2,d);R(11,11,3,2,g);R(20,11,1,2,w);P(y,16,16,12,21,15,21,13,25,20,19,17,19,19,16);break
 case 58: // scale and down arrow
 P(m,6,10,24,10,30,27,2,27);R(2,26,28,3,s);C(15,17,8,d);C(15,17,6,w);L(15,17,11,14,r,2);C(15,17,2,k);P(g,20,2,26,2,26,9,30,9,23,17,16,9,20,9);R(21,2,2,8,w);break
 case 59: // seat
 box(5,2,10,7,r,f,v);R(8,8,4,3,m);P(v,4,10,14,10,18,22,28,20,28,27,9,27);P(r,5,10,12,10,15,22,27,20,26,24,10,24);L(7,11,10,20,f,2);R(8,27,19,3,s);R(11,16,5,4,y);break
 case 60: // timing belt
 for(const [q,col] of [[17,k],[15,m],[12,k]])L(9,21,22,10,col,q-4);C(9,21,8,k);C(22,10,8,k);cog(9,21,6,y);cog(22,10,6,t);L(4,15,16,4,m,2);L(15,27,28,16,m,2);break
 case 61: // fuel
 flask(14,4,r);R(10,2,9,4,y);R(11,2,2,4,w);R(10,13,9,8,v);star(14,17,a);star(24,8);star(6,22);break
 case 62: // cargo rack
 R(2,21,28,4,m);R(5,25,4,4,s);R(23,25,4,4,s);box(4,9,13,12,o,a,v);box(17,6,11,15,b,t,n);R(7,7,6,2,m);R(20,4,5,2,m);for(let x of [9,21]){R(x,6,3,17,d);R(x,15,3,3,y)}R(1,19,30,2,w);break
 case 63: // mirror
 R(13,3,6,9,s);R(14,3,2,9,m);box(1,9,30,15,s,w,d);R(3,11,26,11,t);P(n,3,18,10,13,15,18,23,13,28,17,28,22,3,22);P(d,13,16,18,16,25,22,6,22);R(15,19,2,3,w);L(8,11,4,16,w,2);R(13,24,7,2,m);break
 case 65: // roof antenna with twin radio waves and a red status lamp
  for(const side of [-1,1]){
   const X=n=>side===1?n:31-n;
   for(const [x,col] of [[2,t],[7,g]]){
    const delta=x===2?8:5;
    pipe(col,2,X(x+3),11-delta,X(x),9,X(x),14,X(x+3),12+delta);
    R(X(x)-1,10,2,4,w);
    R(X(x+3)-1,10-delta,2,2,w)
   }
  }
  R(13,13,6,11,k);R(14,12,4,12,m);R(14,13,1,9,w);
  C(16,11,5,k);C(16,11,4,o);C(15,10,3,y);R(14,8,3,2,w);
  P(s,5,29,5,25,10,23,12,20,20,20,23,23,27,25,27,29);
  R(11,21,10,3,m);R(10,24,13,2,w);R(4,26,24,4,k);R(5,26,22,2,b);
  R(6,26,5,2,t);R(21,26,5,2,t);R(13,25,6,4,k);R(14,26,4,2,r);R(14,26,3,1,w);break
 case 64: // adaptive transmission
 P(s,2,6,12,6,17,9,23,9,24,13,30,13,30,19,24,19,21,23,12,23,8,26,2,26);R(2,5,4,22,m);R(3,6,1,19,w);cog(12,15,7,y);cog(23,20,5,t);R(25,14,5,2,w);star(23,6);break
 }
 if(i>100){
  const key=i-100;
  const col=[t,y,z,g,f,r,b,o][key%8],hi=[b,g,f,n,t,y,o,z][key%8];
  function sign(x,u,wid,ht,c=col){box(x,u,wid,ht,c);R(x+3,u+3,wid-7,ht-7,k)}
  function pulse(x,u,c=col){C(x,u,7,d);C(x,u-1,6,c);C(x,u-1,4,k);star(x,u-1)}
  function tag(x,u,c=col){box(x,u,14,10,c);R(x+4,u+3,6,2,d);R(x+4,u+6,4,1,w)}
  function crate(x,u,c=col){box(x,u,17,16,c);R(x+7,u,3,14,a);R(x,u+6,15,3,a)}
  function check(x,u){pipe(g,3,x,u,x+4,u+4,x+11,u-5)}
  function shield(c){P(m,5,4,26,4,26,18,16,29,5,18);P(c,7,6,24,6,24,17,16,25,7,17)}
  function seat(x,c){box(x,4,10,18,c);box(x-1,18,13,7,c);R(x+2,25,4,3,m)}
  function dice(x,u,c,side){box(x,u,14,14,c);for(const [dx,dy] of [[3,3],[9,9],...[...(side?[[9,3],[3,9]]:[[6,6]])]])R(x+dx-1,u+dy-1,3,3,k)}
  function slash(x,c){P(c,x,26,x+7,5,x+12,5,x+5,26)}
  function arch(c){pipe(m,3,5,26,5,9,11,4,22,4,27,9,27,26);pipe(c,3,8,22,8,10,13,7,20,7,24,10,24,22)}
  function note(c){box(6,3,21,26,c);R(9,7,13,15,w);R(10,10,10,2,d);R(10,15,7,2,d)}
  function gauge(c){C(15,16,13,m);C(15,16,11,d);for(let j=0;j<7;j++){const a=(j+6)*Math.PI/6;C(Math.round(15+9*Math.cos(a)),Math.round(16+9*Math.sin(a)),1,c)}L(15,17,23,9,c,3);C(15,17,3,w)}
  function pack(c){sign(7,3,19,27,c);R(9,7,14,2,w);R(9,22,14,2,w)}
  function down(c){P(c,6,8,16,16,26,8,26,16,16,25,6,16)}
  function bars(c){for(let j=0;j<3;j++)box(4+j*8,18-6*j,7,10+6*j,c)}
  function plus(x,u,c){R(x-2,u-6,5,13,c);R(x-6,u-2,13,5,c)}
  switch(key){
   case 1:arch(g);L(5,19,26,19,w,3);P(t,3,19,10,13,10,25);P(t,28,19,21,13,21,25);break;
   case 2:case 5:case 75:case 63:case 90:
    if(key===5){wheel(10,21,9);wheel(24,22,5);pipe(t,3,9,15,18,15,21,10,27,10,25,18,16,18);R(6,8,7,3,r)}
    if(key===2){for(let j=0;j<2;j++){const x=3+j*6,u=4+j*8;box(x,u,19,12,j?t:g);R(x+12,u+3,4,5,d);wheel(x+4,u+11,3);wheel(x+14,u+11,3)}}
    if(key===75){ring(9,15,8,t);ring(23,15,8,f);C(10,15,3,b);C(22,15,3,z);star(10,13);star(22,13)}
    if(key===63){pack(b);tag(13,15,g);star(7,6)}
    if(key===90){tag(4,6,y);tag(13,16,r);star(24,6);star(6,24)}break;
   case 3:gauge(y);star(7,24);break;
   case 6:note(t);L(4,20,12,12,b,2);check(14,21);break;
   case 8:P(y,2,26,15,3,29,26);R(14,12,3,7,k);coin(21,23);break;
   case 9:case 10:case 12:
    for(let j=0;j<4;j++){const x=9+14*(j%2),u=9+14*(j>>1),c=(key===12?[r,b,o,g]:key===9?[t,y,t,y]:[f,f,z,z])[j];
     if(key===12){C(x,u,5,c);R(x-2,u-2,3,2,w)}else {box(x-5,u-5,12,12,c);if(key===10)star(x,u);else R(x-2,u-2,4,4,d)}}break;
   case 13:pipe(m,3,15,27,15,15,6,8);L(15,17,25,7,m,3);C(7,9,5,g);C(25,9,5,t);C(16,6,5,y);star(15,20);break;
   case 15:box(4,5,6,23,o);box(23,5,6,23,o);R(10,23,13,2,m);star(16,13);break;
   case 16:turbo(10,11,8,g);turbo(21,21,8,y);break;
   case 17:for(let q=0;q<4;q++)slash(q*6,q%2?w:s);break;
   case 19:note(g);check(14,19);break;
   case 20:for(let j=0;j<4;j++)for(let h0=0;h0<6;h0++)R(4+4*h0,6+4*j,4,4,(j+h0)%2?w:d);R(3,4,3,25,y);break;
   case 21:case 22:dice(4,4,key===21?t:o,key===21);dice(15,15,key===21?b:f,key===21);break;
   case 23:gauge(g);coin(19,22);break;
   case 24:bars(g);star(8,8,y);break;
   case 25:down(o);pipe(y,3,5,4,16,12,27,4);break;
   case 26:seat(3,z);seat(19,z);C(16,18,5,y);break;
   case 27:wheel(15,16,13);star(9,7,g);R(6,24,20,3,g);break;
   case 28:arch(r);wheel(9,20,7);wheel(23,20,7);R(3,9,26,5,y);break;
   case 30:sign(3,7,27,19,y);pipe(w,3,8,14,11,11,11,21);ring(20,16,5,y);break;
   case 31:seat(11,t);C(15,12,5,y);C(13,10,2,w);break;
   case 32:seat(6,b);coin(21,19);break;
   case 33:seat(4,o);ring(20,17,9,m);L(12,17,28,17,t,2);L(20,17,20,25,t,2);break;
   case 34:arch(z);pipe(w,3,9,12,22,12,9,23,22,23);star(26,5,y);break;
   case 35:cog(11,20,9,m);cog(22,10,8,o);break;
   case 36:tag(3,6,b);tag(13,16,y);break;
   case 37:note(y);coin(23,22);break;
   case 38:ring(15,16,12,g);P(g,2,4,13,5,6,14);tag(10,11,t);break;
   case 39:flask(15,3,r);bolt(18,15,y);break;
   case 40:pipe(t,3,3,8,10,8,21,23,28,23);pipe(y,3,3,23,10,23,21,8,28,8);for(const v of [8,23])P(w,24,v-4,30,v,24,v+4);break;
   case 41:gauge(t);star(23,5);star(5,20);break;
   case 42:wheel(9,19,6);wheel(23,19,6);R(5,9,22,3,z);star(16,6);break;
   case 43:cog(16,16,12,hi);plus(16,16,w);break;
   case 44:bars(z);star(8,10);star(16,5);break;
   case 45:ring(12,13,9,f);ring(21,20,8,r);star(21,7);break;
   case 46:seat(8,f);star(20,9);star(18,20,y);break;
   case 47:stripe(r,o);bolt(17,14,w);break;
   case 48:dice(8,9,g,true);star(23,8,y);star(7,24,t);break;
   case 49:crate(8,9,f);star(8,6);star(24,5,y);break;
   case 50:pipe(t,6,7,6,7,21,12,26,21,26,26,21,26,6);R(4,5,6,6,r);R(23,5,6,6,r);star(16,14);break;
   case 51:box(3,7,27,19,b);R(3,12,25,4,k);R(7,19,7,4,y);R(17,19,6,2,w);break;
   case 52:for(let j=0;j<3;j++)coin(9+j*7,17-(j%2)*7);pipe(o,4,4,18,8,24,23,24,28,18);break;
   case 53:P(t,3,19,14,5,29,12,19,27);star(10,9);star(24,18);break;
   case 54:crate(4,7,o);coin(23,19);coin(15,23);break;
   case 55:ring(16,16,11,y);plus(16,16,r);C(16,16,2,w);break;
   case 56:bars(y);coin(9,12);break;
   case 57:box(4,6,13,23,r);R(6,10,8,6,k);pipe(w,3,15,17,27,5);coin(23,22);break;
   case 58:note(o);C(15,13,5,d);star(15,12,y);break;
   case 59:tag(4,6,z);tag(12,16,t);coin(8,21);break;
   case 60:sign(3,6,27,20,r);C(10,12,2,w);C(21,19,2,w);L(10,21,21,10,w,3);break;
   case 61:crate(7,9,g);pipe(f,3,15,10,11,4,6,6,15,11,25,6,21,4,15,10);break;
   case 62:pack(y);star(15,15);star(24,8,t);break;
   case 64:arch(o);crate(8,12,r);break;
   case 65:note(t);ring(16,14,7,g);L(20,19,28,27,g,4);break;
   case 66:crate(8,12,o);C(15,11,7,y);P(y,8,10,7,3,13,7);P(y,18,7,24,3,23,11);R(11,10,2,2,k);R(17,10,2,2,k);break;
   case 67:flask(14,3,y);coin(21,21);star(23,6);break;
   case 68:shield(z);star(16,14,y);star(10,8);star(21,8);break;
   case 69:shield(b);bolt(16,14);break;
   case 70:for(let j=0;j<3;j++){const x=15+Math.round(Math.cos(j*2.094)*9),u=16+Math.round(Math.sin(j*2.094)*9);cog(x,u,6,g)}break;
   case 71:crate(4,4,y);crate(12,13,b);break;
   case 72:crate(6,10,t);coin(21,9);coin(13,13);break;
   case 73:sign(5,4,22,25,b);plus(15,16,g);break;
   case 74:box(13,4,7,25,m);tag(7,6,g);wheel(17,23,6);break;
   case 76:ring(15,16,12,t);pipe(w,2,15,8,15,17,22,19);star(6,21,y);break;
   case 77:cog(13,15,11,o);L(9,23,24,6,m,4);L(17,6,27,12,m,5);break;
   case 78:case 83:P(key===78?r:z,5,20,9,9,12,13,16,2,23,14,25,11,28,21,21,28,10,28);bolt(16,17,key===78?y:w);break;
   case 79:dice(8,9,y,true);plus(22,21,g);break;
   case 80:wheel(13,16,11);plus(22,20,r);break;
   case 81:flask(16,3,z);star(17,15);star(22,8,y);break;
   case 82:box(5,5,23,23,t);L(9,21,21,8,w,2);L(15,23,23,15,w,2);break;
   case 85:arch(y);wheel(15,17,9);bolt(14,14,r);break;
   case 86:wheel(16,16,12);L(6,26,26,6,r,4);break;
   case 87:flask(12,3,g);P(t,23,12,28,23,24,27,20,23);break;
   case 88:stripe(g,t);L(5,26,27,4,w,2);break;
   case 89:shield(r);plus(16,14,w);break;
   case 91:pipe(y,5,6,23,17,12);pipe(t,5,13,19,25,7);star(14,15);break;
   case 93:crate(9,11,r);R(6,9,22,5,w);plus(16,18,g);break;
   case 94:P(m,2,24,15,12,29,24,29,28,15,22,2,28);R(14,5,4,17,t);star(22,9);break;
   case 95:seat(5,b);C(21,13,9,t);C(19,11,6,w);break;
   case 96:box(4,7,25,18,r);R(7,5,5,3,m);R(20,5,5,3,m);bolt(15,15);break;
   case 98:box(4,9,26,15,d);R(6,12,6,6,r);R(19,12,6,6,r);R(13,18,6,3,y);break;
   case 99:turbo(14,16,11,r);bolt(22,16,y);break;
   case 100:P(o,5,21,5,4,12,10,20,10,27,4,27,21,22,27,11,27);R(10,14,3,4,d);R(19,14,3,4,d);R(14,20,4,2,w);star(24,23);break;
   case 101:shield(f);star(16,15,w);break;
   case 102:wheel(11,19,8);wheel(22,19,8);box(4,6,24,10,g);break;
   case 103:pack(o);bolt(16,15,w);break;
   case 107:box(3,4,26,24,m);box(7,8,18,16,k);L(4,5,27,26,y,3);L(27,5,4,26,y,3);star(16,15,w);bolt(5,5,r);bolt(26,25,r);break;
   case 108:shield(z);P(t,4,6,27,6,27,11,16,17,4,11);P(y,5,14,16,20,26,14,24,20,16,25,6,20);star(16,9,w);break;
   case 109:cog(13,17,10,m);C(13,17,6,k);P(o,20,2,29,2,22,13,29,13,12,30,16,19,9,19);star(20,12,y);break;
   case 110: // Live red and blue clamps
    pipe(v,5,6,9,6,24,10,28,15,28,20,23,20,18);
    pipe(b,4,25,9,25,23,21,27,16,27,10,21,10,17);
    for(const [x,col] of [[7,r],[24,t]]){
     R(x-4,3,3,9,m);R(x+1,3,3,9,w);R(x-5,9,10,8,col);
     R(x-4,11,7,2,w);R(x-2,17,5,3,col);R(x-1,13,3,3,d)
    }
    P(y,15,2,20,2,17,10,21,10,12,23,15,14,11,14);break;
   case 111: // Checkered flag and first-place plate
    R(4,3,4,26,s);R(4,3,2,25,w);C(6,3,2,y);
    for(let j=0;j<3;j++)for(let x=0;x<5;x++)R(8+4*x,4+4*j+(x>2?2:0),4,4,(x+j)%2?k:w);
    C(20,21,9,o);C(20,20,8,y);C(20,20,6,d);
    R(19,16,3,9,a);R(17,17,2,2,a);R(17,23,7,2,a);break;
   case 112: // Layered rubber mount with two steel end plates
    for(const x of [2,24]){R(x,5,6,22,s);R(x,5,4,20,m);R(x,5,4,4,w);R(x+1,18,2,4,d)}
    R(8,9,16,14,n);R(8,10,16,4,t);R(8,18,16,3,b);
    R(12,4,8,24,o);R(13,4,6,21,y);R(13,4,6,3,a);C(16,16,5,k);C(16,16,4,z);star(16,16,w);break;
   case 113: // Wing, twin uprights and tail lights
    for(const x of [7,20]){P(m,x,9,x+4,9,x+6,22,x+1,22);R(x+2,11,2,6,s)}
    P(v,1,3,7,6,25,6,31,3,31,12,1,12);R(2,6,28,4,r);R(7,6,18,2,a);R(1,3,3,7,o);R(28,3,3,7,o);
    P(b,2,22,7,18,25,18,30,22,30,28,2,28);R(4,20,24,2,t);R(2,23,28,6,d);
    for(const x of [3,21]){R(x,23,8,4,r);R(x,23,7,1,a)}R(13,24,6,3,w);break;
   case 106: // Vented brake disc, orange caliper, returning energy.
    C(14,17,12,d);C(14,16,12,m);C(14,15,11,w);C(14,16,10,s);C(14,17,9,m);
    for(let a=0;a<12;a++){
     const q=a*Math.PI/6,x=Math.round(14+7.5*Math.cos(q)),j=Math.round(16+7.5*Math.sin(q));
     R(x-1,j-1,2,2,d)
    }
    C(14,16,6,k);C(14,16,5,d);C(14,16,3,h);C(14,16,2,g);
    P(k,1,8,5,6,9,7,10,10,8,16,10,23,6,26,1,24);
    P(v,2,9,6,7,9,9,7,16,9,22,6,24,2,23);R(2,10,5,11,r);R(2,9,4,4,o);R(4,9,3,2,a);R(3,14,2,5,w);
    P(k,22,2,31,2,27,10,31,10,18,28,20,17,16,17);
    P(h,23,3,29,3,25,12,29,12,20,25,22,16,18,16);
    P(g,23,3,29,3,24,11,29,11,20,23,23,14,18,14);
    P(w,23,3,27,3,21,13,18,13);R(23,11,5,2,w);break;
   case 105: // Gold socket, crossed spanners and an upward chevron
    for(const flip of [false,true]){
     const X=x=>flip?31-x:x;
     L(X(7),6,X(25),24,k,7);L(X(7),6,X(25),24,s,5);L(X(7),5,X(25),23,w,2);
     C(X(25),25,4,m);C(X(25),25,2,k);C(X(6),6,5,w);R(X(6)-2,0,5,7,k);R(X(6)-1,0,3,6,null)
    }
    C(16,16,10,k);cog(16,16,9,y);C(16,16,6,v);C(16,15,6,o);
    P(a,10,16,16,10,22,16,18,16,18,21,14,21,14,16);star(25,12,t);star(7,20,w);break;
   case 104:flask(15,4,b);star(22,6);star(7,19,y);break;
  }
 }

 // Merge contiguous pixels by color and give the sprite a one-pixel keyline.
 const runs=new Map();
 for(let y=-1;y<=32;y++)for(let x=-1;x<=32;x++){
  let color=img[y]?.[x];
  if(!color&&[img[y]?.[x-1],img[y]?.[x+1],img[y-1]?.[x],img[y+1]?.[x]].some(Boolean))color=k;
  if(!color)continue;
  let end=x+1;
  while(end<32&&img[y]?.[end]===color)end++;
  if(!runs.has(color))runs.set(color,[]);
  runs.get(color).push([x+3,y+3,end-x]);x=end-1
 }
 return [...runs].map(([color,rows])=>{
  // Combine adjacent rows of equal width.
  let merged=[],prev=new Map();
  for(const [x,y,len] of rows){let id=x+'-'+len,v=prev.get(id);if(v&&v[1]+v[3]===y)v[3]++;else{v=[x,y,len,1];prev.set(id,v);merged.push(v)}}
  return '<path fill="'+color+'" d="'+merged.map(([x,y,l,H])=>'M'+x+' '+y+'h'+l+'v'+H+'h-'+l+'z').join('')+'"/>'
 }).join('')
}

 return (id,tier)=>{
  if(id.startsWith('work-')&&!layouts.has(id)){
   const key=Number(id.slice(5));layouts.set(id,{i:key+100,ink:'#'+colors[(key*7)%colors.length]})
  }
  const item=layouts.get(id);if(!item)return '';
  const art=item.art??=sprite(item.i),rim=tints[tier],ink=item.ink;
  const plate='M5 1H33V3H35V5H37V33H35V35H33V37H5V35H3V33H1V5H3V3H5Z';
  const border='<path fill="'+rim+'" stroke="#0c1122" stroke-width="1.8" d="'+plate+'"/>'+
   '<path fill="#101a33" opacity=".52" d="M2 21H36V33H34V35H32V36H6V35H4V33H2Z"/>'+
   '<path fill="#101729" d="M6 4H32V6H34V32H32V34H6V32H4V6H6Z"/>'+
   '<path fill="'+ink+'" opacity=".21" d="M6 5H32V7H33V31H31V33H7V31H5V7H6Z"/>'+
   '<path fill="#fff" opacity=".72" d="M6 2h15v1H6zM3 6h1v8H3z"/>';
  let trim='';
  for(let x=0;x<=tier;x++)trim+='<path fill="'+rim+'" d="M'+(17-tier*4+x*8)+' 35h5v2h-5Z"/>';
  return '<div class="icon sigil tier'+tier+'" style="--gem:'+ink+';--rim:'+rim+'">'+svg('0 0 38 38',border+art+trim,'shape-rendering="crispEdges"')+'</div>'
 }
})();
function tileArt(n,custom=null){
 if(!custom){const art=modSprites(pool[n].id,charmTier(n));if(art)return art}
 const [,,id,bg]=custom||pool[n];
 let p='';
 const animal=animals.findIndex(a=>a.name.toLowerCase()===id);
 const rows=animal<0?icons[id].split('/'):[];
 if(animal>=0)p=portrait(animal,1,1,9);
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.')p+='<rect x="'+(x+2)+'" y="'+(y+2)+'" width="1.07" height="1.07" fill="'+(v==='y'?'#ffda50':'#fff4ce')+'"/>'}));
 return (custom?'<div class="icon" style="background:'+bg+'">'+svg('0 0 11 11',p)+'</div>':jewel(n,p,bg))
}
function tile(n,description,custom=null,stats='',compact=false,slot){
 const bonus=!custom&&!description?liveBonus(n,slot):null;
 if(!custom&&compact&&borrowedMod(n))stats='<span class="kitLive">This route only</span>'+stats;
 const [title,text]=custom||pool[n],desc=description||(custom?text:modDescription(n));
 if(bonus)stats='<span class="kitLive">'+tripText(bonus.label)+(bonus.progress&&!compact?'<em>'+tripText(bonus.progress)+'</em>':'')+'</span>'+stats;
 let art=tileArt(n,custom);
 if(bonus?.target!=null)art=art.replace('</svg>', '</svg><span class="rackBadge">'+tileArt(bonus.target).replace('icon sigil','rackMini')+'</span>');
 return art+'<div class="charmCopy">' +(custom?'':'<i class="charmGrade" style="color:'+tints[charmTier(n)]+'">'+rarities[charmTier(n)]+'</i>')+'<span>'+title+'</span><small>'+(custom?desc:(modFactor(n)?odTag(modFactor(n))+' ':'')+heatText(desc))+'</small>'+stats+'</div>'
}
