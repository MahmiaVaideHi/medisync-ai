import {useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {Search,Calendar,Shield,Phone,MessageCircle,UserRound,Video,FileText,LifeBuoy} from 'lucide-react';
import PageLayout from '../components/PageLayout';

const helpLinks=[
  {keywords:['doctor','find doctor','specialist','physician','dermatologist','gynecologist'],title:'Find Doctors',desc:'Search doctors by speciality, ratings, availability, and location.',to:'/doctors',icon:UserRound},
  {keywords:['appointment','appointments','booking','book','schedule','slot'],title:'Appointments & Booking',desc:'Choose a doctor, select a date/time slot, and confirm your visit.',to:'/doctors',icon:Calendar},
  {keywords:['emergency','sos','ambulance','112','hospital'],title:'Emergency SOS',desc:'Access 112 emergency support and nearby hospitals.',to:'/emergency',icon:Phone},
  {keywords:['symptom','ai','diagnosis','assistant','chatbot'],title:'AI Symptom Checker',desc:'Enter symptoms and get a suggested specialist with matching doctors.',to:'/symptom-checker',icon:MessageCircle},
  {keywords:['record','records','prescription','report','health history'],title:'Health Records',desc:'View medical history, active prescriptions, and health metrics.',to:'/records',icon:FileText},
  {keywords:['video','call','telemedicine','consultation'],title:'Video Consultation',desc:'Join confirmed video appointments from your dashboard.',to:'/dashboard',icon:Video},
  {keywords:['contact','support','email','phone'],title:'Contact Support',desc:'Reach MediSync support by email or phone.',to:'/contact',icon:LifeBuoy},
  {keywords:['faq','questions','answers'],title:'FAQs',desc:'Read common answers about MediSync AI facilities.',to:'/faqs',icon:Shield},
];

export default function HelpCenter(){
  const[q,setQ]=useState('');
  const results=useMemo(()=>{
    const term=q.trim().toLowerCase();
    if(!term) return helpLinks;
    return helpLinks.filter(item=>item.title.toLowerCase().includes(term)||item.desc.toLowerCase().includes(term)||item.keywords.some(k=>k.includes(term)||term.includes(k)));
  },[q]);
  return <PageLayout><section className="py-12"><h1 className="text-center text-4xl font-extrabold">Help Center</h1><p className="mt-3 text-center text-slate-600">Search facilities like doctors, appointments, emergency, records, video calls, and support.</p><div className="card mx-auto mt-8 max-w-3xl rounded-2xl p-4"><label className="icon-input block"><Search/><input className="input has-icon" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search help articles, doctors, appointments, emergency..."/></label></div>{q&&<p className="mx-auto mt-4 max-w-3xl text-slate-600">{results.length ? `Showing ${results.length} helpful link(s) for “${q}”` : `No exact result for “${q}”. Try doctor, appointment, emergency, records, video, or contact.`}</p>}<div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">{results.map(({icon:Icon,title,desc,to})=><Link key={title} to={to} className="card rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-xl"><Icon className="text-blue-600"/><h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-2 text-slate-600">{desc}</p><span className="mt-5 inline-block font-bold text-blue-600">Open →</span></Link>)}</div><div className="card mt-10 rounded-2xl p-7"><h2 className="text-2xl font-bold">Need more help?</h2><p className="mt-2 text-slate-600">Contact our support team for account, appointment, or medical records assistance.</p><div className="mt-5 flex flex-wrap gap-3"><Link to="/contact" className="btn-primary inline-block px-6 py-3">Contact Us</Link><Link to="/faqs" className="btn-outline inline-block px-6 py-3">View FAQs</Link></div></div></section></PageLayout>
}
