/**
 * Everyday English words for the Random Word Generator, chosen by hand: no
 * proper names, no slurs, nothing a classroom game could not use. Each word is
 * listed under the part of speech it is most used as, and appears only once.
 */
const list = (text: string) => text.trim().split(/\s+/);

export const NOUNS = list(`
acorn airport album anchor ankle apple apron arrow artist atlas attic aunt autumn avenue
baker balcony balloon banana bandage barn basket battery beach bean beard bedroom beetle bell bench bicycle blanket blossom boat bone book boot bottle bowl bracelet branch bread breakfast brick bridge brother bucket builder bus butter button
cabbage cable cactus cake calendar camel camera candle canoe canyon carpet carrot castle cat ceiling chair chalk cheese cherry chess chicken chimney church cinema circle city classroom clock cloud coat coffee coin comet compass computer cookie copper corner cotton cousin cow crayon cricket crown cupboard curtain cushion
daisy dancer daughter dentist desert desk dessert diamond dictionary dinner doctor dog doll dolphin donkey door dragon drawer dream drum duck
eagle ear earring elbow elephant engine envelope evening
farmer feather fence festival field finger fireplace fish flag flame flower flute forest fork fountain fox friend frog fruit furniture
galaxy garage garden gate ghost giant giraffe glacier glass glove goat grape grass guitar
hammer handle harbour hat hedgehog helmet hill holiday honey horse hospital hotel house
iceberg insect iron island ivy
jacket jam jar jelly jewel journey judge juice jungle
kangaroo kettle key keyboard king kitchen kite kitten knee knife knot
ladder lake lamp lantern leaf lemon letter library lighthouse lion lizard lunch
machine magnet mango map marble market mattress meadow medal melon mirror monkey moon mosquito mountain mouse museum mushroom
napkin necklace needle neighbour nest newspaper night noodle nose notebook nurse
oak ocean octopus office onion orange orchard oven owl
paint painter palace pancake paper parachute parrot passenger path peach peanut pebble pencil pepper piano picnic picture pillow pilot pirate pizza planet plate pocket pond potato prince puppet puppy puzzle pyramid
quarry queen question quilt quiz
rabbit radio railway rain rainbow raincoat recipe restaurant ribbon rice ring river road robot rocket roof rope rose
sailor salad sand sandwich scarf school scissors season secret shadow shark sheep shelf shell ship shirt shoe shoulder singer sister skeleton sky snail snake snow soap sock soldier song soup spider spoon squirrel stadium staircase star station statue stone storm story street suitcase summer sunflower sweater sword
table tailor tea teacher telescope tent theatre thumb thunder ticket tiger toast toe tomato tooth torch towel tower town toy tractor train treasure tree triangle trophy trumpet tunnel turtle
umbrella uncle unicorn uniform university
valley vase vegetable vehicle village violin volcano
wagon waiter wallet waterfall whale wheel whistle window wing winter wizard wolf woodpecker wool
yacht yogurt zebra zipper zoo
`);

export const VERBS = list(`
accept achieve admire admit agree allow announce answer appear arrange arrive ask attach avoid
bake balance become begin believe bend blink boil borrow bounce bow breathe bring brush build bury buy
calculate call carry carve catch celebrate chase chat cheer choose chop clap clean climb close collect compare complain cook copy cough count crawl create cry
dance decide decorate deliver describe dig disappear discover dive divide draw drift drink drive drop
earn eat encourage enjoy escape examine explain explore
fall feed feel fetch fight fill find finish fix float fly fold follow forget forgive freeze frown
gather give glow grab greet grow guess
hang hear help hesitate hide hop hug hum hunt hurry
imagine improve include invent invite
join juggle jump keep kick kneel knit knock know
laugh launch lead lean learn leave lend lift listen lose
march measure meet melt mend mix move
nap navigate nod notice
obey observe offer open order organise
pack paddle pause peel persuade plan plant play polish pour practise prepare pretend promise protect pull push
read receive recognise recycle refuse relax remember remove repair repeat reply rescue rest return ride rinse roll row rub rush
sail save scatter scratch search sell send share shiver shout shrink sigh sing sit skip slide slip smile sneeze solve sort speak spin splash stack stand stare start steal stir stretch sweep swim swing
take talk taste teach tease think throw tidy tie touch trade travel trip trust try
understand unlock unwrap vanish visit vote
wait wake walk wander wash watch water wave wear weigh whisper win wink wipe wonder work wrap write
yawn yell zoom
`);

export const ADJECTIVES = list(`
able afraid amazing ancient angry annoyed asleep average awake awkward
bald basic beautiful better bitter blank blind blue blunt bold bored brave brief bright broken brown bumpy busy
calm careful careless cheap cheerful chilly clever cloudy clumsy cold colourful comfortable common confused cool cosy crisp crooked crowded cruel curious curly cute
damp dangerous dark dead deep delicate delicious different difficult dirty dizzy double dry dull dusty
eager early easy elegant empty enormous equal excited expensive
fair faithful famous fancy fast fierce final flat fluffy foggy foolish formal fresh friendly frozen full funny fuzzy
gentle gigantic glad gloomy golden good graceful grateful greedy green grumpy
hairy handsome happy hard harmless healthy heavy helpful hidden hollow honest hot huge humble hungry
icy ideal impatient important impossible innocent invisible itchy
jealous jolly juicy kind
large late lazy light likely lively lonely long loose loud lovely lucky
magic massive mature messy mighty modern muddy musical mysterious
narrow natural neat nervous new nice noisy normal
odd old ordinary original outdoor
pale patient peaceful perfect plain playful pleasant polite poor popular powerful precious pretty proud purple puzzled
quick quiet
rare raw ready real red reliable rich ripe rocky rotten rough round rude rusty
sad safe salty scary selfish serious shaky shallow sharp shiny short shy silent silly simple sleepy slimy slippery slow small smart smooth soft solid sour spicy spotty square stale steep sticky stormy straight strange strict strong stubborn sunny sweet
tall tame tasty tender terrible thick thin thirsty tight tiny tired tough tricky
ugly unhappy unique unusual useful useless
vast violent warm weak wealthy weird wet white wicked wide wild windy wise wonderful wooden worried wrong
yellow young zigzag
`);
