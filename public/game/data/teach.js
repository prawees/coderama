/* How a teacher finds a patient: departments and complaints for all of them. js: CR.TEACH.of[id] = [departments, complaints] */
(() => {
const CR = window.CR;
CR.TEACH = {
  dep: { med: 'อายุรกรรม', er: 'ฉุกเฉิน', tox: 'พิษวิทยา', neuro: 'ประสาท', heart: 'หัวใจ', surg: 'ศัลย์', ob: 'สูติ', ped: 'กุมาร', eent: 'ตา หู คอ จมูก', other: 'อื่นๆ' },
  sym: { drowsy: 'ซึม หมดสติ', seize: 'ชัก', breath: 'หอบ', shock: 'ช็อก หน้ามืด', weak: 'อ่อนแรง', chest: 'เจ็บอก ใจสั่น', belly: 'ปวดท้อง อาเจียน', leg: 'ปวดขา', urine: 'ฉี่ผิดปกติ', eye: 'ตาแดง ตามัว', swell: 'หน้าบวม', fever: 'ไข้', bite: 'สัตว์กัดต่อย', hurt: 'บาดเจ็บ', bleed: 'เลือดออก', preg: 'ท้อง คลอด', arrest: 'หัวใจหยุด' },
  of: Object.fromEntries(`
s_op tox,er,med drowsy,breath|s_fen tox,med,er drowsy|s_co tox,er drowsy|s_hypo med,neuro,er drowsy,weak|s_suis neuro,med drowsy,fever
z_miss neuro,er seize|z_sdh neuro,surg,er seize,hurt|z_sugar neuro,med seize,fever|z_preg ob,neuro,er seize,preg|z_alc neuro,med,er seize
t_para tox,med belly|t_pq tox,er belly|t_h2s tox,er drowsy|t_meth tox,med belly,breath|t_mush tox,med belly
d_asth med,er breath|d_ana er,med breath|d_ptx er,surg breath,chest,shock|d_dka med,er breath,belly|d_ape med,heart,er breath
k_sep med,er shock,fever|k_deng med,er shock,fever|k_ect ob,er shock,belly,preg|k_tamp heart,med,er shock,breath|k_rv heart,med,er shock,chest,belly
c_diss heart,surg,er chest|c_pe med,heart,er chest,breath,shock|c_stemi heart,med,er chest|c_peri heart,med,er chest|c_boer surg,er chest,breath,belly
g_nf surg,med,er leg,fever,shock|g_ali surg,heart,er leg|g_comp surg,er leg,hurt|g_dvt med,surg,er leg|g_cord neuro,surg,er leg,weak
u_g6pd med,er urine,breath|u_tran med,er urine,fever,shock|u_rhab med,er urine|u_lep med,er urine,fever,shock|u_mal med,er urine,fever,drowsy
l_cord ob,er preg|l_tach ob preg|l_rupt ob,er preg|l_abr ob,er preg,bleed,belly|l_prev ob,er preg,bleed
e_glau eent,er eye|e_ulcer eent,er eye|e_chem eent,er eye,hurt|e_sjs med,eent,er eye,fever|e_open eent,er eye,hurt
y_tet ped,er breath|y_croup ped,eent,er breath,fever|y_fb ped,eent,er breath|y_rsv ped,er breath|y_dka ped,er breath,belly
f_svc med,er swell,breath|f_acei er,eent,med swell,breath|f_lud eent,surg,er swell,fever,breath|f_gn ped,med,er swell,urine|f_ana er,med swell,breath,shock
a_dat tox,er,med drowsy,fever|a_meth tox,er,med drowsy,fever|a_ser tox,med,neuro drowsy,fever|a_nms tox,neuro,med drowsy,fever|a_dt med,er,tox drowsy,fever
w_krait tox,er,neuro weak,bite|w_bot tox,neuro weak|w_ttx tox,neuro,er weak,breath|w_tpp med,neuro weak|w_hyk med,er weak
vf er,heart arrest|choke er breath|seize neuro,er seize|burn surg,er hurt|nose other,er bleed|drown er,ped arrest,breath|zap er arrest|heat er,med drowsy,fever|snake tox,er bite|jelly tox,er bite|faint er,med shock|bone other,er hurt|cut surg,er hurt,bleed|stroke neuro,er weak|knife surg,er hurt|panic other,er,med breath|finger surg,er hurt,bleed|dog er,med bite|infant ped,er breath
anaph er,med breath|hypo med,er drowsy|status neuro,er seize|svt heart,med,er chest|ade heart,med,er chest|stemi heart,med,er chest|asthma ped,med,er breath|tpx surg,er breath,hurt|brady heart,med,er shock|hyperk med,er weak|dengue med,er fever,shock|retent surg,other belly|op tox,er,med drowsy,breath|viper tox,med,er bite,bleed
birth ob,er preg|newborn ped,ob preg,breath|pph ob bleed,preg,shock|pelvis surg,er hurt,shock|meth tox,med drowsy|co tox,er drowsy|ectopic ob,er belly,shock,preg|filler other hurt|opioid tox,er drowsy|eclamp ob,neuro seize,preg|torsion surg,other belly|vip er hurt|tampon heart,med,er shock|vt heart,med,er chest,drowsy|dka med,er breath|sepsis med,er shock,fever|mci er,surg hurt|bob er,heart arrest`.trim().split(/[|\n]/).map(l => { const [id, d, s] = l.trim().split(' '); return [id, [d.split(','), s.split(',')]]; })),
};
})();
