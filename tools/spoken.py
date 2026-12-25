"""Turn on-screen text into what the voice should say. Only the audio changes; story text stays as written.
Left alone, Kokoro reads "$1,000,000" as "dollar one million"; spoken() gives it "1,000,000 dollars".
Run `python3 tools/spoken.py` to check the examples at the bottom."""
import re
from years import fix_years

# symbol -> (one, many, small one, small many)
MONEY = {'$': ('dollar', 'dollars', 'cent', 'cents'), '£': ('pound', 'pounds', 'penny', 'pence'),
         '€': ('euro', 'euros', 'cent', 'cents'), '¥': ('yen', 'yen', '', '')}
COUNTRY = {'A': 'Australian ', 'AU': 'Australian ', 'C': 'Canadian ', 'CA': 'Canadian ', 'HK': 'Hong Kong ', 'NZ': 'New Zealand '}
SCALE = {'k': 'thousand', 'm': 'million', 'mn': 'million', 'b': 'billion', 'bn': 'billion', 't': 'trillion', 'tn': 'trillion'}
NUM = r'\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?'
UNIT = r'(?:[\s-]?(?:hundred|thousand|million|billion|trillion)\b|(?:[kmbt]|[mbt]n)\b)'
AMOUNT = re.compile(rf'(?:\b(US|AU|CA|HK|NZ|A|C))?([$£€¥])\s?({NUM})({UNIT})?'
                    rf'(?:(\s+(?:to|or|and)\s+|\s?[-–—]\s?)(?:US)?(\2)?({NUM})({UNIT})?)?', re.I)
# "a $5,000 deal" is said "a five thousand dollar deal": singular when the amount describes the next word
BEFORE = re.compile(r"(?:\b(?:an?|the|this|that|his|her|its|their|our|your|my)|\w['’]s|\ws['’])"
                    r"(?:\s+(?:about|roughly|nearly|almost|reported|estimated|record|additional|further|mere|single|new|original|initial))?\s+$", re.I)
AFTER = re.compile(r"(?:-|\s+)(?!(?:a|an|the|to|of|in|on|at|for|from|by|with|and|or|but|per|as|if|it|he|she|they|we|you|i|that|which|who|when|"
                   r"while|than|then|is|was|were|are|had|has|have|would|could|will|went|came|into|each|every|more|less|apiece|total|now|today|not|so|until|after|before)\b)[a-z]", re.I)

def _say(sym, country, num, unit, singular):
    one, many, cent, cents = MONEY[sym]
    whole, _, frac = num.replace(',', '').partition('.')
    unit = (unit or '').strip(' \t\n-').lower()
    unit = SCALE.get(unit, unit)
    n = f'{int(whole):,}'   # commas keep years.py from reading 1900 dollars as a year
    if unit: return f"{n}{'.' + frac if frac else ''} {unit} {country}{one if singular else many}"
    if frac and (len(frac) != 2 or not cent): return f'{n}.{frac} {country}{one if singular else many}'
    c = int(frac or 0)
    small = f'{c} {cent if c == 1 or singular else cents}'
    if c and not int(whole): return small
    big = f'{n} {country}{one if singular or int(whole) == 1 else many}'
    return f'{big} and {small}' if c else big

def fix_money(text):
    def sub(m):
        country, sym, a, ua, join, sym2, b, ub = m.groups()
        country = COUNTRY.get((country or '').upper(), '')
        singular = bool(BEFORE.search(text[:m.start()]) and AFTER.match(text[m.end():]))
        if not b: return _say(sym, country, a, ua, singular)
        word = join.strip()
        dash = word in '-–—'
        if not sym2 and not (dash or (ub and word != 'and')):   # "$5 to 10 people": the second number isn't money
            return _say(sym, country, a, ua, False) + fix_money(text[m.start(5):m.end()])
        second = _say(sym, country, b, ub, singular)
        if ua or not ub or word == 'and':                       # "$400 million to $600 million", "$59 and $125"
            return f"{_say(sym, country, a, ua, singular)} {'to' if dash else word} {second}"
        return f"{a} {'to' if dash else word} {second}"         # "$4.5 to $5 million"
    text = AMOUNT.sub(sub, text)
    return re.sub(r'(?<![\d.,])(\d+)\s?¢', lambda m: f"{m.group(1)} {'cent' if m.group(1) == '1' else 'cents'}", text)

def spoken(text):
    return fix_years(fix_money(text))

if __name__ == '__main__':
    for text, want in [
        ('It cost $1,000,000.', 'It cost 1,000,000 dollars.'),
        ('about $1.5 million, or $5', 'about 1.5 million dollars, or 5 dollars'),
        ('only $2.50 each', 'only 2 dollars and 50 cents each'),
        ('$1.10 together, $1.00 more, $0.05', '1 dollar and 10 cents together, 1 dollar more, 5 cents'),
        ('$30 for every $1 of capital', '30 dollars for every 1 dollar of capital'),
        ('won at $8,362,500, helped by', 'won at 8,362,500 dollars, helped by'),
        ('The $5,000 deal', 'The 5,000 dollar deal'),
        ('from a $3.2 million loss to a $1.2 million profit', 'from a 3.2 million dollar loss to a 1.2 million dollar profit'),
        ("Ford's $250 Million Lesson", "Ford's 250 million dollar Lesson"),
        ('the $400 he raised', 'the 400 dollars he raised'),
        ('roughly $4.5 to $5 million and', 'roughly 4.5 to 5 million dollars and'),
        ('$400 million to $600 million', '400 million dollars to 600 million dollars'),
        ('$5–10 million', '5 to 10 million dollars'),
        ('It rose from $5 to 10 people paid', 'It rose from 5 dollars to 10 people paid'),
        ('paid $40 million and paid $1900 in 1900', 'paid 40 million dollars and paid 1,900 dollars in nineteen hundred'),
        ('£1,000 each, £23, €3bn, US$300 million, 5¢', '1,000 pounds each, 23 pounds, 3 billion euros, 300 million dollars, 5 cents'),
        ('$20 million or more a year', '20 million dollars or more a year'),
        ('a $50-million tower', 'a 50 million dollar tower'),
        ('It sold for $500 in 1967.', 'It sold for 500 dollars in nineteen sixty-seven.'),
    ]:
        got = spoken(text)
        assert got == want, f'\n  text: {text}\n  want: {want}\n  got:  {got}'
    print('ok')
