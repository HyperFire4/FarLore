/* Names and arrival points of every place, so the menus can list them before a region is loaded.
   Each: name, x, z, facing, height (optional), region */
const PI=Math.PI;
export const REGIONS={
  town:{title:'Town of the great trees',tint:'#0f7a5a',lines:['Folding up the volcano','Hanging the lanterns','Opening the forest gate']},
  flame:{title:'Flame Kingdom',tint:'#d8421a'},
};
export const FLAME=[['Portal terrace',0,38,0],['Twin dragon gate',0,112,PI,1.6],['Dragon dance temple',336,-62,-PI/2,79.2],['Phoenix nest spire',338.4,-306,PI/2,132.5],['Lava fall colossus',-264.5,-306,PI/2,29.4,-.42],['Avenue of fire kings',0,-18,0,undefined,-.12],['Sun observatory',-258,-62,PI/2,undefined,-.36],['Grand lava bridge',0,-132,0],['Sun gate',0,-150,0,10.4,-.16],['City wall walk',-57,-199,-PI/2,24.6],['Sea wall',147,25,2.4,28],['Volcano wall',148,-690,2.76,76.8],['Royal plaza',0,-216,0],['Flame cathedral',-106,-258,PI/2],['Lava arena',104,-264,-PI/2],['Torch goddess',0,-302,0],['Phoenix terrace',-172,-370,0],['Golden springs',172,-376,0],['Royal palace',0,-494,0,62.45],['Volcano gate',0,-655,0,81.4],['Merchants quarter',-186,-62,PI/2]].map(s=>[s[0],s[1],s[2],s[3],s[4],'flame',s[5]]);
