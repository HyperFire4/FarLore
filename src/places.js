/* Names and arrival points of every place, so the menus can list them before a region is loaded.
   Each: name, x, z, facing, height (optional), region */
const PI=Math.PI;
export const REGIONS={
  town:{title:'Town of the great trees',tint:'#0f7a5a',lines:['Folding up the volcano','Hanging the lanterns','Opening the forest gate']},
  flame:{title:'Flame Kingdom',tint:'#d8421a'},
};
export const FLAME=[['Portal terrace',0,38,0],['Grand lava bridge',0,-132,0],['Royal plaza',0,-216,0],['Flame cathedral',-106,-258,PI/2],['Lava arena',104,-264,-PI/2],['Torch goddess',0,-302,0],['Phoenix terrace',-172,-370,0],['Golden springs',172,-376,0],['Royal palace',0,-494,0,62.45],['Merchants quarter',-186,-62,PI/2]].map(s=>[s[0],s[1],s[2],s[3],s[4],'flame']);
