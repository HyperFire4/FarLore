/* Names and arrival points of every place, so the menus can list them before a region is loaded.
   Each: name, x, z, facing, height (optional), region */
const PI=Math.PI;
export const REGIONS={
  town:{title:'Town of the great trees',tint:'#0f7a5a',lines:['Folding up the volcano','Hanging the lanterns','Opening the forest gate']},
  flame:{title:'Flame Kingdom',tint:'#d8421a'},
  giants:{title:'City of the Giants',tint:'#4f6b62',lines:['Crossing the gorge','Pushing at the doors','Letting in the light']},
};
export const FLAME=[['Portal terrace',0,38,0],['Twin dragon gate',0,112,PI,1.6],['Dragon dance temple',336,-62,-PI/2,79.2],['Phoenix nest spire',338.4,-306,PI/2,132.5],['Lava fall colossus',-264.5,-306,PI/2,29.4,-.42],['Avenue of fire kings',0,-18,0,undefined,-.12],['Sun observatory',-258,-62,PI/2,undefined,-.36],['Grand lava bridge',0,-132,0],['Sun gate',0,-150,0,10.4,-.16],['City wall walk',-57,-199,-PI/2,24.6],['Sea wall',147,25,2.4,28],['Volcano wall',148,-690,2.76,76.8],['Royal plaza',0,-216,0],['Flame cathedral',-106,-258,PI/2],['Lava arena',104,-264,-PI/2],['Torch goddess',0,-302,0],['Phoenix terrace',-172,-370,0],['Golden springs',172,-376,0],['Royal palace',0,-494,0,62.45],['Volcano gate',0,-655,0,81.4],['Merchants quarter',-186,-62,PI/2]].map(s=>[s[0],s[1],s[2],s[3],s[4],'flame',s[5]]);
/* the ruined city, sorted from the portal in the south to the throne in the north */
export const GIANTS=[['Giants portal',0,850,0,undefined,-.1],['Bridge of the gorge',0,786,0,12.1,-.16],['Endless gate',0,606,0,undefined,-.42],['Gate court',0,470,0,undefined,-.04],['Drowned street',0,380,0,undefined,-.02],['The old boat',10,338,.06,8.4,.12],['Fallen king',-121,-152,-.42,1.8,-.06],['Hand of the king',-109,-209,.0,31,.02],['Throne hall',0,-572,0,44.2,-.2],['Empty throne',0,-872,0,44.2,-.24],
 ['Broken towers',-292,282,.6,undefined,-.3],['Western temple',-298,14,1.27,undefined,-.16],['The sleeper',-268,-262,1.31,undefined,-.42],['Fallen bell',-352,-646,-.6,undefined,-.04],['Bones of a giant',262,300,-1.45,undefined,-.1],['The pit',461.5,-32,.75,29.8,.34],['Sword of the first king',372,-290,-.9,undefined,-.3],['Watching stones',330,-610,-.8,undefined,-.14],['Giants wall walk',-224.5,465.5,-.29,236.7,.24]].map(s=>[s[0],s[1],s[2],s[3],s[4],'giants',s[5]]);
