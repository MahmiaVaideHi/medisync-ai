export const doctors = [
 {id:1,name:'Dr. Sarah Johnson',initials:'SJ',specialty:'Cardiologist',location:'Apollo Heart Centre, Mumbai',rating:4.9,reviews:234,fee:1200,experience:15,availability:'today',consultationTypes:['video','in-person'],nextSlot:'10:00 AM'},
 {id:2,name:'Dr. Michael Chen',initials:'MC',specialty:'General Physician',location:'MediCare Clinic, Panvel',rating:4.8,reviews:189,fee:800,experience:12,availability:'tomorrow',consultationTypes:['video','in-person'],nextSlot:'2:30 PM'},
 {id:3,name:'Dr. Priya Sharma',initials:'PS',specialty:'Dermatologist',location:'SkinCare Clinic, Pune',rating:4.7,reviews:156,fee:900,experience:9,availability:'today',consultationTypes:['video'],nextSlot:'5:00 PM'},
 {id:4,name:'Dr. Emily Wilson',initials:'EW',specialty:'Neurologist',location:'Neuro Health Clinic, Mumbai',rating:4.9,reviews:142,fee:1500,experience:18,availability:'week',consultationTypes:['in-person'],nextSlot:'Thu 1:00 PM'},
 {id:5,name:'Dr. Aisha Patel',initials:'AP',specialty:'Orthopedic',location:'MediSync Partner Hospital, Panvel',rating:4.8,reviews:121,fee:1000,experience:10,availability:'today',consultationTypes:['in-person','video'],nextSlot:'4:15 PM'},
 {id:6,name:'Dr. Robert Lee',initials:'RL',specialty:'Psychiatrist',location:'Mind Care Center, Mumbai',rating:4.9,reviews:203,fee:1300,experience:14,availability:'tomorrow',consultationTypes:['video'],nextSlot:'11:00 AM'},
 {id:7,name:'Dr. Kavya Menon',initials:'KM',specialty:'Gynecologist',location:'Women Care Hospital, Mumbai',rating:4.8,reviews:98,fee:1100,experience:11,availability:'today',consultationTypes:['in-person'],nextSlot:'6:00 PM'},
 {id:8,name:'Dr. Arjun Rao',initials:'AR',specialty:'Pediatrician',location:'Kids Wellness Center, Pune',rating:4.6,reviews:87,fee:700,experience:8,availability:'week',consultationTypes:['video','in-person'],nextSlot:'Fri 9:30 AM'}
];
export const rupee = n => `₹${Number(n||0).toLocaleString('en-IN')}`;
export function analyzeSymptoms(text=''){
 const msg=text.toLowerCase();
 const rules=[[/acne|itch|rash|skin|hair|allergy|pimple/,'Dermatologist','Skin-related symptoms detected.'],[/period|pregnan|gynec|pelvic|irregular|stomach pain|cramp/,'Gynecologist','Women health symptoms detected.'],[/fever|cough|cold|weakness|body pain|throat|headache/,'General Physician','Common infection or general symptoms detected.'],[/heart|chest|bp|blood pressure|palpitation/,'Cardiologist','Heart or blood-pressure related symptoms detected.'],[/dizzy|migraine|seizure|nerve|headache/,'Neurologist','Neurological symptoms detected.'],[/bone|joint|back pain|knee|fracture|sprain/,'Orthopedic','Bone or joint symptoms detected.'],[/child|baby|kid|infant|vaccination/,'Pediatrician','Child healthcare symptoms detected.'],[/anxiety|depress|panic|sleep|stress|suicide/,'Psychiatrist','Mental health symptoms detected.']];
 let specialty='General Physician', reason='General symptoms detected.';
 for(const [re,s,r] of rules){if(re.test(msg)){specialty=s;reason=r;break}}
 const emergency=/(chest pain|difficulty breathing|severe bleeding|unconscious|stroke|suicide|heart attack)/.test(msg);
 return {specialty, reason, confidence: emergency?95:82, emergency, doctors: doctors.filter(d=>d.specialty===specialty)};
}
