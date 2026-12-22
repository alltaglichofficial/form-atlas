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
137|paper|#7d5a32|{"fib":0.5,"dk":0.4,"lt":0.25,"rough":0.95}
138|paper|#cfc9ba|{"fib":0.1,"a":0.25,"L":0.2,"rough":1}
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
170|granite|#4e1f18|{"g":18,"dark":0.12,"light":0.25,"rough":0.5,"hex3":"#e2bdae"}
171|crack|#4a2f18|{"n":6,"rough":0.98}
172|crack|#2b231d|{"n":9,"rough":0.32,"cup":1.6,"w":0.05}
173|rock|#3f2c20|{"seed":9,"a":1.1,"rough":0.35}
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
201|folds|#cfa8b8|{"n":2,"rough":0.3,"sheen":0.8,"aniso":0.5,"a":16}
202|folds|#5f7fb5|{"n":2,"w":4.5,"rough":0.26,"sheen":0.6,"aniso":0.6,"a":18}
203|weave|#caa3b4|{"n":90,"mono":1,"a":0.6,"rough":0.35,"trans":0.35,"thickness":0.1,"sheen":0.6}
204|corrug|#8f6a38|{"n":18,"a":1.8,"rough":0.95}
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
238|crumple||{"n":5,"a":2,"rough":0.95}
239|bubble|#a9cfda|{"n":8,"rough":0.08,"trans":0.75,"coat":0.8,"thickness":0.1,"hex":"#e2f2f6"}
240|lattice||{"n":18,"rough":0.85}
241|studs||{"n":18,"rough":0.22,"metal":0.9}
242|studs||{"n":16,"r":0.47,"a":5,"rough":0.16,"coat":0.9}
250|ice|#2f7fa5|{"rough":0.06,"coat":1,"trans":0.35,"hex":"#a9dcec"}
251|ice|#1c6f9e|{"rough":0.2,"a":3,"coat":0.7,"trans":0.3,"hex":"#79c3e2"}
252|snow|#a9cfe4|{"a":1,"rough":0.7}
253|snow|#c2d4ec|{"a":2.6,"rough":0.95}
254|snow|#b4ccd8|{"a":1.2,"rough":0.8}
255|pearl|#7fc4d8|{"c3":1.2,"hex3":"#ffa98f","irid":1,"rough":0.14,"trans":0.15,"hex":"#dff0ec","st":2.2}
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
279|crumple||{"n":3,"a":1.6,"rough":0.16}
280|crumple||{"n":3,"a":1.8,"rough":0.12}
281|glitter|#4a1060|{"g":64,"irid":0.9,"coat":1,"rough":0.16,"metal":0.5,"hex3":"#ffd0f6"}
282|pearl|#b06a80|{"irid":0.6,"coat":1,"rough":0.16,"hex3":"#ffe6dc","c3":0.8}
283|corrug||{"n":10,"a":4.5,"rough":0.36,"metal":0.9}`
// v18 무늬 가운데 다시 그린 것 (이름|무늬|색1|색2|옵션)
const PBR_FIX=`해머톤 구리|dimple|||{"n":11}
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
실버 글리터|특수 광택|glitter|#d4d8de|#4a4e55|.9|.16|.6|0|.35|0|0|silver glitter 은색 반짝이|{"g":80}`
if(typeof module!=='undefined')module.exports={PBR_LEGACY,PBR_FIX,PBR_NEW}
