const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const W = 960;
const H = 600;
const $ = id => document.getElementById(id);

const player = {
  x: 480,
  y: 425,
  speed: 2.5,
  dir: 'down',
  moving: false,
  step: 0
};

let scene = 'bedroom';
let keys = {};
let dialogueOpen = false;
let hasKey = false;
let foundClue = false;
let discovered = ['bedroom'];
let npcTalk = {};
let toastTimer;

const rooms = {
  bedroom: {
    title: "IMAAN'S BEDROOM",
    objective: 'Maybe the city is still awake.',
    objects: [
      {x:110,y:235,w:180,h:125,label:'BED',desc:'Your bed is a soft island of blankets and dark pillows. Rain taps against the window.'},
      {x:345,y:145,w:175,h:85,label:'WINDOW',desc:'The city glows beyond the rain-streaked glass. Somewhere in the distance, a train slides between buildings.'},
      {x:675,y:220,w:135,h:95,label:'DESK',desc:'Your laptop is still open. A message blinks on the screen: “If you want to find the old garden, follow the blue signs.”',action:'clue'},
      {x:760,y:400,w:105,h:130,label:'WARDROBE',desc:'Your favourite clothes, mostly black. The leather jacket is hanging right at the front.',action:'wardrobe'},
      {x:425,y:525,w:110,h:55,label:'APARTMENT DOOR',desc:'The hallway smells faintly of rain and someone’s late-night takeaway.',action:'street'}
    ]
  },

  street: {
    title: 'NEON DISTRICT · 11:48 PM',
    objective: 'The city is louder after midnight.',
    objects: [
      {x:65,y:145,w:190,h:160,label:'APARTMENT',desc:'Your apartment, high above the street. A warm square of light in a city full of strangers.',action:'bedroom'},
      {x:350,y:145,w:190,h:160,label:'MOONLIGHT CAFÉ',desc:'A narrow café with steamed-up windows, late-night music and a warm pink sign.',action:'cafe'},
      {x:680,y:145,w:205,h:160,label:'NIGHT MARKET',desc:'A row of tiny stalls selling records, old cameras and things with no obvious purpose.',action:'market'},
      {x:80,y:415,w:150,h:100,label:'METRO ENTRANCE',desc:'The last train is delayed. The platform lights flicker below.',action:'metro'},
      {x:390,y:420,w:150,h:100,label:'BLUE ALLEY',desc:'A blue symbol is painted on the brickwork. It matches the message on your laptop.',action:'alley'},
      {x:720,y:420,w:155,h:100,label:'ROOFTOP STAIRS',desc:'A metal staircase climbs toward the rooftops.',action:'roof'}
    ]
  },

  cafe: {
    title: 'MOONLIGHT CAFÉ',
    objective: 'A little warmth in the middle of the city.',
    objects: [
      {x:75,y:150,w:190,h:100,label:'COUNTER',desc:'The barista is making one last coffee. The air smells like cinnamon and espresso.'},
      {x:330,y:270,w:125,h:85,label:'WINDOW TABLE',desc:'Rain trails down the glass. You can see the neon signs reflected in every puddle.'},
      {x:650,y:240,w:140,h:90,label:'RECORD PLAYER',desc:'An old record turns slowly. A dreamy guitar line fills the café.'},
      {x:425,y:525,w:110,h:55,label:'EXIT',desc:'Back to the neon district.',action:'street'}
    ]
  },

  market: {
    title: 'NIGHT MARKET',
    objective: 'Every stall has a story.',
    objects: [
      {x:100,y:190,w:170,h:130,label:'RECORD STALL',desc:'Crates of second-hand records. One sleeve has a handwritten note tucked inside.'},
      {x:390,y:190,w:170,h:130,label:'ODD CURIOS',desc:'Old cameras, broken watches and tiny glass animals.'},
      {x:690,y:190,w:170,h:130,label:'FLOWER STALL',desc:'Blue and violet flowers glow beneath a strip of ultraviolet light.'},
      {x:425,y:525,w:110,h:55,label:'EXIT',desc:'Back to the neon district.',action:'street'}
    ]
  },

  metro: {
    title: 'UNDERGROUND · PLATFORM 02',
    objective: 'The train is late. Of course it is.',
    objects: [
      {x:100,y:170,w:760,h:100,label:'TRAIN TRACKS',desc:'A distant rumble rolls through the tunnel. A train rushes past in a blur of light.'},
      {x:170,y:350,w:170,h:80,label:'BENCH',desc:'Someone has scratched a tiny star into the metal.'},
      {x:425,y:525,w:110,h:55,label:'STAIRS',desc:'Back up to the street.',action:'street'}
    ]
  },

  alley: {
    title: 'THE BLUE ALLEY',
    objective: 'You followed the sign. Now what?',
    objects: [
      {x:90,y:140,w:190,h:150,label:'GRAFFITI',desc:'A glowing blue flower is painted across the wall. Beneath it: “The quiet place is behind the old glass.”'},
      {x:380,y:180,w:170,h:110,label:'OLD GLASS',desc:'A greenhouse door is hidden behind a sheet of cracked glass.',action:'garden'},
      {x:425,y:525,w:110,h:55,label:'EXIT',desc:'Back to the neon district.',action:'street'}
    ]
  },

  garden: {
    title: 'THE HIDDEN GLASS GARDEN',
    objective: 'A secret pocket of quiet.',
    objects: [
      {x:120,y:160,w:180,h:150,label:'FOUNTAIN',desc:'Rainwater gathers in the old stone fountain. Tiny lights drift above it like fireflies.'},
      {x:390,y:150,w:180,h:160,label:'GLASSHOUSE',desc:'Plants have grown through the cracked tiles. The city noise feels impossibly far away.'},
      {x:690,y:180,w:150,h:130,label:'OLD TREE',desc:'Someone carved a message into the bark: “You made it here. That is enough.”',action:'memory'},
      {x:425,y:525,w:110,h:55,label:'EXIT',desc:'Back to the blue alley.',action:'alley'}
    ]
  },

  roof: {
    title: 'ROOFTOPS',
    objective: 'The whole city is breathing below you.',
    objects: [
      {x:110,y:180,w:180,h:100,label:'WATER TANK',desc:'The metal tank vibrates softly in the wind.'},
      {x:390,y:170,w:180,h:120,label:'ROOFTOP EDGE',desc:'A sea of windows, signs and moving headlights stretches to the horizon.'},
      {x:700,y:180,w:150,h:100,label:'NEON SIGN',desc:'A broken sign buzzes blue and pink. You can see your reflection in the wet metal.'},
      {x:425,y:525,w:110,h:55,label:'STAIRS',desc:'Back to the street.',action:'street'}
    ]
  }
};

const npcs = {
  street: [
    {
      x:570,y:355,name:'MIKA',coat:'#9b597e',hair:'#211c32',
      lines:[
        'You look like you’re searching for something.',
        'The blue signs? I’ve seen one near the old alley.',
        'There’s a greenhouse hidden back there. People forget it exists.'
      ]
    },
    {
      x:290,y:365,name:'NOAH',coat:'#426a83',hair:'#262239',
      lines:[
        'The café stays open late. Best place in this district.',
        'I collect old records. They sound warmer somehow.'
      ]
    }
  ],

  cafe: [
    {
      x:555,y:385,name:'SOFIA',coat:'#9a617c',hair:'#31243b',
      lines:[
        'I come here when the city gets too loud.',
        'That record is my favourite. It reminds me of summer rain.'
      ]
    }
  ],

  market: [
    {
      x:570,y:390,name:'JULES',coat:'#536c83',hair:'#211d31',
      lines:[
        'Everything here has been somewhere before.',
        'That’s why I like old things. They carry stories.'
      ]
    }
  ],

  alley: [
    {
      x:690,y:390,name:'THE STRANGER',coat:'#665184',hair:'#171723',
      lines:[
        'You found the sign. Most people walk straight past it.',
        'Look for the old glass. The garden is waiting.'
      ]
    }
  ]
};

function randGlow(x,y,r,color,a=1) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.shadowBlur = r;
  ctx.shadowColor = color;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x,y,Math.max(1,r/8),0,Math.PI*2);
  ctx.fill();
  ctx.restore();
}

function rect(x,y,w,h,c) {
  ctx.fillStyle = c;
  ctx.fillRect(x,y,w,h);
}

function glowText(t,x,y,size,color) {
  ctx.save();
  ctx.font = `bold ${size}px "DM Mono",monospace`;
  ctx.textAlign = 'center';
  ctx.shadowColor = color;
  ctx.shadowBlur = 13;
  ctx.fillStyle = color;
  ctx.fillText(t,x,y);
  ctx.restore();
}

function drawRain() {
  ctx.save();
  ctx.strokeStyle = '#9bbdff';
  ctx.globalAlpha = .2;
  ctx.lineWidth = 1;

  for(let i=0;i<100;i++) {
    let x=(i*97+Date.now()*.12)%W;
    let y=(i*61+Date.now()*.42)%H;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x-5,y+13);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBedroom() {
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#28223c');
  g.addColorStop(1,'#151725');
  ctx.fillStyle=g;
  ctx.fillRect(0,0,W,H);

  rect(0,0,W,92,'#191b2b');
  rect(0,90,W,8,'#51415f');
  rect(0,98,W,H-98,'#29283b');

  for(let x=0;x<W;x+=48) {
    for(let y=100;y<H;y+=48) {
      ctx.strokeStyle='#ffffff0b';
      ctx.strokeRect(x,y,48,48);
    }
  }

  // Rug
  rect(275,300,410,240,'#42314b');
  rect(285,310,390,220,'#352a43');
  ctx.strokeStyle='#9b638a66';
  ctx.strokeRect(300,325,360,190);

  // Bed
  rect(75,205,220,160,'#171a2b');
  rect(88,190,205,165,'#65516d');
  rect(100,200,180,48,'#d3b6d0');
  rect(100,255,180,90,'#42354f');
  rect(108,210,65,38,'#b6a0c0');
  rect(185,210,75,38,'#a68eaf');

  // Window
  rect(350,115,250,128,'#100f20');
  rect(360,125,230,108,'#152344');

  for(let i=0;i<7;i++) {
    rect(370+i*34,135,2,88,'#68729b55');
  }

  rect(360,195,230,38,'#ff4fa322');
  glowText('NIGHT CITY',475,108,10,'#8b9de8');
  drawRain();

  // Desk
  rect(675,205,190,110,'#181a2a');
  rect(690,190,160,20,'#80627f');
  rect(720,155,100,7,'#63e8f2');
  rect(720,155,100,40,'#63e8f21c');
  rect(740,168,62,30,'#101827');
  rect(746,173,50,20,'#a2eaff');
  rect(746,173,50,20,'#a2eaff33');

  // Chair
  rect(730,320,70,65,'#28253a');
  rect(740,380,8,30,'#77708b');
  rect(790,380,8,30,'#77708b');

  // Wardrobe
  rect(760,410,120,145,'#171a2a');
  rect(768,418,104,130,'#55415f');
  rect(820,418,3,130,'#b68aa9');
  randGlow(812,480,9,'#ff4fa3',.8);

  // Posters
  rect(65,110,95,70,'#16182a');
  glowText('NO SIGNAL',112,150,9,'#ff70ba');
  rect(190,120,100,55,'#151c32');
  glowText('★ 199X',240,154,10,'#63e8f2');

  // Door
  rect(430,505,100,95,'#171927');
  rect(438,513,84,87,'#59435e');
  randGlow(510,560,10,'#ff4fa3');
}

function drawStreet() {
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#10152b');
  sky.addColorStop(.55,'#24213c');
  sky.addColorStop(1,'#171b2b');
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,W,H);

  // Distant skyline
  for(let i=0;i<15;i++) {
    let x=i*70-15;
    let h=100+(i*47%170);
    rect(x,250-h,55,h,'#171c32');

    for(let yy=270-h;yy<245;yy+=22) {
      for(let xx=x+9;xx<x+48;xx+=17) {
        if((xx+yy+i)%3) {
          rect(xx,yy,5,8,(i%2?'#5c5b91':'#a35b91')+'88');
        }
      }
    }
  }

  // Road
  rect(0,325,W,275,'#151827');
  rect(0,325,W,5,'#52506d');
  rect(0,510,W,3,'#5d526e');

  for(let i=0;i<8;i++) {
    rect(i*145+25,420,70,3,'#e8b6d255');
  }

  // Buildings
  building(35,150,220,180,'#352c4a','APARTMENTS','#ff4fa3');
  building(365,150,210,180,'#302d4b','MOONLIGHT','#ff4fa3');
  building(700,150,220,180,'#252e49','NIGHT MARKET','#63e8f2');

  // Puddles
  for(let i=0;i<13;i++) {
    ctx.fillStyle=i%2?'#ff4fa322':'#63e8f222';
    ctx.beginPath();
    ctx.ellipse(i*83+20,560+(i%3)*10,35,5,0,0,Math.PI*2);
    ctx.fill();
  }

  // Lamps
  for(let x of [300,640]) {
    rect(x,260,4,120,'#4c4c69');
    randGlow(x+2,260,26,'#63e8f2',.8);
  }

  drawRain();
}

function building(x,y,w,h,base,label,neon) {
  rect(x,y,w,h,'#0d1020');
  rect(x+7,y+7,w-14,h-14,base);
  rect(x+17,y+30,w-34,4,neon);

  ctx.save();
  ctx.shadowColor=neon;
  ctx.shadowBlur=15;
  rect(x+17,y+30,w-34,2,neon);
  ctx.restore();

  glowText(label,x+w/2,y+55,11,neon);

  for(let r=0;r<3;r++) {
    for(let c=0;c<4;c++) {
      rect(x+20+c*42,y+75+r*30,22,17,'#11172b');
      rect(x+23+c*42,y+78+r*30,16,11,
        (r+c)%2?'#ff73b655':'#6be7f755');
    }
  }

  rect(x+w/2-23,y+h-55,46,55,'#17182b');
}

function drawInterior(type) {
  const colors = {
    cafe:['#251b30','#493047'],
    market:['#1d2131','#42304a'],
    metro:['#151b2c','#292c43'],
    alley:['#151d2d','#27314a'],
    garden:['#142b2a','#294b42'],
    roof:['#151a2d','#30314b']
  };

  const [a,b]=colors[type]||colors.cafe;
  let g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,a);
  g.addColorStop(1,b);
  ctx.fillStyle=g;
  ctx.fillRect(0,0,W,H);

  if(type==='cafe') {
    rect(0,0,W,90,'#171725');
    rect(100,110,270,150,'#11182a');
    rect(112,122,246,125,'#243653');
    drawRain();
    glowText('MOONLIGHT',235,105,15,'#ff75bd');

    rect(40,300,230,90,'#6a3c58');
    rect(50,292,210,20,'#d18ab2');
    rect(390,315,170,100,'#30263b');
    rect(405,300,140,18,'#ad7b9c');
    rect(690,300,180,95,'#35273d');
    rect(700,285,160,20,'#a879a0');

    for(let x of [150,480,780]) {
      randGlow(x,250,22,'#ff4fa3',.7);
    }

  } else if(type==='market') {
    for(let i=0;i<3;i++) {
      let x=75+i*290;
      rect(x,180,205,210,'#171b2b');
      rect(x-8,165,220,18,['#a34c84','#4c9caa','#8a70b5'][i]);
      glowText(['VINYL','ODD CURIOS','FLOWERS'][i],x+100,150,12,
        ['#ff72bb','#63e8f2','#bba0ff'][i]);

      for(let j=0;j<4;j++) {
        rect(x+15+j*43,230,30,100,
          ['#75486b','#3b6372','#63527f'][i]);
      }
    }

  } else if(type==='metro') {
    rect(0,110,W,175,'#111526');
    rect(0,285,W,315,'#29293a');
    rect(0,280,W,5,'#63e8f2');
    rect(0,430,W,12,'#b4a6c9');
    rect(0,450,W,150,'#0b0e19');
    rect(0,450,W,4,'#ff4fa3');
    glowText('PLATFORM 02',480,120,13,'#63e8f2');

    for(let i=0;i<6;i++) {
      randGlow(100+i*150,260,18,'#63e8f2',.5);
    }

  } else if(type==='alley') {
    for(let x=0;x<960;x+=120) {
      rect(x,90,100,450,'#20253a');
      rect(x+12,110,3,400,'#58617c33');
    }

    rect(110,180,260,150,'#111a2b');
    glowText('✿',240,275,70,'#63e8f2');
    glowText('FOLLOW THE BLUE',240,355,10,'#63e8f2');
    rect(590,180,210,250,'#101622');
    rect(605,195,180,220,'#36505a55');
    randGlow(695,300,45,'#63e8f2',.6);

  } else if(type==='garden') {
    rect(0,0,W,H,'#172d2b');

    for(let i=0;i<22;i++) {
      let x=(i*139)%W;
      let y=(i*73)%H;
      ctx.fillStyle=i%2?'#315b4b':'#426b58';
      ctx.beginPath();
      ctx.arc(x,y,35+(i%3)*8,0,Math.PI*2);
      ctx.fill();
    }

    rect(0,460,W,140,'#253d37');
    rect(110,240,190,110,'#536d70');
    ctx.strokeStyle='#a6d9d477';
    ctx.lineWidth=5;
    ctx.strokeRect(125,180,160,250);
    ctx.strokeRect(390,150,180,280);
    ctx.strokeRect(660,190,160,240);

    for(let i=0;i<35;i++) {
      randGlow((i*97)%W,(i*67)%H,8,'#9ef3d0',.7);
    }

  } else if(type==='roof') {
    rect(0,400,W,200,'#111523');

    for(let i=0;i<12;i++) {
      let x=i*85;
      rect(x,180-(i*31%100),65,220,'#20243b');

      for(let j=0;j<5;j++) {
        rect(x+10,210+j*32,8,12,'#ff6caa66');
      }
    }

    glowText('CITY NEVER SLEEPS',480,100,17,'#ff70b8');
    drawRain();
  }
}

function drawNPC(n) {
  ctx.save();
  ctx.translate(n.x,n.y);

  ctx.fillStyle='#0008';
  ctx.beginPath();
  ctx.ellipse(0,20,19,7,0,0,Math.PI*2);
  ctx.fill();

  rect(-13,-4,26,27,n.coat);
  rect(-10,18,8,14,'#161722');
  rect(3,18,8,14,'#161722');

  ctx.fillStyle='#d9a88f';
  ctx.beginPath();
  ctx.arc(0,-17,12,0,Math.PI*2);
  ctx.fill();

  ctx.fillStyle=n.hair;
  ctx.beginPath();
  ctx.arc(0,-22,13,Math.PI,Math.PI*2);
  ctx.fill();

  rect(-13,-22,5,17,n.hair);
  rect(8,-22,5,17,n.hair);

  ctx.fillStyle='#f5eefa';
  ctx.font='10px "DM Mono"';
  ctx.textAlign='center';
  ctx.fillText(n.name,0,-42);

  ctx.restore();
}

function drawPlayer() {
  const x=player.x;
  const y=player.y;
  const walk=player.moving?Math.sin(player.step)*3:0;

  ctx.save();
  ctx.translate(x,y);

  // Shadow
  ctx.fillStyle='#0009';
  ctx.beginPath();
  ctx.ellipse(0,21,17,6,0,0,Math.PI*2);
  ctx.fill();

  // Boots and legs
  rect(-12,8+walk,10,16,'#10111a');
  rect(3,8-walk,10,16,'#10111a');
  rect(-14,20+walk,13,5,'#080a12');
  rect(2,20-walk,14,5,'#080a12');

  // Leather jacket
  rect(-16,-26,32,39,'#171821');
  rect(-14,-24,28,35,'#30303b');
  rect(-3,-24,6,35,'#12131c');
  rect(-17,-18,5,22,'#22232e');
  rect(12,-18,5,22,'#22232e');

  // Shirt and necklace
  rect(-5,-20,10,25,'#17131c');
  ctx.strokeStyle='#c4b7cf';
  ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(-2,-17);
  ctx.lineTo(2,-9);
  ctx.lineTo(5,-17);
  ctx.stroke();

  // Neck and face
  rect(-5,-36,10,10,'#d9a58e');

  ctx.fillStyle='#e7b99e';
  ctx.beginPath();
  ctx.ellipse(0,-43,11,14,0,0,Math.PI*2);
  ctx.fill();

  // Long dark hair
  ctx.fillStyle='#17131d';
  ctx.beginPath();
  ctx.moveTo(-10,-52);
  ctx.quadraticCurveTo(-24,-38,-17,8);
  ctx.lineTo(-9,12);
  ctx.lineTo(-7,-25);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(10,-52);
  ctx.quadraticCurveTo(24,-35,17,8);
  ctx.lineTo(9,12);
  ctx.lineTo(7,-25);
  ctx.closePath();
  ctx.fill();

  // Side-swept fringe
  ctx.beginPath();
  ctx.moveTo(-11,-47);
  ctx.quadraticCurveTo(-8,-65,10,-55);
  ctx.quadraticCurveTo(17,-49,12,-39);
  ctx.quadraticCurveTo(4,-47,-4,-42);
  ctx.quadraticCurveTo(-7,-38,-12,-39);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle='#28202e';
  ctx.beginPath();
  ctx.moveTo(-10,-49);
  ctx.quadraticCurveTo(2,-57,12,-48);
  ctx.quadraticCurveTo(3,-44,-6,-39);
  ctx.closePath();
  ctx.fill();

  // Face details
  if(player.dir!=='up') {
    rect(-5,-44,2,2,'#34242b');
    rect(4,-44,2,2,'#34242b');
  }

  // Headphones
  ctx.strokeStyle='#b7a6c7';
  ctx.lineWidth=3;
  ctx.beginPath();
  ctx.arc(0,-47,14,Math.PI,0);
  ctx.stroke();

  rect(-16,-49,5,13,'#242533');
  rect(11,-49,5,13,'#242533');
  rect(-15,-46,3,7,'#63e8f2');
  rect(12,-46,3,7,'#ff4fa3');

  // Earrings
  randGlow(-10,-31,5,'#d8c4ed',.8);
  randGlow(10,-31,5,'#d8c4ed',.8);

  ctx.restore();
}

function draw() {
  ctx.clearRect(0,0,W,H);

  if(scene==='bedroom') {
    drawBedroom();
  } else if(scene==='street') {
    drawStreet();
  } else {
    drawInterior(scene);
  }

  rooms[scene].objects.forEach(o=>{
    ctx.font='9px "DM Mono"';
    ctx.textAlign='center';
    ctx.fillStyle='#d7d4e9';
    ctx.fillText(o.label,o.x+o.w/2,o.y+o.h+15);
  });

  (npcs[scene]||[]).forEach(drawNPC);
  drawPlayer();

  const v=ctx.createRadialGradient(480,280,180,480,280,620);
  v.addColorStop(0,'transparent');
  v.addColorStop(1,'#05061088');
  ctx.fillStyle=v;
  ctx.fillRect(0,0,W,H);
}

function move() {
  if(dialogueOpen || !$('overlay').classList.contains('hidden')) {
    return;
  }

  let dx=0;
  let dy=0;

  if(keys.ArrowLeft||keys.a) dx--;
  if(keys.ArrowRight||keys.d) dx++;
  if(keys.ArrowUp||keys.w) dy--;
  if(keys.ArrowDown||keys.s) dy++;

  player.moving=!!(dx||dy);

  if(player.moving) {
    let l=Math.hypot(dx,dy);
    player.x+=dx/l*player.speed;
    player.y+=dy/l*player.speed;
    player.step+=.22;

    if(dx<0) player.dir='left';
    if(dx>0) player.dir='right';
    if(dy<0) player.dir='up';
    if(dy>0) player.dir='down';
  }

  player.x=Math.max(28,Math.min(932,player.x));
  player.y=Math.max(90,Math.min(555,player.y));
}

function showToast(t) {
  $('toast').textContent=t;
  $('toast').classList.add('show');

  clearTimeout(toastTimer);

  toastTimer=setTimeout(()=>{
    $('toast').classList.remove('show');
  },2100);
}

function say(name,text) {
  dialogueOpen=true;
  $('speaker').textContent=name;
  $('dialogueText').textContent=text;
  $('dialogue').classList.remove('hidden');
}

$('dialogueNext').onclick=()=>{
  dialogueOpen=false;
  $('dialogue').classList.add('hidden');
};

function go(next) {
  if(!rooms[next]) return;

  scene=next;
  player.x=480;
  player.y=445;

  if(next==='bedroom') player.y=420;

  if(!discovered.includes(next)) {
    discovered.push(next);
    showToast('NEW LOCATION DISCOVERED');
  }

  $('locationName').textContent=rooms[next].title;
  $('objective').textContent=rooms[next].objective;

  closeOverlay();
  save(false);
}

function interact() {
  if(dialogueOpen || !$('overlay').classList.contains('hidden')) {
    return;
  }

  for(const o of rooms[scene].objects) {
    let cx=o.x+o.w/2;
    let cy=o.y+o.h/2;

    if(Math.hypot(player.x-cx,player.y-cy)<105) {
      if(o.action==='clue') {
        foundClue=true;
        say('IMAAN',o.desc);
        $('objective').textContent='Find the blue sign in the alley.';
      }
      else if(o.action==='garden'&&!foundClue) {
        say('LOCKED','The old glass door will not move. Maybe there is a clue somewhere in the city.');
      }
      else if(o.action==='memory') {
        say('IMAAN',o.desc);
        $('objective').textContent='You found a quiet place. Stay as long as you like.';
      }
      else if(o.action) {
        go(o.action);
      }
      else {
        say(o.label,o.desc);
      }

      return;
    }
  }

  for(const n of npcs[scene]||[]) {
    if(Math.hypot(player.x-n.x,player.y-n.y)<78) {
      let i=npcTalk[n.name]||0;
      say(n.name,n.lines[i%n.lines.length]);
      npcTalk[n.name]=i+1;
      return;
    }
  }

  say('IMAAN','Just the sound of rain, distant music and the city carrying on without you.');
}

function closeOverlay() {
  $('overlay').classList.add('hidden');
}

$('overlayClose').onclick=closeOverlay;

function openOverlay(kind) {
  const box=$('overlay');
  const c=$('overlayContent');

  box.classList.remove('hidden');

  if(kind==='map') {
    c.innerHTML=`
      <h2>CITY DIRECTORY</h2>
      <div class="sub">DISTRICT 09 · AFTER DARK</div>
      <div class="map-grid">
        ${[
          ['bedroom','YOUR APARTMENT','A small room above the city'],
          ['street','NEON DISTRICT','The city streets'],
          ['cafe','MOONLIGHT CAFÉ','Coffee, records and conversations'],
          ['market','NIGHT MARKET','Oddities and old things'],
          ['metro','UNDERGROUND','Platform 02'],
          ['alley','THE BLUE ALLEY','A sign you almost missed'],
          ['garden','GLASS GARDEN','A quiet hidden place'],
          ['roof','ROOFTOPS','The city from above']
        ].map(([id,n,d])=>`
          <button class="map-place" data-go="${id}"
            ${!discovered.includes(id)&&id!=='street'?'disabled':''}>
            <b>${n}</b>
            <small>${discovered.includes(id)?d:'LOCATION NOT DISCOVERED'}</small>
          </button>
        `).join('')}
      </div>
    `;

    c.querySelectorAll('[data-go]').forEach(b=>{
      b.onclick=()=>go(b.dataset.go);
    });
  }

  else if(kind==='journal') {
    c.innerHTML=`
      <h2>IMAAN'S JOURNAL</h2>
      <div class="sub">FRAGMENTS FROM TONIGHT</div>
      <p>“Somewhere between the last train and the first light.”</p>
      <p>Places discovered:</p>
      <ul>${discovered.map(s=>`<li>${rooms[s].title}</li>`).join('')}</ul>
      <p>${foundClue?'You found a message pointing toward the old glass garden.':'A message on your laptop might be worth reading.'}</p>
      <p>${hasKey?'A small keepsake is tucked in your pocket.':''}</p>
    `;
  }
}

$('journalBtn').onclick=()=>openOverlay('journal');
$('mapBtn').onclick=()=>openOverlay('map');
$('saveBtn').onclick=()=>save(true);

function save(show=true) {
  localStorage.setItem('midnightEscapeCyberpunk',JSON.stringify({
    scene,
    player:{x:player.x,y:player.y},
    discovered,
    foundClue,
    npcTalk
  }));

  if(show) showToast('YOUR NIGHT HAS BEEN SAVED');
}

function load() {
  try {
    let d=JSON.parse(localStorage.getItem('midnightEscapeCyberpunk'));

    if(!d) return;
    if(rooms[d.scene]) scene=d.scene;

    player.x=d.player?.x||480;
    player.y=d.player?.y||420;
    discovered=d.discovered||['bedroom'];
    foundClue=!!d.foundClue;

    Object.assign(npcTalk,d.npcTalk||{});

    $('locationName').textContent=rooms[scene].title;
    $('objective').textContent=rooms[scene].objective;
  }
  catch(e) {
    console.log('No saved game found.');
  }
}

window.addEventListener('keydown',e=>{
  let k=e.key.toLowerCase();

  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) {
    e.preventDefault();
  }

  keys[k]=true;

  if(k==='e'||k===' ') interact();
  if(k==='j') openOverlay('journal');
  if(k==='m') openOverlay('map');

  if(k==='escape') {
    closeOverlay();
    dialogueOpen=false;
    $('dialogue').classList.add('hidden');
  }
});

window.addEventListener('keyup',e=>{
  keys[e.key.toLowerCase()]=false;
});

document.querySelectorAll('[data-dir]').forEach(b=>{
  let d=b.dataset.dir;

  let map={
    up:'arrowup',
    down:'arrowdown',
    left:'arrowleft',
    right:'arrowright'
  };

  let k=map[d];

  b.onpointerdown=e=>{
    e.preventDefault();
    keys[k]=true;
  };

  ['pointerup','pointerleave','pointercancel'].forEach(ev=>{
    b.addEventListener(ev,()=>keys[k]=false);
  });
});

$('mobileInteract').onclick=interact;

function loop() {
  move();
  draw();
  requestAnimationFrame(loop);
}

load();
loop();
