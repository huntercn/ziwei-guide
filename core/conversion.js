function solarFrom(y,mi,d){
 const m=years[y-1901]?.[mi]
 if(!m||!Number.isInteger(d)||d<1||d>m.len)throw Error('请核对农历月份和日期')
 return iso(m.t+(d-1)*D)
}
