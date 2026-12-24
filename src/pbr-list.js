// ───────── v19: 기존 절차 생성 소재를 새 무늬로 연결 (번호|무늬|보조색|옵션) ─────────
// 옵션: rough 거칠기, metal, coat, trans, irid, sheen, hex/hex3 색, tile 반복, fur 털 길이, 나머지는 무늬 설정
const PBR_LEGACY=`80|wood|#8a5526|{"n":6,"seed":3,"rough":0.55}
81|wood|#c9a067|{"n":5,"seed":8,"ring":0.35,"pore":0.25,"rough":0.5}
82|wood|#38200f|{"n":6,"seed":14,"warp":6,"rough":0.45}
83|wood|#a8702f|{"n":5,"seed":21,"ring":0.75,"pore":0.1,"rough":0.6}
84|wood|#5a2c12|{"n":9,"seed":27,"ring":0.6,"rough":0.42}
85|charred|#070605|{"rough":0.85}
86|wood|#4e4032|{"n":8,"seed":33,"ring":0.8,"pore":1,"planks":4,"rough":0.9,"bump":1.7}
87|grain|#c9a877|{"g":170,"mix":0.12,"rough":0.95,"rip":6,"ra":2}
88|grain|#a86c2c|{"g":150,"mix":0.2,"rough":0.9,"rip":7,"ra":4}
89|grain|#5a432b|{"g":160,"mix":0.25,"rough":0.42,"rip":5,"ra":2,"wh":0.03}
90|grain|#121112|{"g":110,"mix":0.3,"rough":0.8,"wh":0.03}
91|grain|#7a3218|{"g":130,"mix":0.25,"rough":0.95,"a":0.9,"wh":0.02}
92|grain|#8d6a3a|{"g":64,"mix":0.25,"rough":0.8,"a":1.1,"wh":0.14}
93|grain|#3d160a|{"g":56,"mix":0.3,"a":1.6,"wh":0.12,"rough":0.8}
94|grain|#52200f|{"g":80,"mix":0.3,"a":1.4,"wh":0.1,"rough":0.82}
95|grain|#64321a|{"g":110,"mix":0.28,"a":1.1,"wh":0.08,"rough":0.84}
96|grain|#5e311d|{"g":150,"mix":0.25,"a":0.9,"wh":0.05,"rough":0.86}
97|grain|#1f2425|{"g":190,"mix":0.25,"a":0.7,"wh":0.05,"rough":0.88}
98|grain|#1c2020|{"g":230,"mix":0.2,"a":0.45,"wh":0.03,"rough":0.88}
99|stucco|#30353a|{"n":170,"a":0.3,"c":0.2,"rough":0.8}
100|stucco|#23262a|{"n":230,"a":0.16,"c":0.12,"rough":0.7}
101|granite|#4a453f|{"g":24,"dark":0.28,"light":0.24,"rough":0.7}
102|granite|#17171a|{"g":28,"dark":0.45,"light":0.07,"rough":0.3,"hex3":"#c9c4ba"}
103|rock|#4b3b2f|{"seed":4,"a":1.7,"rough":0.95}
104|gravel|#4e4f4c|{"g":9,"hex3":"#c9c4b6","rough":0.55,"a":3.4}
105|strata|#9c8c6f|{"n":7,"w":0.8,"a":1.1,"rough":0.88,"hex3":"#efe6d2"}
106|pores|#1f1f22|{"g":16,"p":0.75,"dp":2.2,"rough":0.88,"st":0.5}
107|pores|#6d685a|{"g":14,"p":0.85,"dp":2.4,"rough":0.95}
108|marble|#8f8a84|{"seed":0,"rough":0.2,"coat":0.4}
109|marble|#cfe3d8|{"seed":5,"rough":0.2,"coat":0.4,"hex":"#2c5a48","cloud":0.35}
110|marble|#ebe7df|{"seed":11,"rough":0.16,"coat":0.5,"hex":"#19191c","cloud":0}
111|strata|#8f5a30|{"n":10,"w":1.4,"a":0.9,"rough":0.92,"hex3":"#e3b98a"}
112|pores|#6f6d67|{"g":7,"p":0.28,"dp":1.1,"rough":0.9,"st":1}
113|trowel|#6d6e67|{"rough":0.82,"a":2.5,"st":1.1}
114|trowel|#cbc5ba|{"rough":0.95,"a":2.5,"st":0.8}
115|granite|#6b3e17|{"g":44,"dark":0.22,"light":0.3,"hex3":"#e9bd88","rough":0.92,"relief":1}
116|terrazzo|#6a5a49|{"g":13,"hex3":"#c7663f","rough":0.3,"coat":0.3}
117|gravel|#5f4a36|{"g":7,"a":4,"hex3":"#e2d6bf","rough":0.85}
118|asphalt|#17181a|{"rough":0.92,"hex3":"#a7a7a2","bump":0.8}
119|bead|#8f2f12|{"g":34,"a":4,"hex3":"#ff9a66","rough":0.7}
120|bead|#0f4247|{"g":22,"a":6,"hex3":"#7fd3d4","rough":0.4,"coat":0.3}
121|grain|#4b3b78|{"g":90,"a":1.1,"mix":0.3,"wh":0.03,"rough":0.8}
122|grain|#1f4d33|{"g":120,"a":0.9,"mix":0.3,"wh":0.02,"rough":0.88}
123|trowel|#d2cec2|{"a":0.35,"rough":1,"st":0.6}
124|tiles|#e8eef0|{"n":6,"rough":0.14,"coat":0.8}
125|brick|#c4b8a6|{"rows":8,"cols":4,"rough":0.9,"hex3":"#4a2418","c3":0.55}
126|pile|#7a4c25|{"g":44,"fur":0.1,"sheen":0.5,"rough":1}
127|pile|#c08f5e|{"g":80,"a":0.6,"fur":0.035,"sheen":0.8,"rough":0.8}
128|boucle|#b8a988|{"g":18,"fur":0.05,"sheen":0.5,"rough":1}
129|crush|#3d0f1a|{"sheen":1,"rough":0.7}
130|pile|#3f7f8e|{"g":36,"fur":0.17,"sheen":0.5,"rough":1}
131|felt|#475a42|{"mel":0.9,"hex3":"#b9c9a8","sheen":0.3,"rough":1}
132|weave|#b9ae8f|{"n":44,"mono":1,"slub":0.2,"rough":0.95,"sheen":0.2}
133|knit|#6a2c17|{"n":18,"rough":0.98,"sheen":0.4}
134|weave|#141c34|{"n":70,"mono":1,"ply":1,"rough":0.45,"a":0.8}
135|weave|#c9d2dc|{"n":56,"tw":2,"rough":0.92,"slub":0.5,"hex":"#2c4870"}
136|weave|#7d6a45|{"n":38,"mono":1,"slub":0.8,"var":0.6,"rough":0.95}
137|creased|#7d5a32|{"hex3":"#e2c79c","rough":0.95}
138|coldpress|#cfc6b2|{"rough":1}
139|smooth||{"rough":0.05,"f":0,"c":0}
140|smooth||{"rough":0.14,"f":0.01,"c":0}
141|smooth||{"rough":0.18,"f":0.01,"c":0}
142|hair||{"rough":0.34,"aniso":0.7}
143|patina|#5f4417|{"r":0.42,"rough":0.42,"c3":0.15,"hex3":"#3b2a10"}
145|smooth||{"rough":0.62,"f":0.12,"st":0.1,"coat":0.05,"sheen":0.3}
146|stucco|#17191a|{"n":120,"a":0.25,"rough":0.85,"coat":0}
147|smooth||{"rough":0.28,"coat":0.25}
148|smooth|#d9dbd2|{"rough":0.12,"coat":0.9,"st":0.3}
149|smooth||{"rough":0.04,"trans":0.88,"coat":0.6,"f":0,"thickness":0.8,"hex":"#7fd0ef"}
150|smooth|#1f8f7a|{"rough":0.08,"trans":0.8,"coat":0.6,"st":0.3,"thickness":1.2,"hex":"#6fdcc6"}
153|wood|#9c7340|{"n":5,"seed":41,"ring":0.7,"rough":0.5}
154|wood|#6d2c17|{"n":7,"seed":47,"ring":0.4,"pore":0.3,"rough":0.4}
155|wood|#c4965a|{"n":6,"seed":52,"ring":0.3,"pore":0.15,"warp":7,"rough":0.38}
156|wood|#3a110d|{"n":10,"seed":58,"ring":0.45,"rough":0.3,"coat":0.3}
157|wood|#5d5342|{"n":9,"seed":63,"ring":1,"pore":1,"rough":0.95,"bump":2.2}
158|bamboo|#8f7a35|{"n":7,"rough":0.42,"coat":0.15}
159|wood|#0f0908|{"n":12,"seed":69,"ring":0.5,"pore":0.4,"rough":0.24,"coat":0.3}
160|ply|#8a5426|{"n":8,"rough":0.65}
161|wood|#4a2413|{"n":7,"seed":74,"rough":0.26,"coat":0.35}
162|rings|#6b4319|{"n":2,"k":22,"rough":0.75}
163|strata|#a38a62|{"n":7,"w":0.7,"po":1,"a":0.5,"rough":0.5,"hex3":"#f1e6d0"}
164|marble|#b9a284|{"seed":17,"rough":0.18,"coat":0.4,"cloud":1.3}
165|marble|#dcefe2|{"seed":23,"rough":0.16,"coat":0.6,"trans":0.25,"hex":"#6fae8b","fine":0.4,"cloud":1.6}
166|smooth|#3a3844|{"rough":0.04,"coat":1,"st":0.8}
167|strata|#3f3a37|{"n":13,"w":2.4,"a":0.7,"rough":0.65,"hex3":"#d6cdc4"}
168|pores|#251c1a|{"g":12,"p":0.9,"dp":2.6,"rough":0.95}
169|strata|#46423a|{"n":18,"w":1.1,"a":1.6,"rough":0.6}
170|granite|#4e1f18|{"g":34,"dark":0.12,"light":0.25,"rough":0.5,"hex3":"#e2bdae"}
171|crack|#4a2f18|{"n":6,"rough":0.98}
172|crack|#2b231d|{"n":9,"rough":0.32,"cup":1.6,"w":0.05}
173|tread|#3a281d|{"rough":0.7,"hex":"#7a5a45"}
174|trowel|#7d3e29|{"rough":0.65,"a":4}
175|crack|#4d371f|{"n":5,"w":0.12,"cup":1.2,"rough":0.95}
176|grass|#1f3a10|{"g":30,"sp":1.4,"hex3":"#c9c26a","rough":0.85,"fur":0.1}
177|grass|#0d3f24|{"g":34,"sp":0.9,"dry":0,"rough":0.5,"fur":0.08}
178|straw|#7d6328|{"g":11,"sp":0.7,"hex3":"#f3e0a4","rough":0.85}
179|moss|#22330f|{"hex3":"#a9bf5a","rough":1,"fur":0.03}
180|bark|#23150c|{"n":8,"rough":1,"bump":1.3}
181|leaf|#0b2a18|{"n":2,"m":9,"sl":1.2,"rough":0.28,"hex3":"#7fb08a","coat":0.3}
182|leaf|#7a2610|{"n":2,"m":6,"sl":2.4,"rough":0.6,"hex3":"#f0a860"}
183|leaf|#3e6d20|{"n":1,"m":16,"sl":1.5,"rough":0.36,"hex3":"#c9e08c"}
186|smooth||{"rough":0.1,"f":0,"c":0}
187|hair||{"rough":0.36,"aniso":0.7}
188|crumple||{"rough":0.22,"n":4}
189|patina|#3f9a83|{"r":0.42,"rough":0.62,"metal":0.55,"hex":"#a8623a","hex3":"#8fd0bb"}
190|patina|#8a3d17|{"r":0.36,"rough":0.8,"metal":0.5,"hex":"#6d625b","hex3":"#c9702c"}
191|cast|#242422|{"rough":0.7,"metal":0.85}
192|flake|#3d2352|{"g":170,"rough":0.3,"metal":0.6,"coat":1}
193|weave|#a8946c|{"n":30,"mono":1,"slub":0.4,"rough":0.95}
194|dots|#132838|{"n":18,"rough":0.7}
195|tweed|#5d5346|{"n":64,"rough":1,"sheen":0.5,"hex3":"#e6dccb"}
196|basket|#5d3c1c|{"n":7,"k":3,"rough":0.6}
197|weave|#a89a3a|{"n":14,"mono":1,"ply":5,"rough":0.7}
198|rib|#4a120f|{"n":46,"w":3,"rough":0.45,"sheen":0.6}
199|carbon||{"n":10,"rough":0.22,"coat":1,"hex":"#33373e"}
200|rib|#4e3617|{"n":18,"rough":0.95,"sheen":0.7}
201|satin|#c493a6|{"rise":50,"rough":0.3,"sheen":0.8,"aniso":0.5}
202|satin|#4a69a2|{"rise":50,"seed":11,"n":2,"w":3,"rough":0.26,"sheen":0.6,"aniso":0.6}
203|weave|#caa3b4|{"n":90,"mono":1,"a":0.6,"rough":0.35,"trans":0.35,"thickness":0.1,"sheen":0.6}
204|kraftbox|#7d5a30|{"hex3":"#e6cfa6","rough":0.95}
205|rib|#5d0a16|{"n":40,"a":0.9,"f":0.2,"rough":0.35,"sheen":0.5}
206|pile|#b08a72|{"g":110,"a":0.7,"sheen":0.8,"fur":0.018}
207|boucle|#c79f62|{"g":26,"sheen":0.6,"fur":0.03}
208|pile|#6d4825|{"g":64,"sheen":0.7,"fur":0.05}
209|pile|#a06a4e|{"g":52,"sheen":0.6,"fur":0.08}
210|pile|#8f7a64|{"g":46,"sheen":0.6,"fur":0.1}
211|pile|#a08963|{"g":40,"sheen":0.5,"fur":0.15}
212|pile|#4e4034|{"g":32,"sheen":0.5,"fur":0.24}
213|pile|#4a2f20|{"g":40,"ang":0.4,"sp":0.7,"sheen":0.4,"fur":0.035}
214|pile|#26130c|{"g":26,"sp":0.9,"a":1.8,"rough":0.35,"sheen":0.2,"fur":0.06}
215|felt|#8a9222|{"sheen":0.3,"rough":1}
216|nubuck|#7a4d2b|{"sheen":0.8,"rough":0.98}
217|leather|#4d2210|{"n":22,"rough":0.48}
218|leather|#22150f|{"n":36,"a":1.2,"st":0.1,"rough":0.38}
219|nubuck|#6b5238|{"sheen":0.4,"rough":0.98}
220|leather|#2a140c|{"n":16,"wr":0.8,"st":1.6,"rough":0.62}
221|smooth||{"rough":0.06,"coat":1,"f":0,"hex":"#7a0f1a"}
222|leather|#100b0a|{"n":14,"a":3,"wr":1,"rough":0.5}
223|smooth||{"rough":0.45,"f":0.1,"coat":0.1}
224|smooth||{"rough":0.28,"coat":0.4}
225|stucco||{"n":60,"a":0.35,"rough":0.42,"trans":0.3,"coat":0.2}
226|stucco|#403c70|{"n":90,"a":0.45,"rough":0.88,"coat":0}
227|spark||{"n":130,"a":0.4,"rough":0.72,"coat":0}
228|smooth||{"rough":0.36,"trans":0.35,"coat":0.4,"thickness":0.6}
229|smooth||{"rough":0.03,"trans":0.95,"coat":0.6,"f":0,"thickness":0.4,"hex":"#eaf6fa"}
230|smooth||{"rough":0.03,"trans":0.85,"coat":1,"f":0,"thickness":1.2,"hex":"#b07be0"}
231|smooth|#c49a5a|{"rough":0.4,"trans":0.75,"coat":0.2,"st":0.4,"thickness":1.2,"hex":"#f6dcae"}
232|smooth||{"rough":0.02,"trans":0.95,"coat":0.6,"f":0,"thickness":0.8,"hex":"#dff2f4"}
233|crumple||{"rough":0.06,"trans":0.92,"coat":0.8,"n":4,"thickness":0.05,"hex":"#fafcff"}
234|paper|#c4c4c0|{"fib":0.2,"a":0.15,"rough":0.7,"trans":0.45,"thickness":0.05}
235|paper|#8f7f52|{"fib":0.95,"g":12,"dk":0.45,"lt":0.7,"a":0.7,"L":1,"rough":1}
236|paper|#4e3f2f|{"fib":0.9,"g":26,"dk":0.7,"lt":0.4,"rough":1}
237|smooth||{"rough":0.3,"coat":0.25,"f":0.03}
238|fold|#d9c6b6|{"n":2,"a":7,"rough":0.9,"trans":0.15,"thickness":0.05}
239|bubble|#a9cfda|{"n":8,"rough":0.08,"trans":0.75,"coat":0.8,"thickness":0.1,"hex":"#e2f2f6"}
240|lattice||{"n":18,"rough":0.85}
241|studs||{"n":18,"rough":0.22,"metal":0.9}
242|studs||{"n":16,"r":0.47,"a":5,"rough":0.16,"coat":0.9}
250|ice|#2f7fa5|{"rough":0.06,"coat":1,"trans":0.35,"hex":"#a9dcec"}
251|ice|#1c6f9e|{"rough":0.2,"a":3,"coat":0.7,"trans":0.3,"hex":"#79c3e2"}
252|rime|#6f9db8|{"hex3":"#ffffff","rough":0.4,"hex":"#cfe4ee"}
253|drift|#9db8d8|{"rough":0.95}
254|groom|#a9c2d3|{"rough":0.85,"hex":"#eef3f6"}
255|milkopal||{"blend":1,"pal":["#eaf1ee","#7fd0f2","#eaf1ee","#7fe3b4","#eaf1ee","#f6c76c","#eaf1ee","#f58a6e","#eaf1ee","#b796ec"],"irid":0.5,"coat":1,"rough":0.08}
256|nacre||{"rough":0.18,"irid":0.9,"coat":1,"pal":["#dfe9e4","#c9d7ee","#ecd2e2","#bfe2dc","#f0e6cf"]}
257|pearl|#c9a9a4|{"c3":0.7,"hex3":"#ffd0dc","irid":0.9,"rough":0.16,"a":0.3,"hex":"#f0e2da","coat":0.8}
258|holo||{"rough":0.12,"metal":0.9,"irid":1,"blend":1,"n":3,"pal":["#ff9bd2","#ffe08a","#9bf0b0","#8ad4ff","#c3a0ff"]}
259|pearl|#b46cc0|{"irid":1,"rough":0.12,"metal":0.7,"a":0.4,"hex3":"#58c7e0"}
260|smooth||{"irid":0.9,"rough":0.3,"metal":0.9,"coat":0.2,"f":0.05,"hex":"#4a7fae"}
261|cookie|#3a1d0c|{"rough":0.92}
262|crumb|#8a4a1a|{"g":9,"rough":0.85}
263|pores|#7d3c1e|{"g":9,"p":0.2,"dp":0.8,"rough":0.88}
264|smooth|#32150a|{"rough":0.3,"coat":0.4,"st":0.2}
265|smooth||{"rough":0.05,"coat":1,"trans":0.5,"hex":"#ee5a70","thickness":1}
266|crazing|#1c4238|{"rough":0.1,"coat":1,"n":6,"k":0.3}
267|smooth||{"rough":0.1,"trans":0.8,"coat":0.7,"hex":"#ff8a50","thickness":1.4}
268|cream|#e3cfa4|{"n":5,"rough":0.6,"hex":"#fff6e4","a":16}
269|tiles|#c4bbab|{"n":7,"rough":0.18,"coat":0.6,"tilt":0.6}
270|brick|#5d5348|{"rows":6,"cols":3,"g":0.04,"rough":0.95,"hex3":"#c2a48c","c3":0.6}
271|stucco|#a89c7d|{"n":14,"a":9,"c":0.5,"rough":0.98}
272|stucco|#5d7050|{"n":60,"a":0.5,"rough":0.5,"coat":0.1}
273|trowel|#a88b70|{"a":6,"rough":0.98,"st":1.2}
274|corrug||{"n":12,"a":4,"rough":0.32,"coat":0.4}
275|weld||{"n":10,"rough":0.8,"bump":0.5}
276|lattice|#4a4170|{"n":24,"a":1.2,"rough":0.95}
277|studs||{"n":20,"rough":0.62,"a":2.6}
278|lattice|#3c4146|{"n":34,"a":0.8,"rough":0.8}
279|leafcr||{"rough":0.24}
280|fold|#9aa0a8|{"n":3,"a":8,"rough":0.16}
281|glitter|#4a1060|{"g":64,"irid":0.9,"coat":1,"rough":0.16,"metal":0.5,"hex3":"#ffd0f6"}
282|pearl|#b06a80|{"irid":0.6,"coat":1,"rough":0.16,"hex3":"#ffe6dc","c3":0.8}
283|corrug||{"n":10,"a":4.5,"rough":0.36,"metal":0.9}`
// v18 무늬 가운데 다시 그린 것 (이름|무늬|색1|색2|옵션)
const PBR_FIX=`에메랄드|crystal|||{"rise":14}
루비|crystal|||{"rise":14}
사파이어|crystal|||{"rise":14}
시트린|crystal|||{"rise":14}
래브라도라이트|crystal|||{"rise":14}
다이아몬드|crystal|||{"rise":14}
이슬 맺힌 잎|dew|||{"rise":35}
젖소|cow|#f3efe8|#1b1715|{"n":5,"sheen":0.08}
지브라|zebra|#f1ede5|#141414|{"sheen":0.08}
공작석|agate|#22845a|#083a22|{"cell":3,"k":9,"hex3":"#7cc7a0","c3":0.55}
마노|agate|#b9754f|#efe0cd|{"n":1,"k":15,"seed":3,"hex3":"#fbf6ee"}
오닉스 밴드|agate|#141214|#e9e2d8|{"n":1,"k":11,"seed":11,"hex3":"#ffffff"}
자수정 결정|druse|#a27ad0|#3a1568|{"n":10,"hex3":"#f6efff"}
로즈쿼츠|druse|#f0c3ca|#b97682|{"n":8,"hex3":"#ffffff"}
얼음 결정|druse|#e4f3fa|#7fa9c2|{"n":8,"hex3":"#ffffff"}
호랑이|tiger|#cf8a45|#1a120c|{"hex3":"#f6ead6"}
다마스커스 강|damascus|#bfc4c8|#3a3d42|{"k":17}
해머톤 구리|dimple|||{"n":11}
열변색 티타늄|heat|||{"blend":1,"pal":["#c9b27a","#c98a3a","#8f4a6a","#3f4fb0","#5fb0d0"]}
현무암 주상절리|hex|#4a4a4e|#0d0d0f|{"n":6,"raise":1,"a":5,"f":1}
헥사곤 타일|hex|||{"n":9,"f":0.02}
블랙 헥사곤 타일|hex|||{"n":9,"f":0.02}
헥스 아머|hex|||{"n":7,"raise":1,"a":4,"f":0.02}
벌집|comb|#e9ae45|#8a4e0c|{"n":9}
귤 껍질|orange||#c4580a|{}
콘크리트 블록|brick|||{"rows":6,"cols":3,"g":0.04}
서브웨이 타일|brick|||{"rows":10,"cols":5,"g":0.03,"f":0.05,"wob":0,"a":1.2}
붉은 벽돌|brick|||{"rows":10,"cols":5,"g":0.07,"hex3":"#3c1c14","c3":0.5}
흰 페인트 벽돌|brick|||{"rows":10,"cols":5,"g":0.05,"f":0.35}
니트 크림|knit||#b8a98a|{"n":20}
니트 버건디|knit||#300a12|{"n":20}
청키 니트|knit||#8f8468|{"n":9,"a":4}
바스켓 위브|basket||#4a2f14|{"n":8,"k":4}
캔버스 직조|weave|||{"n":36,"mono":1,"slub":0.4}
월넛 판재|wood|||{"seed":4,"planks":4}
화이트 오크 판재|wood|||{"seed":8,"planks":4,"ring":0.45}
에보니 판재|wood|||{"seed":12,"planks":4,"n":10}
체리 판재|wood|||{"seed":16,"planks":4,"pore":0.3}
무광 블랙 랩핑|stucco|||{"n":200,"a":0.15}
세라믹 코팅 블루|smooth|||{}
파우더 코팅 그린|stucco|||{"n":80,"a":0.6}
파우더 코팅 옐로|stucco|||{"n":80,"a":0.6}
마카롱|stucco||#d98aa0|{"n":110,"a":0.5,"c":0.12}
스텔스 패널|panel|||{"n":2}
우주선 판금|panel|||{"n":3}
실리콘 웨이퍼|waferp|||{"n":4}
스프링클|sprinkle|||{"pal":["#e4507a","#4fb6e8","#ffd23f","#ffffff","#7bd389"]}
포지드 카본|forged|#2f3338||{}
골드 스팽글|sequin|#d9b056||{"n":16}
칼라카타 대리석|marble||#857b70|{"gold":1,"hex3":"#c79a4e","seed":2}
네로 마르퀴나|marble|||{"seed":31,"cloud":0}
그린 대리석|marble|||{"seed":37,"cloud":0.3}
로소 대리석|marble|||{"seed":43}
핑크 오닉스|marble|||{"seed":53,"cloud":2}
터키석|crazing|#35b3a4|#3a2a1a|{"n":5,"k":0.95}
드래곤 비늘|scales|||{"n":7,"keel":1,"a":3}
뱀피|python|#a59a70|#2b2618|{"n":22,"hex3":"#d8cda6"}
기린|giraffe|||{}
와플|waffle|||{}
수박 껍질|melon|#7fb850|#143a14|{}`
// 새 소재 (v18 목록과 같은 형식: 이름|그룹|무늬|색1|색2|금속|거칠기|코팅|투과|무지개|광택|이방성|검색어|옵션)
const PBR_NEW=`청자 빙렬|한국 전통|crazing|#9dbfae|#4e6a58|0|.1|1|0|0|0|0|celadon crackle glaze 고려청자 비색 유약|{"n":8}
달항아리 백자|한국 전통|smooth|#efeeea|#d9dbd9|0|.14|.9|0|0|0|0|white porcelain moon jar 조선백자|{"st":0.9}
분청 귀얄|한국 전통|buncheong|#ded8c8|#6d6455|0|.4|.4|0|0|0|0|buncheong brush slip 분청사기 귀얄
옹기 유약|한국 전통|onggi|#6b3a1c|#26120a|0|.24|.6|0|0|0|0|onggi earthenware 항아리 장독
나전칠기|한국 전통|najeon|#120e0d||0|.1|1|0|.75|0|0|mother of pearl lacquer 자개 옻칠|{"pal":["#120e0d","#cfe6e0","#e6c8df","#b8d4f0","#f0e2c0","#bfe8cf"]}
옻칠 주칠|한국 전통|smooth|#8f1d17||0|.1|1|0|0|0|0|red lacquer 옻칠 칠기
옻칠 흑칠|한국 전통|smooth|#0f0c0b|#2a1a14|0|.07|1|0|0|0|0|black lacquer 흑칠|{"st":0.5}
단청 연화문|한국 전통|dancheong|#1f7a6a||0|.7|0|0|0|0|0|dancheong lotus 사찰 문양 오방색|{"pal":["#1f7a6a","#c8372d","#2456a6","#e9b83a","#4fa98c","#f3ead6"]}
한지 창호|한국 전통|changho|#efe6d2|#5a3a22|0|.9|0|.15|0|0|0|changho lattice window 창살 문살|{"n":4}
닥종이 한지|한국 전통|paper|#efe4c8|#8f7a4a|0|1|0|.1|0|0|0|hanji mulberry paper 닥나무|{"fib":1,"g":11,"dk":0.4,"lt":0.8,"a":0.9,"L":1.2}
조각보|한국 전통|jogak|#e8dcc6||0|.6|0|.2|0|.4|0|jogakbo patchwork 보자기 모시|{"pal":["#d9566a","#f2c14e","#4a8f8c","#f3e9d8","#6a5aa0","#e88f5a","#2f5f9a","#cfe0c8"]}
모시|한국 전통|weave|#e9e6d6|#cfcab2|0|.8|0|.3|0|.1|0|mosi ramie 여름 원단|{"n":64,"mono":1,"slub":0.6,"a":0.8}
삼베|한국 전통|weave|#c2a878|#7d6536|0|.95|0|0|0|0|0|sambe hemp 대마 원단|{"n":34,"mono":1,"slub":0.9,"var":0.7}
기와|한국 전통|giwa|#4b5054|#1c1f22|0|.75|.1|0|0|0|0|giwa roof tile 한옥 지붕|{"n":5}
대청마루|한국 전통|brickwood|#9a6535|#4a2a12|0|.35|.25|0|0|0|0|daecheong maru 우물마루 한옥|{"rows":7}
화문석|한국 전통|basket|#d2bc82|#8a7038|0|.7|0|0|0|0|0|hwamunseok sedge mat 돗자리 왕골|{"n":14,"k":3}
황토벽|한국 전통|paper|#c08a4f|#7a4a22|0|1|0|0|0|0|0|hwangto clay wall 흙벽 볏짚|{"g":13,"fib":0.75,"dk":0.5,"lt":0.65,"a":1.6,"L":7,"c":0.2,"hex3":"#ecd08a"}
소프트터치 블랙|제품 마감|stucco|#1c1d1f||0|.82|0|0|0|.35|0|soft touch matte 소프트터치 우레탄|{"n":240,"a":0.1}
소프트터치 샌드|제품 마감|stucco|#cdbfae||0|.8|0|0|0|.35|0|soft touch sand cmf|{"n":240,"a":0.1}
방전 부식 VDI 27|제품 마감|spark|#d8d9da||0|.62|0|0|0|0|0|vdi edm spark texture 사출 금형|{"n":140,"a":0.5}
방전 부식 VDI 36|제품 마감|spark|#3a3d42||0|.75|0|0|0|0|0|vdi edm coarse texture|{"n":80,"a":0.9}
하이글로시 화이트|제품 마감|smooth|#f5f5f3||0|.05|1|0|0|0|0|high gloss white 피아노 광택|{"f":0,"c":0}
피아노 블랙|제품 마감|smooth|#08080a||0|.04|1|0|0|0|0|piano black gloss 유광|{"f":0,"c":0}
샌드블라스트 스페이스그레이|제품 마감|stucco|#74777c||1|.42|0|0|0|0|0|sandblast anodized space gray 아노다이징|{"n":230,"a":0.22,"c":0.02}
샌드블라스트 로즈|제품 마감|stucco|#d8a69a||1|.42|0|0|0|0|0|sandblast rose gold 아노다이징|{"n":230,"a":0.22,"c":0.02}
샌드블라스트 민트|제품 마감|stucco|#9cc7b4||1|.42|0|0|0|0|0|sandblast mint 아노다이징|{"n":230,"a":0.22,"c":0.02}
티타늄 헤어라인|제품 마감|hair|#8f8a83||1|.38|0|0|0|0|.8|titanium brushed 티타늄 내추럴
매트 세라믹|제품 마감|smooth|#e6e2da||0|.5|0|0|0|0|0|matte ceramic 무광 도자|{"f":0.08,"st":0.12}
마이크로 도트 그립|제품 마감|studs|#2b2d31||0|.7|0|0|0|0|0|micro dot grip 그립 돌기|{"n":38,"a":1}
다이아 널링|제품 마감|lattice|#b9bcc0||1|.28|0|0|0|0|0|diamond knurling 널링 손잡이|{"n":22,"a":3}
반투명 스모크|제품 마감|smooth|#6a6d74||0|.25|.5|.8|0|0|0|translucent smoke 반투명 플라스틱|{"f":0.03}
반투명 오렌지|제품 마감|smooth|#ff8a3d||0|.2|.5|.8|0|0|0|translucent orange 젤리 플라스틱|{"f":0.03}
재생 플라스틱|제품 마감|terrazzo|#ece8df|#2f6f8f|0|.5|.1|0|0|0|0|recycled plastic 업사이클 병뚜껑|{"g":11,"hex3":"#f08a3c"}
부클레 크림|원단 패턴|boucle|#ece3d2|#a89a80|0|1|0|0|0|.5|0|boucle 부클 소파|{"g":26,"fur":0.02}
테리 타월|원단 패턴|boucle|#8fb4c2|#4a7484|0|1|0|0|0|.4|0|terry towel 수건|{"g":40,"fur":0.02}
네오프렌|원단 패턴|smooth|#23262b||0|.8|0|0|0|.5|0|neoprene 잠수복 스쿠바|{"f":0.15}
에어 메시|원단 패턴|dots|#d9dcde|#4a4f55|0|.8|0|0|0|.2|0|air mesh 운동화 메시|{"n":20}
리브 저지|원단 패턴|rib|#7f8a6a|#3c4430|0|.95|0|0|0|.5|0|rib knit jersey 골지|{"n":26}
패딩 라인|원단 패턴|quiltbox|#c8d0d4||0|.35|.1|0|0|.4|0|puffer channel 패딩 점퍼|{"n":4}
레이스|원단 패턴|lace|#f4eee4|#5a3f45|0|.9|0|0|0|.2|0|lace 레이스 자수|{"n":3}
다마스크 자카드|원단 패턴|damask|#6a1f33|#c79a5c|0|.5|0|0|0|.5|0|damask jacquard 자카드 문직|{"n":3}
카무플라주|원단 패턴|camo|#6b6a45||0|.9|0|0|0|.2|0|camouflage 위장 밀리터리|{"pal":["#8a8258","#4d5a34","#3a2c1e","#1b1c18"]}
노출 콘크리트 거푸집|건축·바닥|boardform|#b0aca4|#6a665e|0|.9|0|0|0|0|0|board formed concrete 송판 노출|{"n":6}
OSB 합판|건축·바닥|osb|#cda468|#7a5226|0|.75|0|0|0|0|0|osb strand board 우드칩
흡음 피라미드폼|건축·바닥|acoustic|#33363b||0|1|0|0|0|0|0|acoustic foam 흡음재 스튜디오|{"n":6}
목재 루버|건축·바닥|slat|#a8713e|#150d07|0|.45|.15|0|0|0|0|wood louver 템바보드 루버|{"n":12}
익스팬디드 메탈|건축·바닥|weld|#8f9499|#08090a|1|.4|0|0|0|0|0|expanded metal 철망 익스팬디드|{"n":9}
스틸 그레이팅|건축·바닥|grating|#8c9196|#070808|1|.4|0|0|0|0|0|steel grating 그레이팅 배수|{"n":12}
마이크로시멘트|건축·바닥|trowel|#b9b1a5|#8a8175|0|.6|.1|0|0|0|0|microcement 마이크로토핑|{"a":0.4}
베네치안 플라스터|건축·바닥|trowel|#c08a70|#7d4632|0|.25|.4|0|0|0|0|venetian plaster 스투코 광택|{"a":1.4,"st":2.6}
스펀지|공예와 식품|sponge|#e9bd3a|#9a6f14|0|1|0|0|0|0|0|sponge 스폰지 구멍
에메랄드 컷 유약|공예와 식품|crazing|#1f7f73|#0c3a36|0|.08|1|0|0|0|0|crackle glaze teal 크랙 유약 접시|{"n":7,"k":0.8}
젖소|동물 무늬|cow|#f3efe8|#1b1715|0|.9|0|0|0|.5|0|cow print 젖소 무늬 얼룩
열대 수면|액체·얼음|water|#1f9fc0|#0b5f86|0|.06|1|.2|0|0|0|tropical water 바다 수면 코스틱|{"foam":0.6,"a":9}
심해 수면|액체·얼음|water|#0c2f4a|#051522|0|.06|1|0|0|0|0|deep ocean 바다 물결|{"a":10}
홀로그램 필름|특수 광택|holo|#ffffff||.9|.1|.5|0|1|0|0|holographic film 홀로 스티커|{"n":2,"blend":1,"pal":["#ff8fcf","#ffd98a","#a8f5b8","#7fd0ff","#b79bff"]}
샴페인 글리터|특수 광택|glitter|#dcb77a|#6a4a1e|.85|.2|.6|0|.2|0|0|champagne glitter 글리터 파티|{"g":70}
실버 글리터|특수 광택|glitter|#d4d8de|#4a4e55|.9|.16|.6|0|.35|0|0|silver glitter 은색 반짝이|{"g":80}
호랑이|동물 무늬|tiger|#d9822b|#17100c|0|.85|0|0|0|.05|0|tiger 호피 줄무늬 타이거|{"hex3":"#f6ead6"}
치타|동물 무늬|spots|#dcae6c|#1c1410|0|.85|0|0|0|.05|0|cheetah 점박이 치타|{"n":15,"r":0.3,"vr":0.35}
달마시안|동물 무늬|spots|#f5f2ec|#161414|0|.85|0|0|0|.05|0|dalmatian 강아지 점박이|{"n":7,"r":0.38,"vr":0.7,"p":0.85,"wb":0.05,"j":1}
무당벌레 등|동물 무늬|spots|#c41a14|#0d0b0b|0|.1|1|0|0|0|0|ladybug 무당벌레 딱지날개|{"n":4,"r":0.26,"vr":0.25,"wb":0.004,"j":0.35,"c":0.02,"f":0.02,"rd":1}
공작 깃털|동물 무늬|peacock|#1f6b4a||.35|.45|.3|0|.6|.2|0|peacock feather 공작새 눈꼴|{"n":4,"pal":["#1f6b3f","#a87a2c","#12a3a8","#141a5e","#6f9a34"]}
흰 깃털|동물 무늬|feather|#ddd8cc|#6f6a62|0|.85|0|0|0|.1|0|white feather 거위 백조 날개|{"n":5}
모르포 나비|동물 무늬|wing|#1d6fe0|#0a0c14|.4|.35|.3|0|.7|0|0|morpho butterfly 나비 날개 시맥|{"hex3":"#7fe0ff"}
비단잉어|동물 무늬|koi|#f2ede4|#a39a8c|0|.25|.8|0|.15|0|0|koi 잉어 비늘 홍백|{"hex3":"#e2521b"}
산호뱀|동물 무늬|bandsnake|#b3161a||0|.35|.4|0|0|0|0|coral snake 뱀 줄무늬|{"pal":["#b3161a","#e6c133","#141212"]}
거북 등딱지|동물 무늬|shellback|#8a6a2f|#2c2412|0|.55|.2|0|0|0|0|turtle shell 거북이 등갑|{"hex3":"#d9b65c"}
성게 껍데기|동물 무늬|urchin|#b98aa5|#5f3a55|0|.75|0|0|0|0|0|sea urchin 성게 바다|{"n":9}
물감 튀김|도장·코팅|splat|#f4f1ea||0|.5|.1|0|0|0|0|paint splatter 페인트 튀김 스플래시|{"pal":["#f3efe6","#e4382b","#1f4fd1","#f5b921","#151515","#22a06b"]}
두꺼운 유화|도장·코팅|impasto|#2d5fa0||0|.5|.25|0|0|0|0|impasto oil painting 유화 붓터치|{"pal":["#17315f","#2a68b0","#6fb4d6","#f2e3b4","#e9a13a","#c9512c"]}
벗겨진 철판 도장|도장·코팅|peel|#3c7d86|#6b3218|0|.6|0|0|0|0|0|peeling paint rust 녹 벗겨진 페인트|{"hex3":"#b5622b"}
위험 사선|도장·코팅|hazard|#f4b400|#161616|0|.5|.1|0|0|0|0|hazard stripe 안전 경고 줄무늬|{"n":3}
에브루 마블링|도장·코팅|ebru|#27418f||0|.5|.2|0|0|0|0|ebru marbling 마블링 물감|{"pal":["#1d2f6f","#e8dcc4","#c23b3b","#2f8a86","#eab548"],"hex3":"#f7f0df"}
재귀반사 시트|도장·코팅|retro|#e8ecee|#8c959c|.55|.25|.4|0|0|0|0|retroreflective 반사 시트 안전 표지|{"n":13}
캔디 플레이크 퍼플|도장·코팅|flake|#5a1b9c||.75|.25|1|0|.2|0|0|candy flake purple 메탈플레이크 보라|{"g":80,"a":1.6,"w":0.45,"hex3":"#e3b8ff"}
스톤 스프레이|도장·코팅|granite|#b7b0a4|#4c463f|0|.85|0|0|0|0|0|stone spray 석재 스프레이|{"g":80,"relief":1.6,"dark":0.25,"light":0.3}
허니콤 완충지|패키지|honeypaper|#c79a63|#4f3216|0|.95|0|0|0|0|0|honeycomb paper 완충 포장 벌집|{"n":7}
신문지|패키지|newsprint|#e2dccd|#2a2826|0|.95|0|0|0|0|0|newspaper newsprint 신문 활자|{}
모눈종이|패키지|ruled|#f6f7f3|#5aa3c9|0|.9|0|0|0|0|0|graph paper 모눈 제도 방안지|{"n":30}
바코드 라벨|패키지|barcode|#fbfbf9|#121212|0|.5|.1|0|0|0|0|barcode label 바코드 스티커|{"hex3":"#c2a274"}
물방울 포장지|패키지|polka|#f7c9d3|#d92b4b|0|.4|.3|0|0|0|0|polka wrapping paper 선물 포장지 도트|{"n":7}
셀로판 사탕지|패키지|fold|#ff4f7d||0|.06|1|.75|.4|0|0|cellophane candy wrapper 사탕 껍질|{"n":3,"a":9,"thickness":0.2}
덕트 테이프|패키지|tape|#a9aeb2|#5c6166|.6|.42|.1|0|0|0|0|duct tape 덕테이프 은색 테이프|{"n":4}
구겨진 종이|패키지|fold|#d3cec0|#a29d90|0|.95|0|0|0|0|0|crumpled paper 구긴 종이|{"n":2,"a":13}
기름막|특수 광택|swirl|#2a2a35||.7|.06|1|0|1|0|0|oil slick 기름띠 무지개|{"k":7,"blend":1,"a":0.6,"pal":["#3b1c6e","#1f6fd0","#25c2a0","#e8d34a","#e0528f","#3b1c6e"],"dk":0.5}
비스무트 결정|특수 광택|hopper|#c0a0d0||.95|.16|.5|0|.6|0|0|bismuth crystal 비스무트 계단 결정|{"n":3,"blend":1,"pal":["#e25fa0","#f2c14a","#58c98a","#3aa0e0","#8a5ad6","#e25fa0"]}
CD 표면|특수 광택|disc|#d5d8dc||.95|.08|1|0|.9|0|0|cd compact disc 광디스크 시디|{"n":3,"blend":1,"hex3":"#dfe3e6","pal":["#ff5f6d","#ffd166","#5ee38f","#4fb6ff","#a66bff","#ff5f6d"]}
렌티큘러|특수 광택|lenti|#ffffff||.1|.15|1|0|.4|0|0|lenticular 렌티큘러 입체 카드|{"n":28,"blend":1,"pal":["#ff3f8e","#ffb03a","#2fd6c3","#3d5bff","#ff3f8e"]}
구긴 로즈골드 포일|특수 광택|fold|#e6a58f||1|.16|.3|0|0|0|0|rose gold foil 로즈골드 호일 은박|{"n":3,"a":8}
은하수|특수 광택|nebula|#1a1440||0|.2|1|0|.2|0|0|galaxy nebula 우주 별 성운|{"blend":1,"hex3":"#ffffff","pal":["#0a0a24","#2b1d6b","#a02c86","#ef6f6c","#ffd9a0"]}
다이아몬드|보석·결정|crystal|#f4faff|#cfe4f2|0|.02|1|.85|.5|0|0|diamond 다이아 투명 보석|{"n":7,"a":5.5,"thickness":1.2}
황철석|보석·결정|cubes|#d8bd6a|#5c4a1c|1|.25|0|0|0|0|0|pyrite 황철석 정육면체 광물|{"n":4}
운석 단면|보석·결정|widman|#a9adb0|#5a5e62|1|.3|.1|0|0|0|0|meteorite widmanstatten 운석 철질|{"n":6}
문스톤|보석·결정|pearl|#b4c4da|#7f9cc4|0|.1|1|.35|.5|0|0|moonstone 월장석 청백광|{"hex3":"#7fb0ff","c3":0.35,"thickness":0.8}
호박|보석·결정|ice|#d9820f|#7a3204|0|.06|1|.55|0|0|0|amber 호박 송진 보석|{"hex3":"#ffd27a","a":0.4,"thickness":1.4}
로도크로사이트|보석·결정|agate|#e8778a|#f7dfe0|0|.15|.8|0|0|0|0|rhodochrosite 분홍 줄무늬 광물|{"n":2,"k":12,"hex3":"#a8324a"}
이끼 마노|보석·결정|dendr|#dfe5dc|#1f4a2c|0|.12|1|.2|0|0|0|moss agate 이끼 마노 수지상|{"hex3":"#f2f4ee","thickness":0.6}
블랙 오팔|보석·결정|fireopal|#101426||.1|.08|1|0|.6|0|0|black opal 블랙오팔 유색 효과|{"blend":1,"pal":["#1f49e0","#12c4c9","#2fd95f","#f0d13a","#f0482f"]}
LED 전광판|테크·SF|led|#111114||0|.4|.5|0|0|0|0|led panel 전광판 도트 매트릭스|{"n":26,"blend":1,"hex3":"#ffffff","pal":["#2a4bff","#19c6ff","#33ff9a","#ffd400","#ff2f5f"]}
키보드 키캡|테크·SF|keys|#e9e6df||0|.6|0|0|0|0|0|keyboard keycap 키캡 자판|{"n":5,"hex3":"#e2733b"}
배터리 셀|테크·SF|cells|#c9ced3|#0c0d10|.6|.3|.2|0|0|0|0|battery cell 18650 배터리 원통|{"n":5,"hex3":"#2f7fe0"}
태양광 패널|테크·SF|solar|#14234f||.3|.12|1|0|.2|0|0|solar panel 태양전지 솔라|{"n":4,"hex3":"#cfd6dd"}
데이터 글리치|테크·SF|glitch|#0b0c12||0|.4|.4|0|0|0|0|data glitch 글리치 노이즈 화면|{"pal":["#0c0e18","#00e5ff","#ff2e88","#f4f7ff","#c6ff3d"]}
광섬유 다발|테크·SF|optic|#1b2c4a||0|.1|1|0|0|0|0|fiber optic 광케이블 섬유 빛|{"n":16,"hex3":"#ffffff","pal":["#2f7dff","#28d7ff","#b06bff","#ff6fb1"]}
에너지 실드|테크·SF|shield|#0e4f78|#062033|0|.1|1|.35|.4|0|0|energy shield 보호막 육각 에너지|{"n":8,"hex3":"#7ff4ff","thickness":0.3}
함선 그리블|테크·SF|greeble|#a4a9ad|#24272b|.5|.55|0|0|0|0|0|greeble spaceship 우주선 부품 디테일|{"hex3":"#d9632a"}
방열판|테크·SF|fins|#b4b9be|#111214|1|.35|0|0|0|0|.3|heatsink fin 히트싱크 냉각|{"n":14}
꽃무늬 조각 가죽|가죽|floral|#8a4a22|#a9632f|0|.5|.15|0|0|0|0|tooled leather floral 카빙 공예 안장|{"n":3,"a":7,"r":0.34,"dn":1,"j":0.3,"c":0.2,"f":0.6}
위빙 가죽|가죽|intrec|#3f5a3c|#0f1a0f|0|.45|.15|0|0|0|0|woven leather intrecciato 엮은 가죽 가방|{"n":5}
펀칭 가죽|가죽|dots|#a4472c|#2a0f08|0|.55|.1|0|0|0|0|perforated leather 타공 시트 운전대|{"n":20}
가오리 가죽|가죽|bead|#23262e|#07080a|0|.25|.6|0|0|0|0|stingray shagreen 가오리 샤그린|{"g":40,"a":3.4,"hex3":"#cfd6dc"}
갈라진 헌 가죽|가죽|crack|#6b3f22|#2a150a|0|.7|0|0|0|0|0|cracked old leather 낡은 소파 가죽|{"n":14,"w":0.1,"cup":1,"k2":0.7}
3D 프린트 적층|제품 마감|layers|#e8743b|#a3431a|0|.6|.05|0|0|0|0|3d print layer 적층 결 FDM|{"n":40}
파도 그립|제품 마감|waves|#23272d||0|.75|0|0|0|0|0|wave grip 물결 손잡이|{"n":9,"a":4}
골프공|제품 마감|golf|#dfe1de|#a3a9a5|0|.25|.8|0|0|0|0|golf ball dimple 골프공 딤플|{"n":8}
삼각 그립|제품 마감|tri|#2f3338|#121417|0|.6|0|0|0|0|0|triangle grip 삼각 피라미드 손잡이|{"n":7}
페를라주|제품 마감|perlage|#c5c9cd||1|.3|.1|0|0|0|.4|perlage 시계 무브먼트 원형 연마|{"n":7}
제네바 스트라이프|제품 마감|geneva|#c9ccd0||1|.28|.1|0|0|0|.5|cotes de geneve 시계 줄무늬 연마|{"n":4}
색동|한국 전통|pstripe|#d8323c||0|.5|0|0|0|.5|0|saekdong 색동 한복 저고리|{"n":2,"pal":["#d42f3a","#f3c53a","#2b6fb8","#f6f1e6","#2f8f57","#e98aa8","#5b3a86"]}
금박 비단|한국 전통|floral|#7a1230|#e2b856|.15|.4|.1|0|0|.5|0|gold leaf silk 한복 금박 비단|{"n":3,"a":0.6,"r":0.3,"j":0.35,"cloth":1,"gl":0.5}
띠살 창호|한국 전통|ttisal|#f5efdf|#6d4524|0|.85|0|0|0|0|0|띠살문 창호 한옥 문살|{}
돌담|한국 전통|doldam|#8b8478|#8a6f4e|0|.95|0|0|0|0|0|stone wall 돌담 담장 한옥 제주|{"hex3":"#5f5c58"}
초가지붕|한국 전통|thatch|#c9a45c|#6e4f22|0|.95|0|0|0|0|0|thatched roof 초가집 이엉|{}
장판지|한국 전통|jangpan|#d9a441|#9c6716|0|.22|.6|0|0|0|0|jangpan 장판 온돌 콩댐 기름종이|{"n":2}
떡살 무늬|한국 전통|tteok|#f3efe4|#b9ad94|0|.5|.2|0|0|.2|0|tteoksal 떡살 절편 문양|{"n":3}
먹 번짐|한국 전통|inkwash|#f2ede2|#17181b|0|.9|0|0|0|0|0|ink wash 수묵 먹 번짐 화선지|{}
청화백자|한국 전통|floral|#eef1ef|#1f3f93|0|.08|1|0|0|0|0|blue white porcelain 청화 도자기 꽃|{"n":3,"r":0.29,"dn":2,"j":0.35,"c":0.03,"f":0.05,"a":0.15}
김|공예와 식품|gim|#33462c|#121b0f|0|.45|.1|0|0|0|0|seaweed laver 김 해조 구운김|{"hex3":"#6f8a4c"}
쌀밥|공예와 식품|grains|#e9e2d0|#a89e88|0|.25|.4|.08|0|0|0|cooked rice 밥알 쌀|{"g":13,"len":0.56,"w":0.27,"sh":0.35}
라면 사리|공예와 식품|noodle|#ecc878|#9a6420|0|.45|.2|0|0|0|0|ramen noodle 라면 국수 면발|{"n":11}
오렌지 단면|공예와 식품|slice|#f08a1c||0|.2|.8|0|0|0|0|orange slice 귤 레몬 과일 단면|{"n":3,"hex3":"#ffd48a","pal":["#e8720c","#fbeccb","#f28a1a","#fff4dc"]}
키위 단면|공예와 식품|slice|#7fae2e||0|.2|.8|0|0|0|0|kiwi slice 키위 과일 단면|{"n":3,"kiwi":1,"hex3":"#d5e88a","pal":["#6b5128","#f0efc9","#74a823","#14120c","#e9f2c8"]}
커피 원두|공예와 식품|grains|#5b3219|#1d0d05|0|.5|.08|0|0|0|0|coffee bean 원두 커피콩 로스팅|{"g":9,"len":0.6,"w":0.42,"crease":1,"a":1.5}
젤리빈|공예와 식품|grains|#e8455a||0|.08|1|0|0|0|0|jelly bean 젤리빈 사탕 알록달록|{"g":8,"len":0.56,"w":0.36,"a":1.6,"pal":["#3b2a33","#e8364f","#ffc42e","#35b36b","#3f7be8","#ff8fc0","#f7f1e6"]}
베이컨|공예와 식품|bacon|#a8322a|#f0cfb4|0|.25|.6|0|0|0|0|bacon 베이컨 삼겹살 고기 결|{"hex3":"#5e130f"}
파인애플 껍질|공예와 식품|pineapple|#c9932c|#5a4a1c|0|.7|0|0|0|0|0|pineapple 파인애플 과일 껍질|{"n":4,"hex3":"#7f9a3a"}
옥수수알|공예와 식품|corn|#f5c62e|#a8730c|0|.25|.6|0|0|0|0|corn kernel 옥수수 알갱이|{"n":12,"hex3":"#fff0b0"}
구멍 치즈|공예와 식품|cheese|#f3c74a|#b57f16|0|.45|.2|0|0|0|0|emmental cheese 에멘탈 치즈 구멍|{}
살라미|공예와 식품|spots|#8f2321|#f0d5c4|0|.35|.4|0|0|0|0|salami 살라미 햄 지방|{"n":18,"r":0.34,"vr":0.7,"p":0.75,"wb":0.03,"j":1,"c":0.5,"f":0.7,"L":1}
선인장|자연·식물|cactus|#3f8a4a|#143d20|0|.55|.1|0|0|0|0|cactus 선인장 가시|{"n":7,"hex3":"#f4ecc8"}
솔잎 바닥|자연·식물|straw|#6d8a35|#2c1c0e|0|.9|0|0|0|0|0|pine needle 솔잎 숲 바닥|{"g":14,"sp":6.28}
조개껍데기|자연·식물|shell|#f2d9c6|#c47a5c|0|.3|.5|0|.25|0|0|seashell 가리비 조개 바다|{"n":12,"hex3":"#fbf3ea"}
버섯 갓 주름|자연·식물|gills|#e9d7bd|#6e4f35|0|.9|0|0|0|.2|0|mushroom gills 버섯 주름살|{"n":30}
이슬 맺힌 잎|자연·식물|dew|#2f7a35|#154a1f|0|.35|.7|0|0|0|0|dew leaf 이슬 물방울 나뭇잎|{"hex3":"#e6ffe0"}
들꽃밭|자연·식물|floral|#2f5a26||0|.85|0|0|0|.2|0|flower field 꽃밭 들꽃 정원|{"n":5,"dn":3,"layers":3,"a":5,"r":0.4,"j":0.8,"pal":["#2b5423","#ffd94a","#f4f1ea","#e8467c","#8a5be0","#ff9a3c","#3f7f33"]}
벚꽃잎 바닥|자연·식물|grains|#f6bccb||0|.7|0|0|0|.3|0|cherry blossom petal 벚꽃 꽃잎 봄|{"g":9,"len":0.46,"w":0.36,"a":0.16,"sh":0.15,"k":4,"notch":1,"pal":["#4a4643","#f9d3dc","#f4aebf","#fde9ed","#f7c2cf","#ee9db2"]}
자작나무 껍질|자연·식물|birch|#ece7dd|#2b2522|0|.8|0|0|0|0|0|birch bark 자작나무 수피|{"hex3":"#c98f63"}
스트라이프 셔츠|원단 패턴|pstripe|#f7f8fa||0|.85|0|0|0|.3|0|shirt stripe 줄무늬 와이셔츠|{"n":12,"th":0.36,"pal":["#f7f8fa","#3567b0"]}
아가일|원단 패턴|argyle|#23395b||0|.95|0|0|0|.3|0|argyle 아가일 니트 마름모|{"n":3,"hex3":"#f3ead6","pal":["#23395b","#9c2f3b","#c9a45a"]}
도트 원단|원단 패턴|polka|#1c2f55|#f5f1e8|0|.85|0|0|0|.3|0|polka dot fabric 물방울 무늬 도트|{"n":9,"cloth":1,"r":0.2}
헤링본 트위드|원단 패턴|hbone|#c9bfae|#4a4038|0|1|0|0|0|.4|0|herringbone tweed 헤링본 코트 울|{"n":9}
시어서커|원단 패턴|seersucker|#f4f6f7|#7fa6cf|0|.9|0|0|0|.2|0|seersucker 지지미 여름 원단|{"n":11}
플리츠|원단 패턴|pleats|#5d7a6c|#24352d|0|.55|0|0|0|.5|0|pleats 주름치마 플리츠|{"n":9}
이카트|원단 패턴|ikat|#17456b||0|.9|0|0|0|.3|0|ikat 이카트 염색 직물|{"n":2,"pal":["#17456b","#f2e6cc","#c4452f","#e0a63c"]}
와플 직물|원단 패턴|waffle|#d8cdbb|#9a8d78|0|1|0|0|0|.4|0|waffle weave 와플 조직 수건|{"n":18}
타이다이|원단 패턴|tiedye|#ffffff||0|.9|0|0|0|.2|0|tie dye 홀치기 염색 히피|{"k":5,"blend":1,"hex3":"#fdfaf4","pal":["#e63e6d","#f7a52b","#f2e24a","#2fae7a","#2f6fd6","#7a3fc0","#e63e6d"]}
리버티 꽃무늬|원단 패턴|floral|#f4ead8||0|.85|0|0|0|0|0|ditsy floral 꽃무늬 원피스 잔꽃|{"n":6,"dn":3,"r":0.32,"cloth":1,"pal":["#f4ead8","#f2b632","#d8475c","#3f5fa8","#e88fa0","#5f8a52"]}
점자블록|건축·바닥|tactile|#f0b81c|#9a6d0a|0|.85|0|0|0|0|0|tactile paving 점자 보도 유도블록|{}
유리 블록|건축·바닥|glassblock|#bfe3e2|#7fb7b8|0|.08|1|.45|0|0|0|glass block 유리벽돌 레트로|{"n":4,"hex3":"#e6e6e0","thickness":0.8}
부채꼴 타일|건축·바닥|fantile|#2f7f8f|#e9e4d8|0|.15|.8|0|0|0|0|fish scale tile 비늘 타일 욕실|{"n":6}
모로코 타일|건축·바닥|quatre|#c4744f|#f4eee2|0|.18|.8|0|0|0|0|moroccan quatrefoil 아라베스크 타일|{"n":4}
시멘트 문양 타일|건축·바닥|encaustic|#e9e4d9||0|.75|0|0|0|0|0|encaustic cement tile 스페인 타일|{"n":3,"pal":["#e9e4d9","#2f4d6b","#c98a3a","#8fa9a6"]}
나무 싱글|건축·바닥|shingle|#a3876a|#4a3524|0|.9|0|0|0|0|0|cedar shingle 너와 지붕 외벽|{"rows":6}
헤링본 벽돌|건축·바닥|herrbrick|#a3492f|#cfc6b8|0|.9|0|0|0|0|0|herringbone brick 헤링본 보도 벽돌|{"n":3,"hex3":"#5a2a22"}
맨홀 뚜껑|건축·바닥|manhole|#6f7072|#2a2624|.85|.55|0|0|0|0|0|manhole cover 맨홀 주철 뚜껑|{"n":3}
사슬 갑옷|금속|mail|#aeb3b8|#08090a|1|.3|0|0|0|0|0|chainmail 체인 갑옷 고리|{"n":8}
긁힌 강철|금속|scratch|#a7abae||1|.32|0|0|0|0|.3|scratched steel 스크래치 철판|{}
와이어 로프|금속|rope|#a9adb0|#26282a|1|.35|0|0|0|0|0|wire rope 강철 케이블 밧줄|{"n":5}
슬롯 타공판|금속|slots|#c6cacd|#060708|1|.32|0|0|0|0|.2|slot perforated 장공 타공 철판|{"n":10}
물결 스테인리스|금속|ripple|#d3d7da||1|.05|0|0|0|0|0|water ripple stainless 워터리플 천장|{"a":2.6}
맥주 거품|액체·얼음|foam|#efe2c6|#b8965c|0|.35|.3|0|0|0|0|beer foam 비누 거품 카푸치노|{"n":9,"hex3":"#ffffff"}
탄산 기포|액체·얼음|foam|#9fd8ea|#4fa6c4|0|.03|1|.75|0|0|0|soda fizz 탄산수 기포 사이다|{"n":6,"a":7,"hex3":"#ffffff","thickness":0.6}
깨진 얼음|액체·얼음|shatter|#d8eff8|#ffffff|0|.08|1|.5|0|0|0|cracked ice 깨진 얼음 크랙|{"n":6,"hex3":"#ffffff","thickness":1}
커피 크레마|액체·얼음|foam|#b9793a|#5f3110|0|.2|.6|0|0|0|0|crema espresso 에스프레소 크레마|{"n":18,"a":2,"st":1.8,"hex3":"#e9bd84"}
물결 유리|수지와 유리|ripple|#e6f4f2||0|.03|1|.9|0|0|0|water glass 워터글라스 물결 유리|{"k":2,"a":1.1,"thickness":0.7}
다이아 컷 유리|수지와 유리|lattice|#eef6fb||0|.03|1|.88|.15|0|0|cut crystal glass 크리스털 컷글라스 잔|{"n":7,"a":10,"thickness":1}
깨진 강화유리|수지와 유리|shatter|#cfe9e4|#f7ffff|0|.1|1|.6|0|0|0|tempered glass shatter 강화유리 파편|{"n":15,"hex3":"#ffffff","thickness":0.5}
칼라카타 골드 대리석|암석·광물|marble|#f3f0ea|#a89a88|0|.16|1|0|0|0|0|calacatta gold marble 금빛 결 흰 대리석|{"seed":31,"dir":[1,1],"th":0.07,"hex3":"#c39a55","gold":0.75}
스타투아리오 대리석|암석·광물|marble|#f4f4f2|#6d7177|0|.14|1|0|0|0|0|statuario marble 회색 굵은 결 대리석|{"seed":44,"dir":[1,2],"th":0.09,"fine":0.6,"halo":1.4}
비올라 대리석|암석·광물|breccia|#efe8e0|#4d2230|0|.16|1|0|0|0|0|calacatta viola marble 자줏빛 각력 대리석|{"th":0.055,"sp":0.15,"seed":3}
엠페라도르 대리석|암석·광물|breccia|#5a3a28|#cdb597|0|.16|1|0|0|0|0|emperador brown marble 갈색 대리석 흰 실금|{"th":0.022,"n":5,"sp":0.6,"vr":0.5,"seed":8}
포르토로 대리석|암석·광물|marble|#151416|#3a3329|0|.12|1|0|0|0|0|portoro black gold marble 검정 금맥 대리석|{"seed":57,"dir":[1,2],"th":0.08,"hex3":"#c99f52","gold":1,"cloud":0.2}
아라베스카토 대리석|암석·광물|breccia|#f1efeb|#83868a|0|.16|1|0|0|0|0|arabescato marble 그물 회색 결|{"th":0.09,"sp":0.1,"n":4,"w":0.2,"seed":15}
허니 오닉스|암석·광물|agate|#d9a04e|#f4dfb0|0|.1|1|.15|0|0|0|honey onyx stone 꿀빛 오닉스 석판|{"n":1,"k":12,"seed":4,"hex3":"#8a4a1c","c3":0.5}
그린 오닉스|암석·광물|agate|#7fae86|#d9e8cf|0|.1|1|.15|0|0|0|green onyx stone 옥빛 오닉스 석판|{"n":1,"k":10,"seed":9,"hex3":"#3a6a4a","c3":0.45}
소달라이트 블루|암석·광물|breccia|#1b2f62|#c9cfd9|0|.16|1|0|0|0|0|sodalite blue stone 남색 흰 결 석재|{"th":0.05,"sp":0.35,"n":5,"vr":0.6,"seed":21}
포천석 화강암|암석·광물|granite|#d3c3b7|#8b857f|0|.35|.4|0|0|0|0|pocheon pink granite 포천석 한국 화강석|{"g":26,"dark":0.14,"light":0.2,"hex3":"#f0e4da","relief":0.05}
블루펄 화강암|암석·광물|granite|#4b5866|#15181c|0|.18|1|0|.25|0|0|blue pearl granite 푸른 반짝임 화강암|{"g":30,"dark":0.3,"light":0.2,"hex3":"#7f9fbd","relief":0.05}
버너구이 화강석|암석·광물|granite|#aeb0b0|#4d4f52|0|.92|0|0|0|0|0|flamed granite 버너마감 거친 석재 바닥|{"g":34,"dark":0.26,"light":0.18,"relief":5,"bump":1.4}
눈꽃 흑요석|암석·광물|snowflake|#121315|#b4b6b4|0|.08|1|0|0|0|0|snowflake obsidian 눈송이 흑요석|
오션 재스퍼|암석·광물|orbic|#6d7f6a|#c9b98f|0|.14|1|0|0|0|0|ocean jasper orbicular 동글 무늬 벽옥|{"pal":["#6d7f6a","#d9c9a5","#a8644c","#7f8f7c","#c9b48a","#8a7a5e"]}
사괴석 포장|건축·바닥|setts|#97958f|#66645f|0|.85|0|0|0|0|0|granite setts paving 네모 돌 포장 유럽 골목|{"hex3":"#ffffff"}
젖은 아스팔트|건축·바닥|puddle|#5b5c5f|#24262a|0|.85|.35|0|0|0|0|wet asphalt puddle 비 온 뒤 물웅덩이 도로|
빗물 자국 콘크리트|건축·바닥|stain|#b1ada6|#5f5c55|0|.85|0|0|0|0|0|water stained concrete 빗물 얼룩 옹벽|{"hex3":"#dcd8d0"}
코르텐 강판|금속|corten|#8a4a2a|#472317|.2|.85|0|0|0|0|0|corten weathering steel 내후성 강판 외장|{"hex3":"#b9713e"}
용융 아연도금|금속|spangle|#c3c9cd|#8a9094|1|.34|0|0|0|0|0|galvanized spangle steel 아연 결정 무늬 강판|{"dim":0.9}
모쿠메가네|금속|damascus|#b9795a|#8d8f94|1|.28|0|0|0|0|0|mokume gane 나뭇결 금속 구리 은|{"drop":3,"k":12}
물방울 다마스커스|금속|damascus|#c6cace|#34373b|1|.24|0|0|0|0|0|raindrop damascus steel 빗방울 무늬 강철|{"drop":5,"k":13}
월넛 벌|목재|burl|#8a5a38|#2a150b|0|.3|.7|0|0|0|0|walnut burl veneer 호두나무 혹 무늬목 대시보드|{"g":8,"hex3":"#d9a66c"}
메이플 벌|목재|burl|#d6a468|#7d4a22|0|.32|.6|0|0|0|0|maple burl 단풍나무 혹 무늬목|{"g":10,"seed":7,"hex3":"#f6dcae","eye":0.7}
버즈아이 메이플|목재|burl|#dcb581|#8f5f33|0|.35|.5|0|0|0|0|birdseye maple 새눈 무늬 단풍나무|{"g":13,"seed":17,"k":2,"eye":0.45,"hex3":"#f4e0bb"}
타이거 메이플|목재|wood|#d8a765|#99632f|0|.28|.8|0|0|0|0|curly tiger maple 물결 무늬 기타 바디|{"n":11,"curl":1.1,"curls":22,"pore":0.05,"seed":4,"ring":0.3,"quarter":1}
옹이 소나무|목재|wood|#dcb67d|#8f5a2b|0|.55|0|0|0|0|0|knotty pine board 옹이 있는 송판|{"n":9,"knot":4,"seed":26,"pore":0.08,"ring":0.75}
느티나무|목재|wood|#bd8450|#6a3c1c|0|.42|.2|0|0|0|0|zelkova keyaki 느티 원목 상판|{"n":12,"seed":31,"ring":0.9,"pore":0.7}
먹감나무|목재|inkwood|#cfa672|#97693c|0|.4|.3|0|0|0|0|black persimmon wood 먹감 사방탁자 전통 가구|{"n":11,"seed":6,"pore":0.2,"hex3":"#1c1512"}
오동나무|목재|wood|#d3b795|#9c7a55|0|.72|0|0|0|0|0|paulownia wood 오동 서랍 가야금|{"n":13,"seed":37,"ring":0.6,"pore":0.5,"quarter":1}
편백나무|목재|wood|#e6c79c|#b98a5a|0|.55|0|0|0|0|0|hinoki cypress 히노끼 욕조|{"n":14,"seed":43,"ring":0.5,"pore":0.03}
제브라우드|목재|wood|#cda570|#46301d|0|.4|.3|0|0|0|0|zebrano zebrawood 얼룩 줄무늬 원목|{"n":14,"seed":49,"ring":1.2,"pore":0.5,"quarter":1}
웬지|목재|wood|#4a3427|#150d09|0|.45|.2|0|0|0|0|wenge wood 진한 흑갈색 원목|{"n":18,"seed":55,"ring":1,"pore":0.7,"quarter":1}
파덕|목재|wood|#9e3f24|#4f1a10|0|.42|.3|0|0|0|0|padauk red wood 붉은 원목|{"n":10,"seed":61,"ring":0.45,"pore":0.8}
퍼플하트|목재|wood|#6b3a55|#3a1a30|0|.4|.3|0|0|0|0|purpleheart wood 보랏빛 원목|{"n":10,"seed":66,"ring":0.4,"pore":0.4,"quarter":1}
올리브우드|목재|wood|#c79d5c|#5c3a1a|0|.36|.4|0|0|0|0|olive wood 올리브 도마 그릇|{"n":10,"seed":72,"ring":1,"pore":0.05,"warp":16}
참나무 정목|목재|wood|#c6a06b|#80592f|0|.48|.1|0|0|0|0|quarter sawn oak ray fleck 호랑이 무늬 참나무 곧은결|{"n":12,"seed":12,"quarter":1,"ray":1.1,"ring":0.5}
리버 테이블|목재|river|#b98450|#54321a|0|.4|.9|0|0|0|0|epoxy resin river table 레진 강 우드슬랩|{"n":10,"seed":6,"pal":["#0e4c5c","#b98450","#54321a"],"blend":1,"hex3":"#bfe6ea","pore":0.3}
설표|동물 무늬|leopard|#c9c6be|#2b2a2b|0|.88|0|0|0|.1|0|snow leopard fur 눈표범 회백 털|{"n":5,"dot":0,"ins":0.12,"hex3":"#f6f4ef","seed":8}
재규어|동물 무늬|leopard|#c8904a|#17100b|0|.85|0|0|0|.1|0|jaguar rosette fur 재규어 매화 무늬|{"n":5,"dot":1,"hex3":"#f3e0bf"}
백호|동물 무늬|tiger|#ece8e0|#26221f|0|.85|0|0|0|.1|0|white tiger 흰 호랑이 줄무늬|{"seed":14,"hex3":"#ffffff"}
고등어 태비|동물 무늬|tabby|#a2947f|#2c2722|0|.9|0|0|0|.1|0|mackerel tabby cat 고등어 고양이 털|{"hex3":"#e2d8c6"}
치즈 태비|동물 무늬|tabby|#dab383|#a8733f|0|.9|0|0|0|.4|0|ginger tabby cat 치즈 고양이 털|{"hex3":"#f6e2c2","seed":12}
삼색 고양이|동물 무늬|calico|#f4efe6||0|.9|0|0|0|.1|0|calico cat 삼색이 고양이 털|{"pal":["#f4efe6","#c4803f","#251e1b"]}
만다린피시|동물 무늬|maze|#1c62b8|#d9803a|0|.3|.9|0|0|0|0|mandarinfish 만다린 물고기 미로 무늬|{"rx":5,"rim":0.85,"hex3":"#0b1c33","seed":4}
청독화살개구리|동물 무늬|spots|#3f97e0|#0b1220|0|.16|1|0|0|0|0|blue poison dart frog 파란 개구리 점무늬|{"n":8,"r":0.42,"vr":0.75,"wb":0.05,"j":1,"f":0.1,"c":0.05}
뇌산호|자연·식물|maze|#c99a72|#74402f|0|.8|0|0|0|0|0|brain coral 뇌산호 미로 골|{"rx":3,"a":9,"seed":8}
진사 유약|한국 전통|furglaze|#5e1016|#a8242a|0|.1|1|0|0|0|0|copper red glaze jinsa 진사 붉은 도자기|{"hex3":"#e8b9a0"}
천목 토끼털 유약|한국 전통|furglaze|#1b100b|#7d431e|0|.12|1|0|0|0|0|tenmoku hare fur glaze 흑유 찻사발|{"hex3":"#d6a45a"}
철화 분청|한국 전통|brushfern|#ded6c6|#33241b|0|.3|.8|0|0|0|0|iron painted buncheong 철화 풀꽃 분청사기|{"hex3":"#f4efe4"}
무명 누비|한국 전통|nubi|#e9e2d3|#a9a08c|0|.85|0|0|0|.3|0|korean nubi quilting 손누비 한복|{"hex3":"#ffffff"}
쪽빛 누비|한국 전통|nubi|#2e4668|#16253c|0|.8|0|0|0|.4|0|indigo nubi quilting 쪽염색 누비 이불|{"hex3":"#c9d4e4","n":16}
대나무 발|한국 전통|blind|#c6a767|#5c431f|0|.55|.1|0|0|0|0|bamboo blind 대발 햇빛 가리개|{"hex3":"#4c3220"}
결정 유약 청록|공예와 식품|crysglaze|#4f8580|#dbe6d2|0|.12|1|0|0|0|0|crystalline glaze 결정유 도자기 청록|{"hex3":"#ffffff"}
결정 유약 호박|공예와 식품|crysglaze|#a5702c|#f0dca6|0|.12|1|0|0|0|0|amber crystalline glaze 결정유 갈색|{"hex3":"#fffbe8","n":3}
라쿠 유약|공예와 식품|raku|#ebe5da|#1c1917|0|.2|1|0|0|0|0|raku crackle glaze 라쿠 검은 빙렬|
소고기 마블링|공예와 식품|marbling|#ad2b2c|#f0dacf|0|.38|.5|0|0|0|0|beef marbling wagyu 한우 꽃등심|{"hex3":"#ffffff"}
연어 살결|공예와 식품|salmon|#ee7447|#fbd6c2|0|.3|.6|0|0|0|0|salmon fillet 연어 회|
용과 단면|공예와 식품|seeds|#f4f1ee|#17151a|0|.35|.5|0|0|0|0|dragon fruit 용과 과육 씨|{"n":18}
석류알|공예와 식품|arils|#a3122a|#4d0512|0|.08|1|.1|0|0|0|pomegranate arils 석류 알갱이|{"hex3":"#ffd9d9"}
자수정 군집|보석·결정|druse|#b892e0|#43197a|0|.08|1|.1|0|0|0|amethyst geode cluster 자수정 정동|{"hex3":"#ffffff"}
백수정 군집|보석·결정|druse|#eef3f6|#8496a4|0|.05|1|.15|0|0|0|clear quartz cluster 수정 결정 군집|{"hex3":"#ffffff","n":7}
시트린 군집|보석·결정|druse|#e8ad3e|#8a4a0c|0|.07|1|.1|0|0|0|citrine cluster 황수정 군집|{"hex3":"#fff3cf","n":8}
블루 레이스 마노|보석·결정|agate|#7d97c4|#eef2f8|0|.12|1|.1|0|0|0|blue lace agate 하늘색 줄마노|{"n":1,"k":20,"seed":4,"hex3":"#ffffff","c3":0.6}
무지개 유칼립투스 껍질|자연·식물|euca|#8a9a6a|#3a3024|0|.6|0|0|0|0|0|rainbow eucalyptus bark 무지개 나무껍질|{"pal":["#7d9a5a","#c9c08a","#a8623f","#7d4a52","#4f7a80","#cfa06a"],"hex3":"#e8dcc0"}
플라타너스 껍질|자연·식물|euca|#a8a48c|#4a4536|0|.8|0|0|0|0|0|plane tree sycamore bark 버즘나무 얼룩 껍질|{"pal":["#b9b49a","#8f8f72","#d9d3b8","#6f6a52","#a39c7c"],"hex3":"#ece6d2"}
지의류 바위|자연·식물|lichen|#8a8782||0|.92|0|0|0|0|0|lichen covered rock 이끼 바위옷 돌|{"pal":["#77746f","#b3b98a","#bf8a3c","#d0d3c6","#7f9a72"],"hex3":"#ffffff"}
소금사막|자연·식물|salt|#f4f3f0|#c4bfb8|0|.72|.1|0|0|0|0|salt flat 우유니 소금 평원 결정|
수영장 바닥|액체·얼음|pool|#4fb6c6|#d6eef0|0|.06|1|0|0|0|0|swimming pool caustics tile 수영장 물빛 타일|{"hex3":"#f4ffff"}
온천 청록 바닥|액체·얼음|pool|#5fa89a|#cfe2d6|0|.06|1|0|0|0|0|jade pool mosaic 온천 모자이크 물결|{"hex3":"#f7fff4","n":22}
푸어링 아트 블루|도장·코팅|pour|#ffffff||0|.08|1|0|0|0|0|acrylic pouring cells 아크릴 푸어링 셀 그림|{"pal":["#f2efe8","#123a4f","#2f8a92","#cfa95f","#0b1a26"]}
푸어링 아트 로즈|도장·코팅|pour|#ffffff||0|.08|1|0|0|0|0|rose acrylic pour 분홍 푸어링 마블|{"pal":["#f6efe9","#c98a92","#6a2f42","#e6c9a5","#2a1a22"],"k":7}
찢긴 포스터 벽|건축·바닥|posters|#b9b2a6|#1a1a1c|0|.85|0|0|0|0|0|torn poster wall decollage 겹겹이 찢어진 포스터|{"pal":["#a8a298","#b8483a","#e9e0cc","#d9b04e","#3f6480","#d3969a","#1f2a2f"],"hex3":"#f4efe6"}
이끼 낀 벽돌|건축·바닥|mossbrick|#9a5a48|#b9b0a4|0|.92|0|0|0|0|0|mossy brick wall 이끼 벽돌담|{"pal":["#9a5a48","#3a5228","#667f38","#87964a"],"hex3":"#c9c0b2"}
젤리지 별 타일 그린|건축·바닥|zstar|#ffffff|#c9bfae|0|.16|1|0|0|0|0|moroccan star zellige 모로코 별 타일 초록|{"pal":["#e9e2d0","#1f5a6b","#2f7a5a","#c0964a","#16324a"],"hex3":"#ffffff"}
젤리지 별 타일 블루|건축·바닥|zstar|#ffffff|#d3cbbb|0|.16|1|0|0|0|0|moroccan star zellige blue 모로코 별 타일 파랑|{"pal":["#c96f4a","#2a5fa8","#efe9da","#e3c98a","#17386e"],"hex3":"#ffffff","n":3}
아줄레주 타일|건축·바닥|azul|#f3f1ea|#1f3f8a|0|.1|1|0|0|0|0|azulejo portuguese tile 포르투갈 푸른 타일|
브라운 아줄레주|건축·바닥|azul|#f1ead9|#6a3a1c|0|.14|1|0|0|0|0|brown painted tile 갈색 그림 타일 빈티지|{"n":3}
돌망태|건축·바닥|gabion|#aaa296|#6a6358|.1|.85|0|0|0|0|0|gabion stone cage wall 개비온 돌담 철망|{"hex3":"#c9ccce"}
목모보드|건축·바닥|woodwool|#dccaa2|#7d6846|0|.95|0|0|0|0|0|wood wool acoustic board 흡음 천장 목모 시멘트|{"hex3":"#d3d0ca"}
물결 벽 패널|건축·바닥|wavepanel|#eceae4||0|.6|0|0|0|0|0|3d wave wall panel 입체 석고 패널|
다이아 벽 패널|건축·바닥|wavepanel|#e3ded4||0|.62|0|0|0|0|0|3d diamond wall panel 피라미드 입체 패널|{"fold":1,"n":4}
자개 모자이크 타일|건축·바닥|mop|#ffffff|#d9d4ca|0|.14|1|0|.35|0|0|mother of pearl tile 조개 타일 욕실|{"pal":["#e9e4dc","#c9dcd8","#e6cfd6","#d3d0e6","#f1ecd6"],"blend":1}
사시코 칠보|원단 패턴|sashiko|#2a4166|#f1ede2|0|.88|0|0|0|.2|0|sashiko shippo stitch 사시코 자수 쪽빛|
사시코 마름모|원단 패턴|sashiko|#6b2f35|#f1e6d6|0|.88|0|0|0|.2|0|sashiko diamond stitch 겹마름 자수 누빔|{"asa":1,"n":2}
그래니 스퀘어|원단 패턴|granny|#ffffff|#3a2c24|0|.92|0|0|0|.2|0|granny square crochet 코바늘 모티브 담요|{"pal":["#f1e8d8","#b8574a","#d9a94e","#4f8a7a","#cf9aa2","#3f5a7a"]}
꽈배기 니트|원단 패턴|cable|#e9e0cd|#a3957a|0|.92|0|0|0|.3|0|cable knit aran sweater 아란 스웨터 꽈배기|
꽈배기 니트 그린|원단 패턴|cable|#4f6a52|#24352a|0|.92|0|0|0|.3|0|green cable knit 초록 꽈배기 스웨터|{"n":4}
조각 이불|원단 패턴|patch|#ffffff||0|.88|0|0|0|.2|0|patchwork quilt 패치워크 퀼트|{"pal":["#e9dfcb","#b05546","#466480","#d3a856","#728a66","#d3a3a3"],"hex3":"#ffffff"}
십자수|원단 패턴|xstitch|#f1ebdd|#8a7f6a|0|.88|0|0|0|.1|0|cross stitch embroidery 크로스 스티치 꽃|{"pal":["#f1ebdd","#b04038","#3f6f50","#d9aa4a","#3a567d","#f1ebdd"]}
구슬 직조|원단 패턴|beadwork|#ffffff|#201a18|0|.12|1|0|0|0|0|seed bead weaving 비즈 직조 팔찌|{"pal":["#1f6470","#f1ede2","#b84a3a","#d9b04e"]}
구슬 직조 모노|원단 패턴|beadwork|#ffffff|#0f0f10|0|.12|1|0|0|0|0|black white beadwork 흑백 비즈 직조|{"pal":["#1b1c1f","#f1ede2","#8f8f8c","#c9a25a"]}
반도체 다이|테크·SF|die|#ffffff||.5|.22|1|0|.3|0|0|microchip die shot 칩 현미경 사진 회로|{"pal":["#6a4a7a","#c08a5f","#4f8a8a","#cfb26f","#8a5a4a","#5a6a9a"],"blend":1}
반도체 다이 블루|테크·SF|die|#ffffff||.5|.22|1|0|.3|0|0|blue silicon die 파란 칩 회로 지형|{"pal":["#1f3a5f","#4f7fa8","#8fb3c9","#2f5a6a","#c9b88a","#16263f"],"blend":1}
금박 옻칠|한국 전통|goldleaf|#d9b25c|#5a1512|.9|.3|.5|0|0|0|0|gold leaf on lacquer 금박 올린 주칠|
은박 흑칠|한국 전통|goldleaf|#d3d5d6|#121214|.9|.28|.5|0|0|0|0|silver leaf on black lacquer 은박 흑칠|{"n":5}
킨츠기 백자|한국 전통|breccia|#f1eee7|#c99a45|0|.14|1|0|0|0|0|kintsugi gold repair 금 이음 도자기|{"th":0.03,"n":3,"sp":0,"vr":0.03,"hex3":"#e6c173","gold":0.7}
산딸기 알갱이|공예와 식품|berry|#bf2b48|#5a0a1c|0|.3|.8|0|0|0|0|raspberry drupelet 라즈베리 산딸기|{"hair":1,"hex3":"#f3c9cf"}
연어알|공예와 식품|berry|#ee7d3c|#a83c10|0|.05|1|.15|0|0|0|salmon roe ikura 이쿠라 연어알|{"core":1,"n":8,"hex3":"#fff0dc"}
캐비아|공예와 식품|berry|#2f3236|#0a0b0c|0|.08|1|0|0|0|0|black caviar 철갑상어 알|{"n":14,"hex3":"#c9d3da"}
블루베리|공예와 식품|berry|#3a4a78|#141a30|0|.45|.3|0|0|0|0|blueberry bloom 블루베리 과분|{"n":5,"bloom":1,"hex3":"#a9b6d3"}
창문 성에|액체·얼음|rime|#b9d3df|#3d6277|0|.3|.6|.25|0|0|0|window frost 성에 유리창 겨울|{"hex3":"#ffffff","n":3,"arm":6}
스키 슬로프|액체·얼음|groom|#f7f9fb|#a8bfdb|0|.9|0|0|0|0|0|ski slope corduroy 슬로프 정설 눈|{"n":26,"l":1}
노을빛 눈밭|액체·얼음|drift|#fbeee4|#a9a3cc|0|.95|0|0|0|0|0|sunset snow drift 눈밭 노을|{"n":4}
청록 새틴|섬유·종이|satin|#2f8f86|#0d3d3e|0|.24|0|0|0|.5|.6|teal satin 새틴 청록 드레스|{"rise":50,"seed":17}
블랙 실크|섬유·종이|satin|#2a2b2e|#08090a|0|.22|0|0|0|.12|.6|black silk 검은 비단 실크|{"rise":50,"seed":23}
샴페인 새틴|섬유·종이|satin|#ead6b4|#a98452|0|.26|0|0|0|.5|.6|champagne satin 샴페인 새틴 웨딩|{"rise":50,"seed":31}
수채화 용지|섬유·종이|coldpress|#f7f3e9|#d5cdbb|0|1|0|0|0|0|0|cold press watercolor paper 수채 용지 황목|{"n":22,"a":4}
접었다 편 지도지|패키지|creased|#efe4c9|#b79f73|0|.95|0|0|0|0|0|folded paper creases 접은 종이 접힌 자국|{"n":3,"hex3":"#fffaf0","fib":0.15}
찢어진 흰 골판지|패키지|kraftbox|#eae5da|#9c7a4c|0|.95|0|0|0|0|0|torn white corrugated 흰 골판지 찢어진 상자|{"n":18,"seed":13,"hex3":"#d2b283"}
바퀴 자국 난 흙길|모래·흙|tread|#a88560|#5c4229|0|1|0|0|0|0|0|tire track dirt road 바퀴 자국 흙길|{"n":9,"l":1}
백금박|특수 광택|leafcr|#e4e2dc||1|.24|0|0|0|0|0|platinum leaf 백금박 화이트골드|{"n":4}
구리박|특수 광택|leafcr|#d08a66|#4a6f66|1|.26|0|0|0|0|0|copper leaf 구리박 동박|{"n":3,"tear":0.9}`
// 목록 끝에서부터 '신규'로 보여 줄 개수
const PBR_FRESH=112
if(typeof module!=='undefined')module.exports={PBR_LEGACY,PBR_FIX,PBR_NEW,PBR_FRESH}
