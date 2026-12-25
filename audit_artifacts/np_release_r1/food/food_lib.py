import json
R='/tmp/claude-0/s/629584459927/scratchpad/rel/raw/'
def load(n): return json.load(open(R+n+'.json'))
O={'breakfast':0,'lunch':1,'snack':2,'dinner':3}
def srt(L): return sorted(L,key=lambda a:(a['id'],a['day'],O[a['meal']]))
def lab(a): return f"{a['id']} d{a['day']} {a['meal']}"
