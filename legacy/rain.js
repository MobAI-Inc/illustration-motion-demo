const rainLayers=[
 // population, velocity, streak height, alpha, width
 [185,470,24,.21,.95],[92,805,45,.32,1.6],[15,1220,82,.18,4.8]
]
function gust(t){return .69*Math.sin(t*1.23)+.31*Math.sin(.53*t+.3)}
function lean(i,t){return (i===2?11:1)+1.7*gust(t)}
