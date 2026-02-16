//the lib itself:
let charmap = (text, code) => {
    let rules = new Int32Array((code.match(/([0-9a-f]{1,6}|\/[^])r?/gi)||[]).map((c,i)=>{
            let pt = (c[0]==="/"?c.codePointAt(1):parseInt(c, 16))
            if(i%3===2&&c.length>2&&c.endsWith("r")) pt=~pt
            return pt
        }))
    let codes = [...text].map(c => c.codePointAt(0))
    let rlm2 = rules.length - 2
    let cache = {}
    for (let i = 0; i < codes.length; i++) {
        let code = codes[i]
        if(!cache[code]) {
            for (let j = 0; j < rlm2; j += 3) {
                let code = codes[i]//intentional, redclare to cascade
                let ruleS = rules[j]
                let ruleE = rules[j + 1]
                let rjp2 = rules[j + 2]
                let flip = rjp2<0
                let newPt = flip?~rjp2:rjp2
                let ruleT = newPt - ruleS
                let ruleF = ruleE + ruleT
                if(ruleS>ruleE){
                    let temp = ruleE
                    ruleE = ruleS
                    ruleS = temp
                }
                if (code >= ruleS && code <= ruleE) codes[i] = ((code + ruleT) + 1114112) % 1114112
                if (flip && code >= newPt && code <= ruleF) codes[i] = ((code - ruleT) + 1114112) % 1114112
            }
            cache[code] = codes[i]
        } else codes[i] = cache[code]
    }
    if(code.startsWith("r")) codes.reverse()
    return codes.map(c=>String.fromCodePoint(c)).join('')
}

//example usecases:
console.log(charmap('hello world', '/z/a/Z/A/Z1D400'))
console.log(charmap('0x0123456789ABCDEF', '-41-46-61-'))
console.log(charmap(':grinning:', '1f600 1f600 1f601'))
console.log(charmap('(olleh)', 'r/(/(/)r'))
console.log(charmap('Toggle Case', '/a/z/Ar'))

/*
how to use:
- rules are in the form [startRangeCodePoint][endRangeCodePoint][startReplaceRangeCodePoint]
- the individual code points can either be unicode code points like "1F000" or "61", or they can be literals using "/" as an escape, like "/a", "/z" or even "//"
- start a string with "r" to reverse it completely
- follow a rule with r to swap the character instead of just replacing it, for example, a rule like "/a/z/Ar" would toggle cases
- rules will cascade, for example, if there is a rule that turns a into A, and another that turns A into M after it at some point, a will turn into M.
