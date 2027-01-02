/* The emergencies a new doctor has to know, and which patients practise them. Both pages load this file: students see what is still to do (js/exam.js), teachers find patients by it.

   The list is part 2.2 of ประกาศแพทยสภา 4/2567, signed on 15 January 2567, read on 2 January 2027 in the scanned copy https://tmed.psu.ac.th/files/references/2567.pdf. It counts for
   students who began in the academic year 2567 or later. Those before them have announcement 12/2555 with 45 headings (read in https://tmed.psu.ac.th/files/references/PDF01.pdf,
   pages 52 and 53): nearly all of them are the same. The exam from 1 January 2570 on takes 50 of its 250 questions from this part (ศรว. 2/2569).

   number in 2567 | number in 2555, 0 = it is not among the emergencies there | name~a short one for the phone | patients, the ones to work out first.  A line with # is a heading of ours.
   Without patients on purpose: 24 suicide and 34 rape. Nobody should learn those from a game. */
(() => {
const CR = window.CR, LIST = [], GROUP = []; let g = '';
for (const l of `
# หัวใจ หลอดเลือด ช็อก
1|6|Acute coronary syndrome~Acute coronary|c_stemi k_rv stemi
2|7|Cardiac tamponade|k_tamp tampon
3|1|Cardiopulmonary arrest~Cardiac arrest|vf drown zap vt bob
4|3|Malignant hypertension~Malignant HT|d_ape f_gn c_diss
5|2|Pulmonary edema|d_ape
6|5|Aortic dissection, aneurysm~Aortic dissection|c_diss
7|4|Shock|k_deng k_rv d_ana f_ana k_ect k_tamp sepsis dengue pelvis anaph
# หายใจ
8|8|Anoxic spell|y_tet
9|9|Acute respiratory failure~Respiratory failure|w_krait w_bot w_ttx d_ape y_rsv s_fen
10|10|Airway obstruction|f_lud y_croup f_acei y_fb choke infant
11|11|Asthma, COPD exacerbation~Asthma, COPD|d_asth asthma
12|0|Pulmonary embolism|c_pe
13|13|SVC obstruction|f_svc
14|12|Tension pneumothorax|d_ptx tpx
# เกลือแร่ น้ำตาล
15|29|Hyperkalemia, hypokalemia~K สูง K ต่ำ|w_hyk w_tpp hyperk
16|14|Hyperglycemic crisis|d_dka y_dka dka
17|15|Hypoglycemia|s_hypo z_sugar hypo
# เลือด
18|17|Acute hemolytic crisis|u_g6pd u_mal
19|0|Acute limb ischemia|g_ali
20|16|DIC|l_abr u_tran
21|18|Incompatible blood transfusion~เลือดผิดกรุ๊ป|u_tran
# จิตเวช
22|20|Hyperventilation syndrome~Hyperventilation|panic
23|23|Panic attack|panic
24|22|Suicide attempt|
25|19|Violence, delirium|a_dt a_dat a_meth a_ser a_nms z_alc
# ตา
26|25|Corneal abrasion, ulcer~Corneal ulcer|e_ulcer e_chem
27|26|Acute glaucoma|e_glau
# ไต
28|27|Anuria, oliguria|f_gn u_rhab u_lep
29|28|Acute urinary retention~Urinary retention|retent g_cord
# สูติ
30|30|Obstructed labor|l_rupt
31|33|Prolapsed umbilical cord~Prolapsed cord|l_cord
32|32|Severe pre-eclampsia, eclampsia~Eclampsia|z_preg eclamp
33|31|Threatened uterine rupture~มดลูกใกล้แตก|l_rupt
34|34|Rape|
# สมอง ไขสันหลัง
35|38|Increased intracranial pressure~Increased ICP|z_sdh
36|35|Coma|s_op s_fen s_co s_hypo s_suis opioid
37|37|Convulsion, status epilepticus~Convulsion, status|z_miss z_alc z_sugar z_sdh z_preg status seize
38|0|Spinal cord compression~Cord compression|g_cord
39|0|Stroke|stroke
40|36|Syncope|faint brady
# ทารก
41|39|Asphyxia of the newborn~Birth asphyxia|newborn
42|40|Fetal distress|l_tach l_cord l_rupt
# ท้อง เลือดออก พิษ บาดเจ็บ ติดเชื้อ
43|41|Acute abdomen|k_ect c_boer ectopic
44|42|Massive bleeding|l_prev l_abr k_ect pph cut nose pelvis
45|44|Bites and stings|w_krait viper snake jelly dog
46|43|Acute poisoning|t_para t_pq t_h2s t_meth t_mush s_op s_fen s_co w_bot w_ttx a_dat a_meth a_ser op opioid meth co
47|45|Life-threatening injury|g_comp z_sdh e_open pelvis tpx burn knife mci zap finger
48|4|Sepsis|k_sep s_suis g_nf u_lep f_lud sepsis
49|0|SJS, TEN|e_sjs
50|0|Necrotizing fasciitis|g_nf
`.trim().split('\n')) { if (l[0] === '#') { g = l.slice(2); GROUP.push({ n: g, L: [] }); continue; } const [no, old, n, ids] = l.split('|'), [full, s] = n.split('~'), t = { no: +no, old: +old, n: full, s: s || full, ids: ids.split(' ').filter(id => id && (CR.DX[id] || CR.CASE[id])) }; LIST.push(t); GROUP[GROUP.length - 1].L.push(t); }
const out = [24, 34];
CR.NL = {
  list: LIST, group: GROUP, url: 'https://tmed.psu.ac.th/files/references/2567.pdf', from: 'ประกาศแพทยสภา 4/2567 ข้อ 2.2',
  /** the headings that can be practised here */
  open: LIST.filter(t => t.ids.length), left: LIST.filter(t => !t.ids.length && !out.includes(t.no)), out: LIST.filter(t => out.includes(t.no)),
  /** the headings of patient id */
  of: id => LIST.filter(t => t.ids.includes(id)),
};
})();
