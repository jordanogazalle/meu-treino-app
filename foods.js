// Reads the text of a meal and adds up calories and protein. Rules: docs/domain/meals.md.
// Plain script: the page reads the global `Foods`; the tests load it with require.
const Foods=(()=>{
// Most rows are from TACO, 4th edition (NEPA/UNICAMP, 2011); MORE holds usual averages. See docs/domain/meals.md.
// Row: names | kcal per 100 g or ml, ready to eat | grams of 1 unit | measures in grams | raw kcal | protein per 100 g
// Each word can be plural: "ovos fritos", "castanhas de caju", "bombons".
const plural=x=>x.length<4&&/^(de|do|da|em|a|x)$/.test(x)?x:x.endsWith('m')?x.slice(0,-1)+'(?:m|ns)':x+'(?:s|es)?';
const FOODS_TEXT=`arroz integral|124||sopa 25,xicara 160|360|2.6
arroz|128||sopa 25,xicara 160|358|2.5
macarrao,massa,espaguete,penne|150||xicara 140,prato 200|371|5
feijao|76||sopa 20,concha 100|330|4.8
lentilha|93||sopa 20,concha 100|340|6.3
grao de bico|164||sopa 20,concha 100|364|8.9
frango,peito de frango,file de frango|159|120|file 120,sopa 20|119|32
sobrecoxa,coxa de frango|215|100|||26
patinho|219|100|sopa 20|133|35.9
carne moida|212||sopa 20|180|26.7
alcatra,contrafile,carne bovina,carne,bife|241|100|sopa 20|170|31.9
maminha|153|100|||30.7
lombo,porco,carne de porco,mignon suino,file suino|210|100||176|32
peixe,tilapia,merluza,pescada|125|120|file 120|90|26
salmao|243|120|file 120|170|26.1
atum|116||lata 120||26
sardinha|164|60|||32.2
sardinha em lata,sardinha em conserva,sardinha em oleo,lata de sardinha|285|30|lata 85||15.9
camarao|90|10|||19
ovo|146|50|||13
clara|50|33|||11
tapioca,goma de tapioca,goma|240||sopa 15||0
pao de queijo|363|40|||5.1
pao frances,pao de sal|300|50|||8
torrada|377|10|fatia 10||10.5
pao,pao de forma,pao integral|253|25|fatia 25||9.4
aveia|394||sopa 15,xicara 80||13.9
granola|421||sopa 12||10
cuscuz|113||sopa 25,xicara 140||2.2
quinoa|120||sopa 25,xicara 160||4.4
iogurte grego|110|100|pote 100||6
iogurte desnatado|41|170|pote 170||3.8
iogurte|61|170|pote 170||4
requeijao light|180||sopa 30,sobremesa 15,cha 10||11
requeijao|257||sopa 30,sobremesa 15,cha 10||9.6
cottage|98||sopa 25||11
ricota|140||fatia 35,sopa 25||12.6
queijo minas,queijo branco|264||fatia 30||17.4
queijo,mussarela,mucarela,queijo prato|330||fatia 20||22.6
leite desnatado|35||sopa 15||3.4
leite semidesnatado|46||sopa 15||3.3
leite|61||sopa 15||3.2
leite em po|497||sopa 15||25.4
leite condensado|313||sopa 20||7.7
creme de leite|221||sopa 15||1.5
whey|400||scoop 30,sopa 15||77
banana|98|90|||1.3
maca|56|130|||0.3
mamao|40|150|fatia 170||0.5
laranja|45|150|||1
tangerina,mexerica,bergamota|45|120|||0.8
morango|30|12|xicara 150||0.9
manga|64|200|||0.4
uva|53|5|xicara 150||0.7
abacate|96|200|sopa 30||1.2
melancia|33||fatia 200||0.9
melao|29||fatia 150||0.7
abacaxi|48||fatia 80||0.9
pera|53|140|||0.6
kiwi|51|75|||1.3
limao|32|60|||0.9
fruta|60|130|||0.7
batata doce|90|150|||1.4
batata frita|267||||5
batata baroa,mandioquinha,baroa|80||||0.9
pure,pure de batata|100||sopa 30||2
batata,batata inglesa|52|140|||1.2
mandioca,aipim,macaxeira|125||||0.6
abobora|48||sopa 35||1.4
inhame|97||||2
vegetal,vegetais,legume,verdura|35||sopa 25||2
salada,alface,rucula,folhas|15||prato 80||1.3
brocolis|25||sopa 15||2.1
couve flor|20||sopa 20||1.2
couve|50||sopa 20||1.7
espinafre|25||sopa 25||2.9
cenoura|32|80|sopa 15||0.9
ervilha|75||sopa 20||5
milho|98|100|sopa 20||3.2
pimentao|24|100|||1
tomate|15|90|fatia 15||1.1
pepino|12||fatia 6||0.9
beterraba|40|80|sopa 20||1.3
abobrinha|18||sopa 20||1.1
berinjela|22||sopa 25||0.7
vagem|28||sopa 20||1.8
repolho|22||sopa 15||0.9
cebola|39|80|||1.7
alho|113|3|dente 3||7
azeite,oleo|884||sopa 13,sobremesa 8,cha 4,fio 5||0
manteiga|726||sopa 13,sobremesa 9,cha 5||0.4
margarina|600||sopa 13,sobremesa 9,cha 5||0
maionese|302||sopa 15,sobremesa 10,cha 5||0.6
acucar|387||sopa 12,sobremesa 8,cha 4||0
mel|309||sopa 20,sobremesa 13,cha 7||0
geleia|250||sopa 20,sobremesa 13,cha 7||0.3
chocolate|540||quadradinho 5,barra 90||7
doce de leite|306||sopa 20||5.5
pasta de amendoim|600||sopa 15,sobremesa 10,cha 6||25
castanha,castanhas,mix de castanhas,noz,nozes,amendoas,amendoa|600||sopa 15,punhado 20||18
sorvete|207||bola 60||3.5
bolo|320||fatia 60||5
biscoito,bolacha|440|6|||8
pizza|270||fatia 110||11
hamburguer|210|90|||13.2
linguica,calabresa,linguica de porco|296|60|||23.2
linguica de frango|244|60|||18.2
bacon|540||fatia 8||37
presunto|94||fatia 15||14
peito de peru|104||fatia 15||18
farofa|406||sopa 15||2.1
farinha de mandioca|361||sopa 15||1.6
pipoca|448|40|xicara 10||9.9
suco|45|200|||0.5
iogurte natural|51|170|pote 170||4.1
iogurte de morango|70|170|pote 170||2.7
leite fermentado,yakult|70|80|||1.9
achocolatado em po,nescau,toddy|401||sopa 15,sobremesa 10||4.2
petit suisse,danoninho|121|45|pote 45||5.8
queijo parmesao,parmesao|453||sopa 10||35.6
queijo minas meia cura|321||fatia 30||21.2
ovo frito,ovo de galinha frito|240|50|||15.6
gema|353|17|||15.9
acaraje|289|120|||8.3
arroz carreteiro|154||sopa 25,prato 300||10.8
baiao de dois|136||sopa 25,prato 300||6.2
barreado|165||concha 130,prato 300||18.3
bolinho de arroz|274|30|||8
charuto de repolho|78|80|||6.8
cuscuz paulista|142||fatia 100||2.6
dobradinha|125||concha 130,prato 300||19.8
estrogonofe de carne,strogonoff de carne,estrogonofe,strogonoff,strogonofe|173||concha 130,prato 300,sopa 25||15
estrogonofe de frango,strogonoff de frango,strogonofe de frango|157||concha 130,prato 300,sopa 25||17.6
feijao tropeiro|152||concha 100,prato 300,sopa 20||10.2
feijoada|117||concha 150,prato 350||8.7
macarrao a bolonhesa,espaguete a bolonhesa,macarronada|120||prato 300||4.9
manicoba|134||concha 130||10
salpicao|148||sopa 25||13.9
tabule|57||sopa 20||2
tacaca|47|300|||7
tapioca com manteiga|348|70|||0.1
vaca atolada|145||concha 130||5.1
vatapa|255||sopa 30||6
virado a paulista|307||prato 300||10.2
yakisoba|113||prato 350||7.5
coxinha,coxinha de frango|283|100|||9.6
mini coxinha|283|25|||9.6
croquete|347|40|||16.9
empada|358|55|||6.9
pastel,pasteis,pastel de carne|388|90|||10.1
pastel de queijo,pasteis de queijo|422|90|||8.7
quibe,kibe|254|80|||14.9
quibe assado,kibe assado|136|100|||14.6
batata chips,batata palha|543||sopa 8||5.6
bolo de chocolate|410||fatia 60||6.2
bolo de milho|311||fatia 60||4.8
bolo de aipim,bolo de mandioca|324||fatia 60||4.4
pacoca|487|20|||16
pe de moleque|503|20|||13.2
quindim|411|35|||4.7
rapadura|352||pedaco 20||1
maria mole|301|30|||3.8
goiabada|269||fatia 40||0.6
bananada|280|30|||2.2
pamonha|171|160|||2.6
canjica|112||concha 120,xicara 200||2.4
curau|78||xicara 200||2.4
cream cracker,biscoito cream cracker,bolacha cream cracker|432|7|||10.1
biscoito recheado,bolacha recheada|472|13|||6.4
wafer,biscoito wafer|502|8|||5.6
biscoito maisena,bolacha maisena,biscoito maria,bolacha maria|443|5|||8.1
pao de aveia|343|25|fatia 25||12.4
costela,costela bovina|373||||28.8
costela de porco,costelinha|402||||30.2
picanha|289|100|||26.4
fraldinha|338|100|||24.2
cupim|330|100|||28.6
musculo|194|100|sopa 20||31.2
lagarto|222|100|||32.9
acem|215|100|||27.3
figado|225|100|||29.9
almondega|272|30|||18.2
carne seca|313||sopa 20||26.9
charque|263||sopa 20||36.4
lingua|315|100|||21.4
pernil|262|100|||32.1
peru|163|100|||26.2
frango a milanesa,file de frango a milanesa,frango empanado|221|120|file 120||28.5
bacalhau|136|120|||29
mortadela|269||fatia 15||12
salame|398||fatia 8||25.8
tofu|64||fatia 40||6.6
leite de soja|39||||2.4
toucinho,torresmo|697||sopa 10||27.3
acai|110|300|copo 300||0.7
polpa de acai,acai puro|58|100|||0.8
acerola|33|10|||0.9
ameixa|53|40|||0.8
banana da terra|128|120|||1.4
banana nanica|92|100|||1.4
caju|43|90|||1
caqui|71|110|||0.4
carambola|46|120|||0.9
seriguela,ciriguela|76|15|||1.4
figo|41|55|||1
goiaba|54|170|||1.1
graviola|62||||0.8
jabuticaba|58|5|||0.6
jaca|88|12|||1.4
maracuja|68|50|||2
pessego|36|100|||0.8
pinha,fruta do conde|88|100|||1.5
pitanga|41|5|||0.9
roma|56|100|||0.4
tamarindo|276|10|||3.2
umbu|37|20|||0.8
coco,coco ralado|406||sopa 8,pedaco 20||3.7
quiabo|30||sopa 20||1.9
chuchu|17||sopa 20||0.7
jilo|27|40|||1.4
acelga|21||||1.4
agriao|17||||2.7
rabanete|14|20|||1.4
palmito|23|20|||1.8
cara|78||||1.5
mandioca frita,aipim frito,macaxeira frita|300||||1.4
polenta,angu|103||fatia 60,sopa 30||2.3
azeitona|137|4|||0.9
azeitona preta|194|4|||1.2
amendoim,pasta de amendoim caseira|606||punhado 20,sopa 15||22.5
castanha de caju|570|2.5|punhado 20||18.5
castanha do para,castanha do brasil|643|4|punhado 20||14.5
caldo de cana,garapa|65|300|||0
agua tonica|31|350|||0
isotonico,gatorade|26|500|||0
leite de coco|166||sopa 15||1
chantilly|315||sopa 10||0.5
shoyu,molho shoyu|61||sopa 15||3.3
cachaca,pinga|216|50|scoop 50||0
agua de coco|22|300|||0
coca zero,refrigerante zero,agua com gas,agua|0|350|||0
coca,refrigerante,refri,guarana|42|350|||0
cerveja|43|350|||0.4
vinho|83||taca 150||0.1
cafe com leite|31|200|||1.7
cafe|1|50|||0.1
cha|1|200|||0
creatina|0|5|||0`;
const MORE=`lasanha,lasanha a bolonhesa|150|300|prato 300,fatia 250,pedaco 250||8
nhoque|130||prato 250||3
risoto|140||prato 250,sopa 25||4
panqueca|190|90|||9
frango a parmegiana,file de frango a parmegiana,bife a parmegiana,file a parmegiana,parmegiana|215|200|file 200||17
moqueca|110||concha 130,prato 300||13
escondidinho|150||prato 300,sopa 30||8
sopa de legumes,sopa de carne,sopa de feijao|50||concha 130,prato 300||2.5
canja,caldo verde|60||concha 130,prato 300||4
esfiha,esfirra|240|80|||9
enroladinho,salgado assado|300|80|||9
misto quente|270|110|||14
sanduiche natural|220|150|||11
x burger,cheeseburger|260|180|||14
x salada|240|200|||13
x tudo|250|320|||13
cachorro quente,hot dog|250|150|||9
salsicha|270|50|||12
nuggets,nugget|270|20|||15
sushi|145|25|||6
sashimi|140|15|||22
temaki|160|130|||9
salgadinho,doritos,ruffles|500||||6.5
brigadeiro,beijinho|370|20|||5
bombom,trufa|530|20|||6
ovo de pascoa|540|200|||7
pudim|230||fatia 100||6
torta,torta de limao,cheesecake|300||fatia 100||5
torta de frango,torta salgada|250||fatia 120||10
sonho|320|90|||6
pao de mel|380|40|||5
panetone,chocotone|370||fatia 80||7
picole|130|60|||2
gelatina|62|110|pote 110||1.4
arroz doce|150||xicara 200,sopa 25||3.5
mingau|100||xicara 200,prato 250||4
vitamina de banana,vitamina|85|300|copo 300||3
achocolatado,leite com achocolatado|80|200|copo 200||2.8
croissant|400|60|||8
bisnaguinha|300|20|||8
pao de hamburguer,pao de hot dog|280|60|||8.5
pao sirio,wrap,tortilha|290|45|||9
pao de alho|330|60|||8
pao de batata|280|60|||8
cereal matinal,sucrilhos|365||xicara 30||7
barra de cereal|390|22|barra 22||5
barra de proteina|370|45|barra 45||30
cream cheese|290||sopa 25||6
queijo coalho|330|60|||22
provolone|350||fatia 20||25
atum em oleo|166||lata 120||26.2
pate|240||sopa 20||10
lula,polvo|120||||18
soja,proteina de soja|140||sopa 20||14
cogumelo,champignon|25||||3
uva passa|300||sopa 15||3
ameixa seca|240|8|||2.2
tamara|280|8|||2.5
salada de fruta|60||xicara 150||0.8
salada de maionese|150||sopa 40||2
ketchup|110||sopa 15||1
mostarda|70||sopa 15||4
molho de tomate|40||sopa 20,concha 80||1.4
molho branco|130||sopa 20,concha 80||4
energetico|45|250|lata 250||0
vodka,whisky,uisque,gin|230|50|scoop 50||0
caipirinha|130|300|copo 300||0
espumante|80||taca 120||0.1
chopp,chope|43|300|||0.4`;
const FOODS=(FOODS_TEXT+'\n'+MORE).split('\n').flatMap(l=>{const[n,k,u,m,raw,pr]=l.split('|');const f={k:+k,p:+pr,u:+u||0,raw:+raw||0,m:Object.fromEntries((m||'').split(',').filter(Boolean).map(x=>x.split(' ')).map(([a,b])=>[a,+b]))};return n.split(',').map(w=>({...f,name:w,re:new RegExp('\\b'+w.split(' ').map(plural).join(' ')+'\\b')}))});
const MEAS={sopa:15,sobremesa:10,cha:5,concha:100,escumadeira:80,fatia:25,xicara:200,copo:200,taca:150,scoop:30,file:120,pote:170,lata:350,punhado:20,prato:200,fio:5,dente:3,bola:60,barra:25,quadradinho:5,pedaco:80,porcao:100};
const strip=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-‐–]/g,' ').replace(/[oa]es\b/g,'ao').replace(/ais\b/g,'al');
const find=t=>{let b=null;for(const f of FOODS){const m=f.re.exec(t);if(m&&(!b||m.index<b.i||(m.index===b.i&&m[0].length>b.n)))b={f,i:m.index,n:m[0].length}}return b};
const findFood=t=>{const b=find(t);return b&&b.f};
// Every food of a text, in order. A name already read is covered, so "pão de queijo" is not also "queijo".
const scan=t=>{const out=[];for(let s=t,b;(b=find(s));){out.push(b);s=s.slice(0,b.i)+'#'.repeat(b.n)+s.slice(b.i+b.n)}return out};
// The foods after the first one that the line does not count. Not missing: a low-calorie food, a flavour or kind
// ("suco de laranja", "queijo mussarela"), an option ("frango ou carne") and a food left out ("sem açúcar").
const KIND=/^(queijo|carne|carne bovina|peixe|fruta|biscoito|bolacha|whey|sorvete|suco|bolo|picole|pizza|torta|geleia)$/;
const left=(t,fs)=>fs.filter((b,j)=>{
  if(!j||b.f.k<=50)return false;
  const a=fs[j-1],gap=t.slice(a.i+a.n,b.i);
  if(/\b(sem|zero|ou|sabor)\s+([a-z]+\s+)?$/.test(gap)||(gap===' '&&KIND.test(a.f.name)))return false;
  return a.f.name==='salada'||/\b(e|com|mais)\b/.test(gap)||!/^(\s+[a-z]+){0,2}\s+(de|do|da|dos|das)\s+$/.test(gap);
}).map(b=>b.f);
// The food as the person wrote it: "feijão", not "feijao".
const say=(line,f)=>{
  const ws=line.split(/[^\p{L}\d]+/u).filter(Boolean),ns=ws.map(strip),n=f.name.split(' ').length,i=ns.findIndex((_,i)=>{const m=f.re.exec(ns.slice(i,i+n).join(' '));return m&&m[0]===ns.slice(i,i+n).join(' ')});
  return i<0?f.name:ws.slice(i,i+n).join(' ').toLowerCase();
};
const WORDS={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,meia:.5,meio:.5};
const N='(\\d+(?:[.,]\\d+)?)',W=Object.keys(WORDS).join('|'),nu=x=>WORDS[x]||+x.replace(',','.');
const COUNT=`(\\d+(?:[.,]\\d+)?|\\b(?:${W}))`,NEXT='(?=\\d|(?:um|uma|mei[ao])\\s)';
const WEIGHT=new RegExp(N+'(?:\\s*(?:a|ate)\\s*'+N+')?\\s*(kg|g|gr|gramas?|ml|l|litros?)\\b');
const BEFORE=new RegExp(COUNT+'\\s*(?:x|[a-z]+\\s+de)\\s*$'),FIRST=new RegExp(COUNT+'\\b');
// One way to write each amount: no percentage, "1.500 g" = 1500, "110-120" = "110 a 120", "1 e meia" and "1 1/2" = 1.5.
const prep=s=>strip(s.replace(/½/g,' 1/2').replace(/¼/g,' 1/4').replace(/¾/g,' 3/4').replace(/(\d)\s*[-‐–]\s*(?=\d)/g,'$1 a '))
  .replace(/\d+(?:[.,]\d+)?\s*%/g,' ')
  .replace(/\b(\d{1,3})\.(\d{3})(?=\s*(?:g|gr|gramas?|ml|k?cal|calorias?)\b)/g,'$1$2')
  .replace(new RegExp(`\\b(\\d+|${W})\\s+duzias?\\b`,'g'),(m,a)=>nu(a)*12+' unidades')
  .replace(/\b(\d+)\s+(\d)\s*\/\s*(\d)\b/g,(m,a,b,c)=>+c?+a+b/c:m)
  .replace(new RegExp(`\\b(\\d+|${W})\\s+e\\s+mei[ao]\\b`,'g'),(m,a)=>nu(a)+.5)
  .replace(new RegExp(`\\b(\\d+|${W})\\s+([a-z]+)\\s+e\\s+mei[ao](?=\\s+de\\b|\\s*(?:$|[,;(+]))`,'g'),(m,a,b)=>nu(a)+.5+' '+b);
// "110 g de frango com 5 g de azeite", "a, 80 g de b" and "a / 80 g de b": one part per food with its own amount.
const parts=t=>t.replace(/([a-z)])\s*[,/]\s*(?=\d)/g,'$1, ')
  .replace(new RegExp('^([^,;:]*?)\\s+com\\s+'+NEXT),(m,a)=>findFood(a)||WEIGHT.test(a)?a+', ':'') // "1 omelete com 2 ovos": a title
  .replace(new RegExp('\\s+com\\s+'+NEXT,'g'),', ')
  .split(new RegExp('[,;:]\\s+|\\s\\+\\s|\\s+e\\s+'+NEXT)).filter(y=>y.trim());
// One part of a line: "110 g de frango", "3 ovos". Returns { kcal, prot }, or { why }: 'food' (not in the table) or 'qty' (no weight known).
// Also `f` (the food counted), `more` (foods with no amount of their own) and `bare` (a high number with no unit: "frango 110").
function calcPart(t,name){
  const w=WEIGHT.exec(t);
  const meas=/\b(?:colher(?:es)?(?: \(?(?:de )?|\s+)(sopa|sobremesa|cha))\b/.exec(t),other=meas?null:/\b(concha|escumadeira|fatia|xicara|copo|taca|scoop|dose|file|pote|lata|punhado|prato|fio|dente|bola|barra|quadradinho|pedaco|porcao|porcoe)s?\b/.exec(t);
  const rest=meas?t.replace(meas[0],' '):t.replace(/\bxicaras? de cha(?= de\b)/,'xicara');
  const f=/\b(coca|refri|refrigerante|guarana)\b.*\b(zero|light|diet|sem acucar)\b/.test(t)?findFood('coca zero'):findFood(rest)||(other&&findFood(t))||(name&&findFood(name));
  if(!f)return{why:'food'};
  const more=left(rest,scan(rest)),qty={why:'qty',f,more};
  const k=/\bcr[ua]s?\b/.test(t)&&f.raw?f.raw:f.k,res=g=>({kcal:g*k/100,prot:g*(f.k?f.p*k/f.k:f.p)/100,f,more});
  if(w){
    let g=w[2]?(nu(w[1])+nu(w[2]))/2:nu(w[1]);if(/^(kg|l)/.test(w[3]))g*=1000;
    // "2 files de 120 g", "2 x 120 g", "2 files (120 g cada)": the weight is of each one.
    const pre=t.slice(0,w.index),c=BEFORE.exec(pre)||(/^\s*cada\b/.test(t.slice(w.index+w[0].length))&&FIRST.exec(pre));
    return res(c?g*nu(c[1]):g);
  }
  // A package has no known weight, and a whole cake is not one slice.
  if(/\b(pacote|cacho|cartela|caixa|saco|marmita|travessa)s?\b|\b(pizza|bolo|torta|pudim|pao)s?\b.*\binteir/.test(t))return qty;
  const fr=/(\d+)\s*\/\s*(\d+)/.exec(t),d=new RegExp(N+'(?:\\s*(?:a|ate)\\s*'+N+')?').exec(t),wd=new RegExp(`\\b(${W})\\b`).exec(t);
  const q=fr&&+fr[2]?fr[1]/fr[2]:d?(d[2]?(nu(d[1])+nu(d[2]))/2:nu(d[1])):wd?WORDS[wd[1]]:null;
  if(q===null)return f.k<=50?{kcal:0,f,more}:qty;
  let key=meas?meas[1]:other?other[1].replace('porcoe','porcao').replace('dose','scoop'):'',g=key?f.m[key]||MEAS[key]:f.u;
  if(key==='concha'&&/pequena/.test(t))g*=.8;
  const v=g?res(q*g):qty;
  if(q>=20&&d&&!key&&!/\b(un|und|unid|unidades?)\b/.test(t)&&(!g||v.kcal>1000))v.bare=d[2]||d[1];
  return v;
}
function calcLine(line,name){
  const t=prep(line),x=/(\d+(?:[.,]\d+)?)\s*(?:k?cal|calorias?)\b/.exec(t);if(x){
    const y=/(\d+(?:[.,]\d+)?)\s*g\s*(?:de\s*)?prot/.exec(t),c=/\bcada\b/.test(t.slice(x.index))&&FIRST.exec(t.slice(0,x.index)),n=c?nu(c[1]):1;
    return{kcal:nu(x[1])*n,prot:y?nu(y[1])*n:calcPart(t.replace(x[0],' '),'').prot||0}}
  // The name of the meal is the food only when no part of the line has one.
  const read=nm=>parts(t).map(y=>({...calcPart(y,nm),y}));
  let rs=read('');if(name&&rs.every(v=>v.why==='food'))rs=read(name);
  // A part with no food and no number is only a title or a comment: "Sanduíche: ...".
  const useful=rs.filter(v=>!(v.why==='food'&&rs.length>1&&!/\d/.test(v.y))),bad=useful.find(v=>v.why);
  return{kcal:rs.reduce((a,v)=>a+(v.kcal||0),0),prot:rs.reduce((a,v)=>a+(v.prot||0),0),
    foods:rs.filter(v=>!v.why).map(v=>({name:say(line,v.f),kcal:v.kcal,prot:v.prot||0})),
    missed:rs.flatMap(v=>[...(v.why==='qty'?[v.f]:[]),...(v.more||[])]).map(f=>say(line,f)),bare:(rs.find(v=>v.bare)||{}).bare,
    why:useful.length?bad&&bad.why:'food'};
}
// Every food of the line was counted, and no number is in doubt.
const whole=l=>!l.why&&!l.bare&&!(l.missed||[]).length;
const calcMeal=(items,name)=>{const ls=items.map(x=>calcLine(x,strip(name||'')));return{ls,sum:Math.round(ls.reduce((a,l)=>a+l.kcal,0)/5)*5,prot:Math.round(ls.reduce((a,l)=>a+(l.prot||0),0)),ok:ls.every(l=>!l.why),full:ls.every(whole)}};
// Usual portions for a food typed without an amount: "frango" gives "1 filé de frango", "100 g de frango"...
const SAY={file:'filé',fatia:'fatia',concha:'concha',prato:'prato',xicara:'xícara',copo:'copo',lata:'lata',taca:'taça',pote:'pote',scoop:'scoop',punhado:'punhado',quadradinho:'quadradinho',barra:'barra',bola:'bola',sopa:'colher de sopa',sobremesa:'colher de sobremesa'};
const portions=line=>{
  // Only the food: "1 pacote de bolacha" and "colher de arroz" lose the amount.
  const t=line.trim().replace(/^(?:(?:\d+(?:[.,]\d+)?|uma?|dois|duas|meia|meio)\s+)?(?:(?:colher(?:es)?(?:\s+de\s+(?:sopa|sobremesa|ch[aá])(?=\s+de\s))?|x[ií]caras?|copos?|pratos?|pacotes?|cachos?|cartelas?|caixas?|sacos?|fatias?|peda[cç]os?)\s+(?:de\s+)?)?/i,'').replace(/\s+inteir[oa]s?$/i,''),ps=parts(prep(t)),f=ps.length===1&&findFood(ps[0]);if(!f)return[];
  const ms=Object.keys(SAY).filter(k=>f.m[k]);
  return[...(f.u&&!f.m.file&&!f.m.fatia?['1 '+t]:[]),...ms.slice(0,3).map(k=>`1 ${SAY[k]} de ${t}`),`50 g de ${t}`,`100 g de ${t}`,`150 g de ${t}`].filter(o=>!calcLine(o,'').why);
};
// "frango 110" gives "frango 110 g" and "frango 110 unidades".
const asGrams=line=>{
  const b=calcLine(line,'').bare;if(!b)return[];
  const re=new RegExp('\\b'+b.replace('.','\\.')+'\\b(?!\\s*(?:g|gr|gramas?|ml|unid[a-z]*)\\b)');
  return[' g',' unidades'].map(u=>line.trim().replace(re,b+u)).filter(o=>{const l=calcLine(o,'');return!l.why&&!l.bare});
};
return{calcLine,calcMeal,portions,asGrams,whole,FOODS};
})();
if(typeof module!=='undefined')module.exports=Foods;
