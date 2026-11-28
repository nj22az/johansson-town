"""Saved JSON only. No postchecker/parser import, native run or source changes."""
import hashlib
import json
import math
import struct
from decimal import Decimal
from pathlib import Path

P={
 'old':Path('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town/tests/drink-can.verify.json'),
 'new':Path('/workspace/johansson-checks/can-reference-dense-export-r1/candidate-office/johansson-town/tests/drink-can.verify.json'),
 'failedReceipt':Path('/tmp/can-reference-dense-execution-r1/postcheck/completion.json'),
}
EXPECTED={
 'old':'cca730eaf8f38150b1819fb088a46078ff93cdd512335e4fd14f5cb80a29780f',
 'new':'6b854d151c0dd68a33088c9eb4808ddea331950828188b9870b8092760e05b5e',
 'failedReceipt':'7f0aea721d0690682fc6c029224a4982547fe7a82133b4ec0a33ae5da8e8b453',
}
OUT=Path('/tmp/can-dense-even-verify-independent-r1')
if OUT.exists():raise RuntimeError('Fresh independent output required')
sha=lambda b:hashlib.sha256(b).hexdigest()
raw={k:p.read_bytes() for k,p in P.items()}
assert all(sha(v)==EXPECTED[k] for k,v in raw.items())
value={k:json.loads(v) for k,v in raw.items()}
receipt=value['failedReceipt']
assert receipt['status']=='FAILED_RETAINED'
assert [c['name'] for c in receipt['checks'] if not c['pass']]==['EXACTcca reconstruction incl ringWeight/negative-zero lexemes']
assert any(c['pass'] and c['name']=='EXACT266 reconstruction incl all integer lexemes/metadata/header' for c in receipt['checks'])
assert list(value['old'])==list(value['new'])
class NumberToken(str):pass
tokens={k:json.loads(raw[k],parse_int=NumberToken,parse_float=NumberToken) for k in ('old','new')}
flat=['times','lipWeight','ringWeight','rim','lip','canUp','hook','ringAt','pocket']
def project(doc):
    out={}
    for k,v in doc.items():
        if k in flat:out[k]=v[::2]
        elif k=='wrist':out[k]={s:a[::2] for s,a in v.items()}
        else:out[k]=v
    return out
for field in flat:
    assert len(value['old'][field])==394 and len(value['new'][field])==787
assert list(value['old']['wrist'])==list(value['new']['wrist'])==['R','L']
for side in ['R','L']:assert len(value['old']['wrist'][side])==394 and len(value['new']['wrist'][side])==787
new_projected=project(tokens['new'])
diffs=[];numeric_leaves=0;equal_numeric_lexemes=0
def diff(a,b,path=()):
    global numeric_leaves,equal_numeric_lexemes
    if isinstance(a,NumberToken) and isinstance(b,NumberToken):
        numeric_leaves+=1
        if a==b:equal_numeric_lexemes+=1;return
        da,db=Decimal(a),Decimal(b);fa,fb=float(a),float(b)
        assert math.isfinite(fa) and math.isfinite(fb)
        ab,bb=struct.pack('<d',fa),struct.pack('<d',fb)
        zero_sign_changed=da==db==0 and ab!=bb
        kind='numeric-value-change' if da!=db else 'signed-zero-only' if zero_sign_changed else 'formatting-only'
        diffs.append({'path':list(path),'kind':kind,'oldToken':str(a),'newToken':str(b),
                      'oldFloat64Hex':ab.hex(),'newFloat64Hex':bb.hex(),'float64BitsEqual':ab==bb,
                      'exactDecimalDeltaNewMinusOld':str(db-da),'float64DeltaNewMinusOld':fb-fa})
    elif isinstance(a,list):
        assert isinstance(b,list) and len(a)==len(b),(path,'array shape')
        for i,(x,y) in enumerate(zip(a,b)):diff(x,y,path+(i,))
    elif isinstance(a,dict):
        assert isinstance(b,dict) and list(a)==list(b),(path,'object shape')
        for k in a:diff(a[k],b[k],path+(k,))
    else:assert type(a)==type(b) and a==b,(path,'non-numeric changed')
diff(tokens['old'],new_projected)
field_names=flat+['wrist/R','wrist/L']
fields={}
for field in field_names:
    parts=field.split('/');old=value['old'];new=value['new']
    for p in parts:old=old[p];new=new[p]
    new=new[::2]
    changed=[d for d in diffs if d['path'][:len(parts)]==parts]
    numeric=[d for d in changed if d['kind']=='numeric-value-change']
    signed=[d for d in changed if d['kind']=='signed-zero-only']
    formatting=[d for d in changed if d['kind']=='formatting-only']
    row_changes=[]
    for i,(a,b) in enumerate(zip(old,new)):
        av=a if isinstance(a,list) else [a];bv=b if isinstance(b,list) else [b]
        delta=[y-x for x,y in zip(av,bv)]
        if any(x!=0 for x in delta):
            row_changes.append({'oldRow':i,'newEvenRow':2*i,'time':value['old']['times'][i],
                                'old':a,'newEven':b,'deltaNewMinusOld':delta,'normDelta':math.hypot(*delta)})
    maximum=max(row_changes,key=lambda r:r['normDelta']) if row_changes else None
    fields[field]={'rows':394,'changedNumericLeaves':len(numeric),'signedZeroOnlyLeaves':len(signed),
                   'formattingOnlyLeaves':len(formatting),'numericChangedRows':len(row_changes),
                   'firstChangedNumericRow':row_changes[0] if row_changes else None,'largestRowDelta':maximum}
summary={'numeric-value-change':sum(d['kind']=='numeric-value-change' for d in diffs),
         'signed-zero-only':sum(d['kind']=='signed-zero-only' for d in diffs),
         'formatting-only':sum(d['kind']=='formatting-only' for d in diffs)}
assert all(p.read_bytes()==raw[k] for k,p in P.items())
result={'status':'INDEPENDENT_SAVED_EVEN_VERIFY_DIAGNOSIS_NOT_ACCEPTANCE',
        'inputs':{k:{'path':str(P[k]),'sha256':EXPECTED[k],'bytes':len(raw[k])} for k in P},
        'failedReceiptPreserved':True,'motion266ProjectionAlreadyPassedInOriginalFailedReceipt':True,
        'oldRows':394,'newRows':787,'projectedEvenRows':394,'numericLeavesCompared':numeric_leaves,
        'equalNumericLexemes':equal_numeric_lexemes,'differentNumericLeafLexemes':len(diffs),
        'classification':summary,'fields':fields,'differentLeaves':diffs,'inputsStable':True,
        'method':'Standard-library JSON decoder numeric-token hooks only; even-index row selection. No existing lexical/postcheck parser imported or rerun.',
        'limits':['Exact saved artifact diagnosis only; original failed receipt remains failed.',
                  'Native values, their decimal lexemes, IEEE754 signed zero and formatting are classified separately.',
                  'No native/sample/source/test/postchecker rerun or repair is performed.']}
OUT.mkdir()
(OUT/'receipt.json').write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
(OUT/'analysis-source.py').write_bytes(Path(__file__).read_bytes())
print(json.dumps({'receipt':str(OUT/'receipt.json'),'classification':summary,'fields':fields,
                  'firstDifferences':diffs[:8],'inputsStable':True},indent=2))
