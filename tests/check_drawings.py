import fitz,zipfile,xml.etree.ElementTree as ET
z=zipfile.ZipFile('examples/Coffee.zip')
assert not z.testzip() and len(z.namelist())==12
doc=fitz.open(stream=z.read('label.pdf'),filetype='pdf')
svg=ET.fromstring(z.read('label.svg'))
print(svg.attrib)
assert svg.get('width')=='72mm' and svg.get('height')=='32mm'
for path,(w,h) in zip(doc[0].get_drawings(),[(72,32),(1.55,1.55)]):
 a,b=path['rect'].width*25.4/72,path['rect'].height*25.4/72
 print(a,b);assert abs(a-w)<.001 and abs(b-h)<.001
