from pathlib import Path as P
import json
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
class Flatten(BasePen):
 def _moveTo(self,p):self.paths.append([p])
 def _lineTo(self,p):self.paths[-1].append(p)
 def _qCurveToOne(self,b,c):
  a=self.paths[-1][-1]
  for i in range(1,7):
   u=i/6
   self._lineTo(tuple(round(x*(1-u)**2+2*y*u*(1-u)+z*u*u) for x,y,z in zip(a,b,c)))
f=TTFont('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
g=f.getGlyphSet()
font={}
for i in [*range(32,127),*range(161,256),338,339,376]:
 pen=Flatten(g);pen.paths=[];glyph=g[f.getBestCmap()[i]];glyph.draw(pen)
 font[chr(i)]=[glyph.width,[pts[::-1] for pts in pen.paths]]
P('src/font.json').write_text(json.dumps(font))
icons={}
for line in '''Home house bed chair armchair lamp sofa washing-machine refrigerator lightbulb key door-open
Food coffee cup-soda utensils apple cherry banana fish egg pizza carrot milk soup cooking-pot cake wine glass-water
Clothing shirt sport-shoe hat-glasses backpack watch glasses
Care bath shower-head droplet pill heart-pulse soap hand
Transport car bus bike plane train-front ship rocket truck
Communication phone mail message-circle bell mic radio megaphone
Technology monitor laptop battery power keyboard mouse printer smartphone camera usb
Education book pencil graduation-cap school ruler notebook library
Math plus minus equal divide x percent infinity radical
Navigation arrow-up arrow-down arrow-left arrow-right compass map-pin signpost flag
Accessibility person-wheelchair ear eye speech audio-lines hand-helping
Recreation gamepad dice-5 trophy music guitar tent ball-volleyball
Weather sun moon cloud cloud-rain snowflake wind umbrella zap
Tools hammer wrench drill axe scissors screwdriver shovel
Makers cpu cog bolt plug magnet box layers cable
Animals cat dog bird rabbit snail bug turtle
Nature tree-pine flower leaf mountain sprout trees waves
Objects clock check heart star circle triangle square diamond shield tag lock bookmark search trash-2'''.splitlines():
 cat,*names=line.split();icons[cat]={}
 for name in names:
  file=P('node_modules/lucide-static/icons/'+name+'.svg')
  if file.exists():icons[cat][name]='<svg'+file.read_text().split('<svg')[1]
print(sum(map(len,icons.values())))
P('src/icons.json').write_text(json.dumps(icons))
