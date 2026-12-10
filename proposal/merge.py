import json, os
from pypdf import PdfWriter, PdfReader
from pypdf.generic import DictionaryObject, NameObject, ArrayObject, FloatObject, NumberObject
d = os.path.dirname(os.path.abspath(__file__))
btn = json.load(open(os.path.join(d, '_btn.json')))
parts = ['_chooser.pdf', 'MAKE_SENSE_Mortgage_Service_Proposal_Mobile.pdf', 'MAKE_SENSE_Mortgage_Service_Proposal_Desktop.pdf']
w = PdfWriter()
for f in parts:
    for pg in PdfReader(os.path.join(d, f)).pages:
        w.add_page(pg)
H = float(w.pages[0].mediabox.height)
def link(src, target):
    l, t, r, b = [v * 0.75 for v in btn[src]]
    rect = ArrayObject([FloatObject(l), FloatObject(H - b * 1), FloatObject(r), FloatObject(H - t)])
    a = DictionaryObject({
        NameObject('/Type'): NameObject('/Annot'), NameObject('/Subtype'): NameObject('/Link'),
        NameObject('/Rect'): rect, NameObject('/Border'): ArrayObject([NumberObject(0), NumberObject(0), NumberObject(0)]),
        NameObject('/Dest'): ArrayObject([w.pages[target].indirect_reference, NameObject('/Fit')]),
    })
    ref = w._add_object(a)
    pg = w.pages[0]
    if '/Annots' not in pg: pg[NameObject('/Annots')] = ArrayObject()
    pg['/Annots'].append(ref)
link('btnMobile', 1)
link('btnDesk', 2)
w.add_metadata({'/Title': 'MAKE SENSE – הצעת שירות משכנתה'})
w.write(os.path.join(d, 'MAKE_SENSE_Mortgage_Service_Proposal.pdf'))
for f in ['_chooser.pdf', '_btn.json']:
    os.remove(os.path.join(d, f))
