 // NOAA solar calculator, equation of time in seconds (apparent minus mean).
 function solarEquationSeconds(ms){
   const t=(ms/86400000+2440587.5-2451545)/36525,r=Math.PI/180
   const L=(280.46646+t*(36000.76983+0.0003032*t))*r,M=(357.52911+t*(35999.05029-0.0001537*t))*r
   const e=0.016708634-t*(0.000042037+0.0000001267*t)
   const tilt=23+(26+(21.448-t*(46.815+t*(0.00059-t*0.001813)))/60)/60+0.00256*Math.cos((125.04-1934.136*t)*r)
   const y=Math.tan(tilt*r/2)**2,s=Math.sin
   return 240/r*(y*s(2*L)-2*e*s(M)+4*e*y*s(M)*Math.cos(2*L)-0.5*y*y*s(4*L)-1.25*e*e*s(2*M))
 }

// Input is an actual UTC instant. The natal form encodes Beijing wall time as UTC.
function solarCorrection(ms,longitude,eq=solarEquationSeconds(ms)){
 const longitudeSeconds=(Number(longitude)-120)*240
 return {longitudeSeconds,equationSeconds:eq,totalSeconds:Math.round(longitudeSeconds+eq)}
}
function solarOffset(seconds){
 const n=Math.round(seconds)
 return (n<0?'−':'+')+new Date(Math.abs(n)*1000).toISOString().slice(11,19)
}

function lintongCorrection(lon){
 const longitudeSeconds=(Number(lon)-109.214249)*240
 return {longitudeSeconds,equationSeconds:0,totalSeconds:Math.round(longitudeSeconds)||0}
}
function chartCorrection(ms,lon,mode){return +mode===2?lintongCorrection(lon):solarCorrection(ms,lon)}
function correctionLabel(mode){return +mode===2?'临潼基准校时':+mode===1?'天文真太阳时':'北京时间'}
