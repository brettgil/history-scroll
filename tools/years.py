"""Rewrite years so TTS says 'eighteen twenty-four' instead of 'one thousand eight hundred twenty-four'."""
import re
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def two(n):
    if n < 20: return ONES[n]
    t, o = divmod(n, 10)
    return TENS[t] + ('' if o == 0 else '-' + ONES[o])
def year_words(y):
    hi, lo = divmod(y, 100)
    if y % 1000 == 0: return two(y // 1000) + ' thousand'
    if 2000 < y < 2010: return 'two thousand ' + ONES[y - 2000]
    if lo == 0: return two(hi) + ' hundred'
    if lo < 10: return two(hi) + ' oh ' + ONES[lo]
    return two(hi) + ' ' + two(lo)
DECADE = {'twenty': 'twenties', 'thirty': 'thirties', 'forty': 'forties', 'fifty': 'fifties', 'sixty': 'sixties',
          'seventy': 'seventies', 'eighty': 'eighties', 'ninety': 'nineties', 'hundred': 'hundreds'}
UNITS = r'(?:tons?|miles?|feet|foot|meters?|metres?|gallons?|people|men|women|years?|pieces?|words?|dollars?|pounds?|kilometers?|km|mph|degrees?|bottles?|buildings?|times|copies|workers|soldiers|square|cubic|acres?|units?|items?|objects?|bones?|species|ships?|cars?|messages?|terms?)'
ORD = {1:'first',2:'second',3:'third',4:'fourth',5:'fifth',6:'sixth',7:'seventh',8:'eighth',9:'ninth',10:'tenth',11:'eleventh',12:'twelfth',
       13:'thirteenth',14:'fourteenth',15:'fifteenth',16:'sixteenth',17:'seventeenth',18:'eighteenth',19:'nineteenth',20:'twentieth',
       30:'thirtieth'}
def ordinal(n):
    if n in ORD: return ORD[n]
    t, o = divmod(n, 10)
    return TENS[t] + '-' + ORD[o]
MONTHS = r'(January|February|March|April|May|June|July|August|September|October|November|December)'
def fix_years(text):
    text = re.sub(MONTHS + r' (\d{1,2})(?:st|nd|rd|th)?\b(?!,\d)', lambda m: f"{m.group(1)} {ordinal(int(m.group(2)))}", text)
    text = re.sub(r'(?<=\d)\s?[–—-]\s?(?=1[1-9]\d\d|20\d\d)', ' to ', text)
    # decades: 1850s -> eighteen fifties
    def dec(m):
        w = year_words(int(m.group(1)))
        last = w.split()[-1]
        return w[: -len(last)] + DECADE.get(last, last + 's')
    text = re.sub(r"\b(1[1-9]\d0|20[0-9]0)s\b", dec, text)
    def yr(m):
        n = int(m.group(1))
        after = text[m.end(): m.end() + 14]
        if re.match(r'\s*' + UNITS + r'\b', after, re.I): return m.group(0)
        return year_words(n)
    # 4-digit numbers 1100-2099 not part of a larger number (no commas/decimals)
    return re.sub(r'(?<![\d,.$])\b(1[1-9]\d\d|20\d\d)\b(?!\d|[,.]\d)', yr, text)
if __name__ == '__main__':
    for t in ['In 1824 and 1906, by 2026, the 1850s, in 1900, 2000, 2004, 1805, 1500 tons, 4,756,940 pieces, $8,362,500, about 1300 years', 'From 1855–1870s, July 14, 1863.']:
        print(fix_years(t))
