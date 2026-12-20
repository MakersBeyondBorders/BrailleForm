from browser import *
click('learn')
t.select_option('#deck','Numbers')
t.check('#answerPrint')
t.click('#generate')
with t.expect_download(timeout=90000) as e:t.click('#lessonZip')
e.value.save_as('examples/BrailleForm-Digits.zip')
