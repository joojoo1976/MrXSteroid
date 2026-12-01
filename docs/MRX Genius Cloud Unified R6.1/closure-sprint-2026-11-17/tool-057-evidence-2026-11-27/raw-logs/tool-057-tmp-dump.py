import csv
p=r'docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-057-evidence-2026-11-27/tool-057-atomic-ledger-2026-11-27.csv'
rows=list(csv.DictReader(open(p,encoding='utf-8-sig')))
print(len(rows), len(rows[0]))
for rid in ['SPEC-R6.1-2.k','LAYER-GENIUS12-05','LAYER-GENIUS12-06','LAYER-GENIUS12-11','LAYER-DOMAIN-HM','ACC-R6.1-4.a','ACC-R6.1-3.d']:
    r=next(x for x in rows if x['Requirement ID']==rid)
    print('---',rid); print(r['Applicability'], '|', r['Test Result'], '|', r['Evidence'][:120], '|', r['Gap'][:100])