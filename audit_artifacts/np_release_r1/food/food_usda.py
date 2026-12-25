import json,urllib.request,urllib.parse,ssl,time,os
ctx=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
# exact FDC SR Legacy ids
ids={169704:'brown rice long grain cooked',168878:'white rice cooked',168871:'millet cooked',173757:'chickpeas boiled',175207:'x',173758:'cowpeas boiled',173740:'kidney beans',171284:'x'}
out={}
def s(q,n=6,dt='SR Legacy'):
    u='https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&'+urllib.parse.urlencode({'query':q,'dataType':dt,'pageSize':n})
    d=json.load(urllib.request.urlopen(u,context=ctx,timeout=30))
    for f in d['foods']:
        N={x['nutrientName']:x.get('value') for x in f['foodNutrients'] if x.get('unitName') in('KCAL','G')}
        print(q,'|',f['fdcId'],f['description'],'| kcal',N.get('Energy'),'P',N.get('Protein'),'C',N.get('Carbohydrate, by difference'),'F',N.get('Total lipid (fat)'),'fib',N.get('Fiber, total dietary'))
import sys
for q in sys.argv[1:]:
    try: s(q)
    except Exception as e: print(q,e)
    time.sleep(1)
