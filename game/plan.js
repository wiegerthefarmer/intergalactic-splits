// The floor plan. Measured from the foul line, with the lanes running toward -z.
export const laneSpacing=2.86
// Lanes on each side of the middle one, and how many of those have full bowlers.
export const sides=8,near=4,laneCount=2*sides+1
export const hallWide=25.8,hallBack=-22.7,hallFront=6.1
// The masking units hang in front of the pin decks, with the machines behind.
export const maskZ=-19.52,maskLow=1.05,maskTop=2.66
// Where each ball return stands: the middle lane has its own on the right, and
// the others are shared by two neighbors.
export const returnLines=[-7.5,-5.5,-3.5,-1.5,1.5,3.5,5.5,7.5]
export const lanes=Array.from({length:laneCount},(_,i)=>i-sides)
export const laneName=lane=>String(lane+sides+1).padStart(2,'0')
