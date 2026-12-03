export const nearMouth=(p,pet)=>Math.hypot(p.x-(pet.x+pet.w*.47),p.y-(pet.y+pet.h*.45))<=Math.max(38,pet.w*.16);
export const overBowl=(p,b)=>p.x>=b.left-16&&p.x<=b.right+16&&p.y>=b.top-35&&p.y<=b.bottom+12;
export function waterPlace(W,H,bed){return {x:14,y:Math.min(H-52,bed.top+bed.height+12),w:54,h:38};}
