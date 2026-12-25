import sys
import openpyxl
wb=openpyxl.load_workbook('/tmp/claude-0/s/629584459927/scratchpad/rel/review/food-src/INDB.xlsx',read_only=True)
ws=wb['Nutrient Data'] if 'Nutrient Data' in wb.sheetnames else wb[wb.sheetnames[0]]
rows=list(ws.iter_rows(values_only=True))
for q in sys.argv[1:]:
    print('##',q)
    for r in rows[1:]:
        if r[1] and all(w in str(r[1]).lower() for w in q.lower().split()): print('  ',r[0],r[1][:70],'|',*(round(x,1) if isinstance(x,(int,float)) else x for x in (r[4],r[6],r[5],r[7],r[9])))
