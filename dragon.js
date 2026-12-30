const life = ['Hatchling','Emberbud','Sparkscale','Goldclaw','Firecrest'].map((name,i)=>({name,level:[1,2,3,5,7][i]})).concat(growth);
function pet(stage,move=true){
 const frame=stage%16, sheet=stage<16?'young':'elder';
 const sole=stage<16?[.85,.85,.86,.87,.88,.88,.89,.90,.87,.86,.87,.87,.90,.90,.89,.89][frame]:[.84,.85,.85,.86,.86,.86,.86,.86,.85,.85,.85,.85,.93,.93,.93,.93][frame];
 // Isolate only the flame in the seven forms with scarlet fire.
 const fire={3:'82% 58%',7:'83% 59%',23:'84% 47%',46:'88% 64%',68:'87% 59%',94:'86% 64%',100:'89% 65%'}[life[stage].level];
 return '<span class="drake '+sheet+(move?' live':'')+(fire?' red-flame':'')+'" role="img" aria-label="Dragon" style="--sole:'+sole*100+'%;--fire:'+(fire||'0 0')+';--column:'+(frame%4)+';--row:'+Math.floor(frame/4)+';--size:'+Math.min(33,28+stage*.29)+'%"><i></i></span>'
}
